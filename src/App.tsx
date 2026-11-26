import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Info, X } from 'lucide-react';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HistoryView } from './components/HistoryView';
import { HomePage } from './components/HomePage';
import { MedicationForm } from './components/MedicationForm';
import { MedicationsList } from './components/MedicationsList';
import { ReminderBanner } from './components/ReminderBanner';
import { RemindersView } from './components/RemindersView';
import {
  ActiveAlert,
  ActiveTab,
  DoseLog,
  Medication,
  ScheduledDose,
} from './types/medication';
import {
  HistoryRow,
  STORAGE_KEYS,
  buildHistoryRows,
  createSeedData,
  getCurrentTimeHHMM,
  getScheduledDosesForDate,
  getTodayISO,
  isMedicationActiveOnDate,
  playReminderChime,
  sendBrowserNotification,
} from './utils/schedule';

function loadInitialState(): {
  medications: Medication[];
  logs: Record<string, DoseLog>;
  soundEnabled: boolean;
} {
  try {
    const initialized = localStorage.getItem(STORAGE_KEYS.INITIALIZED);
    const savedSound = localStorage.getItem(STORAGE_KEYS.SOUND_ENABLED);
    const soundEnabled = savedSound === null ? true : savedSound === 'true';

    if (!initialized) {
      const seeded = createSeedData(new Date());
      localStorage.setItem(
        STORAGE_KEYS.MEDICATIONS,
        JSON.stringify(seeded.medications)
      );
      localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(seeded.logs));
      localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
      return {
        medications: seeded.medications,
        logs: seeded.logs,
        soundEnabled,
      };
    }

    const rawMeds = localStorage.getItem(STORAGE_KEYS.MEDICATIONS);
    const rawLogs = localStorage.getItem(STORAGE_KEYS.LOGS);
    return {
      medications: rawMeds ? (JSON.parse(rawMeds) as Medication[]) : [],
      logs: rawLogs ? (JSON.parse(rawLogs) as Record<string, DoseLog>) : {},
      soundEnabled,
    };
  } catch {
    const seeded = createSeedData(new Date());
    return {
      medications: seeded.medications,
      logs: seeded.logs,
      soundEnabled: true,
    };
  }
}

export default function App() {
  const initialRef = useRef(loadInitialState());

  const [medications, setMedications] = useState<Medication[]>(
    initialRef.current.medications
  );
  const [logsMap, setLogsMap] = useState<Record<string, DoseLog>>(
    initialRef.current.logs
  );
  const [soundEnabled, setSoundEnabled] = useState<boolean>(
    initialRef.current.soundEnabled
  );

  const [activeTab, setActiveTab] = useState<ActiveTab>('inicio');
  const [editingMedication, setEditingMedication] = useState<Medication | null>(
    null
  );
  const [now, setNow] = useState<Date>(() => new Date());

  const [notificationPermission, setNotificationPermission] = useState<
    NotificationPermission | 'unsupported'
  >(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'unsupported';
    }
    return Notification.permission;
  });

  const [activeAlerts, setActiveAlerts] = useState<ActiveAlert[]>([]);
  const [toast, setToast] = useState<{
    message: string;
    tone: 'success' | 'info';
  } | null>(null);

  // Track which dose keys already triggered an automatic alert or were snoozed
  const triggeredKeysRef = useRef<Set<string>>(new Set());
  const snoozedUntilRef = useRef<Map<string, number>>(new Map());

  const showToast = useCallback(
    (message: string, tone: 'success' | 'info' = 'success') => {
      setToast({ message, tone });
    },
    []
  );

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Persist medications & logs
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.MEDICATIONS, JSON.stringify(medications));
    } catch {
      // Ignore storage quota errors
    }
  }, [medications]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(logsMap));
    } catch {
      // Ignore storage quota errors
    }
  }, [logsMap]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SOUND_ENABLED, String(soundEnabled));
    } catch {
      // Ignore storage quota errors
    }
  }, [soundEnabled]);

  // Live clock tick (every 5 seconds for accurate reminder triggering)
  useEffect(() => {
    const interval = window.setInterval(() => {
      setNow(new Date());
    }, 5000);
    return () => window.clearInterval(interval);
  }, []);

  const todayISO = getTodayISO(now);
  const currentTimeHHMM = getCurrentTimeHHMM(now);

  const todayDoses = useMemo(
    () => getScheduledDosesForDate(medications, logsMap, todayISO, now),
    [medications, logsMap, todayISO, now]
  );

  const activeMedicationCount = useMemo(
    () =>
      medications.filter((med) => isMedicationActiveOnDate(med, todayISO))
        .length,
    [medications, todayISO]
  );

  const historyRows = useMemo(
    () => buildHistoryRows(medications, logsMap, now, 14),
    [medications, logsMap, now]
  );

  const pendingTodayCount = useMemo(
    () => todayDoses.filter((d) => d.status === 'pendente').length,
    [todayDoses]
  );

  // Automatic real-time reminder firing when scheduled HH:MM matches current time or snooze expires
  useEffect(() => {
    const nowMs = now.getTime();

    for (const dose of todayDoses) {
      if (dose.status === 'concluido') continue;

      const snoozeExpiry = snoozedUntilRef.current.get(dose.key);
      const isSnoozedWakeup =
        snoozeExpiry !== undefined && nowMs >= snoozeExpiry;
      const isExactMinute =
        dose.time === currentTimeHHMM &&
        !triggeredKeysRef.current.has(dose.key);

      if (isExactMinute || isSnoozedWakeup) {
        triggeredKeysRef.current.add(dose.key);
        snoozedUntilRef.current.delete(dose.key);

        setActiveAlerts((prev) => {
          if (prev.some((a) => a.key === dose.key)) return prev;
          return [
            ...prev,
            {
              key: dose.key,
              medicationId: dose.medication.id,
              medicationName: dose.medication.name,
              dosage: dose.medication.dosage,
              time: dose.time,
              date: dose.date,
              notes: dose.medication.notes,
            },
          ];
        });

        sendBrowserNotification(
          `VivaBem · Hora de tomar ${dose.medication.name}`,
          `${dose.medication.dosage} — Horário programado: ${dose.time}`
        );

        if (soundEnabled) {
          playReminderChime();
        }
      }
    }
  }, [todayDoses, currentTimeHHMM, now, soundEnabled]);

  const handleNavigate = (tab: ActiveTab) => {
    if (tab === 'cadastrar') {
      setEditingMedication(null);
    }
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRequestNotifications = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setNotificationPermission('unsupported');
      showToast(
        'Este navegador não suporta notificações externas, mas os alertas na tela estão ativos.',
        'info'
      );
      return;
    }

    try {
      const result = await Notification.requestPermission();
      setNotificationPermission(result);
      if (result === 'granted') {
        showToast('Notificações do navegador ativadas com sucesso!');
        sendBrowserNotification(
          'VivaBem · Alertas ativados',
          'Você receberá lembretes no horário programado de cada medicamento.'
        );
      } else if (result === 'denied') {
        showToast(
          'Permissão negada no navegador. Você continuará vendo os alertas aqui no VivaBem.',
          'info'
        );
      }
    } catch {
      showToast(
        'Não foi possível solicitar permissão de notificação neste navegador.',
        'info'
      );
    }
  };

  const handleSaveMedication = (
    data: Omit<Medication, 'id' | 'createdAt'>,
    existingId?: string
  ) => {
    if (existingId) {
      setMedications((prev) =>
        prev.map((med) =>
          med.id === existingId ? { ...med, ...data } : med
        )
      );
      setEditingMedication(null);
      setActiveTab('medicamentos');
      showToast(`Medicamento "${data.name}" atualizado com sucesso.`);
    } else {
      const newMed: Medication = {
        ...data,
        id: `med-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        createdAt: new Date().toISOString(),
      };
      setMedications((prev) => [...prev, newMed]);
      setActiveTab('medicamentos');
      showToast(`Medicamento "${data.name}" cadastrado com sucesso.`);
    }
  };

  const handleEditMedication = (med: Medication) => {
    setEditingMedication(med);
    setActiveTab('cadastrar');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteMedication = (id: string) => {
    const target = medications.find((m) => m.id === id);
    setMedications((prev) => prev.filter((m) => m.id !== id));
    setActiveAlerts((prev) => prev.filter((a) => a.medicationId !== id));
    if (target) {
      showToast(`"${target.name}" foi removido da sua lista.`);
    }
  };

  const markDoseStatus = (
    key: string,
    medicationId: string,
    medicationName: string,
    dosage: string,
    date: string,
    scheduledTime: string,
    nextStatus: 'concluido' | 'pendente'
  ) => {
    setLogsMap((prev) => {
      const updated = { ...prev };
      if (nextStatus === 'concluido') {
        updated[key] = {
          id: key,
          medicationId,
          medicationName,
          dosage,
          date,
          scheduledTime,
          status: 'concluido',
          completedAt: new Date().toISOString(),
        };
      } else {
        delete updated[key];
      }
      return updated;
    });

    if (nextStatus === 'concluido') {
      setActiveAlerts((prev) => prev.filter((a) => a.key !== key));
    }
  };

  const handleToggleScheduledDose = (dose: ScheduledDose) => {
    const nextStatus =
      dose.status === 'concluido' ? 'pendente' : 'concluido';
    markDoseStatus(
      dose.key,
      dose.medication.id,
      dose.medication.name,
      dose.medication.dosage,
      dose.date,
      dose.time,
      nextStatus
    );
    showToast(
      nextStatus === 'concluido'
        ? `${dose.medication.name} (${dose.time}) marcado como concluído.`
        : `${dose.medication.name} (${dose.time}) voltou para pendente.`,
      nextStatus === 'concluido' ? 'success' : 'info'
    );
  };

  const handleMarkHistoryCompleted = (row: HistoryRow) => {
    markDoseStatus(
      row.key,
      row.medicationId,
      row.medicationName,
      row.dosage,
      row.date,
      row.scheduledTime,
      'concluido'
    );
    showToast(`${row.medicationName} marcado como concluído no histórico.`);
  };

  const handleCompleteFromAlert = (alert: ActiveAlert) => {
    if (!alert.isSimulated) {
      markDoseStatus(
        alert.key,
        alert.medicationId,
        alert.medicationName,
        alert.dosage,
        alert.date,
        alert.time,
        'concluido'
      );
    } else {
      // If it's linked to a real pending dose today, mark it too
      const matchingDose = todayDoses.find((d) => d.key === alert.key);
      if (matchingDose) {
        markDoseStatus(
          matchingDose.key,
          matchingDose.medication.id,
          matchingDose.medication.name,
          matchingDose.medication.dosage,
          matchingDose.date,
          matchingDose.time,
          'concluido'
        );
      }
    }
    setActiveAlerts((prev) => prev.filter((a) => a.key !== alert.key));
    showToast(`Dose de ${alert.medicationName} registrada como concluída!`);
  };

  const handleSnoozeAlert = (alert: ActiveAlert) => {
    snoozedUntilRef.current.set(alert.key, Date.now() + 10 * 60 * 1000);
    setActiveAlerts((prev) => prev.filter((a) => a.key !== alert.key));
    showToast(
      `Lembrete de ${alert.medicationName} adiado por 10 minutos.`,
      'info'
    );
  };

  const handleDismissAlert = (key: string) => {
    setActiveAlerts((prev) => prev.filter((a) => a.key !== key));
  };

  const handleSimulateReminder = () => {
    const sample =
      todayDoses.find((d) => d.status === 'pendente') || todayDoses[0];

    const simulatedAlert: ActiveAlert = sample
      ? {
          key: sample.key,
          medicationId: sample.medication.id,
          medicationName: sample.medication.name,
          dosage: sample.medication.dosage,
          time: sample.time,
          date: sample.date,
          notes: sample.medication.notes,
          isSimulated: true,
        }
      : {
          key: `sim-${Date.now()}`,
          medicationId: 'sim',
          medicationName: 'Losartana Potássica',
          dosage: '50 mg · 1 comprimido',
          time: currentTimeHHMM,
          date: todayISO,
          notes: 'Exemplo de notificação de horário do VivaBem.',
          isSimulated: true,
        };

    setActiveAlerts((prev) => [
      ...prev.filter((a) => a.key !== simulatedAlert.key),
      simulatedAlert,
    ]);

    sendBrowserNotification(
      `VivaBem · Hora de tomar ${simulatedAlert.medicationName}`,
      `${simulatedAlert.dosage} — Horário: ${simulatedAlert.time}`
    );

    if (soundEnabled) {
      playReminderChime();
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f6fafd] text-slate-900">
      <Header
        activeTab={activeTab}
        onNavigate={handleNavigate}
        notificationPermission={notificationPermission}
        onRequestNotifications={handleRequestNotifications}
        pendingCount={pendingTodayCount}
      />

      {/* Active Reminder Banner */}
      {activeAlerts.length > 0 && (
        <ReminderBanner
          alert={activeAlerts[0]}
          onComplete={handleCompleteFromAlert}
          onSnooze={handleSnoozeAlert}
          onDismiss={handleDismissAlert}
        />
      )}

      {/* Subtle Feedback Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 right-4 left-4 sm:left-auto sm:max-w-sm z-40 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-lg flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5 text-sm font-medium">
            {toast.tone === 'success' ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
            ) : (
              <Info className="h-4 w-4 text-sky-400 shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-slate-400 hover:text-white p-1 cursor-pointer"
            aria-label="Fechar aviso"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {activeTab === 'inicio' && (
          <HomePage
            todayDoses={todayDoses}
            activeMedicationCount={activeMedicationCount}
            now={now}
            onNavigate={handleNavigate}
            onToggleDose={handleToggleScheduledDose}
            notificationPermission={notificationPermission}
            onRequestNotifications={handleRequestNotifications}
          />
        )}

        {activeTab === 'cadastrar' && (
          <MedicationForm
            editingMedication={editingMedication}
            onSave={handleSaveMedication}
            onCancel={() => {
              setEditingMedication(null);
              setActiveTab(
                editingMedication ? 'medicamentos' : 'inicio'
              );
            }}
          />
        )}

        {activeTab === 'medicamentos' && (
          <MedicationsList
            medications={medications}
            logsMap={logsMap}
            now={now}
            onEdit={handleEditMedication}
            onDelete={handleDeleteMedication}
            onAddNew={() => handleNavigate('cadastrar')}
          />
        )}

        {activeTab === 'lembretes' && (
          <RemindersView
            todayDoses={todayDoses}
            now={now}
            notificationPermission={notificationPermission}
            soundEnabled={soundEnabled}
            onToggleSound={() => setSoundEnabled((prev) => !prev)}
            onRequestNotifications={handleRequestNotifications}
            onToggleDose={handleToggleScheduledDose}
            onSimulateReminder={handleSimulateReminder}
          />
        )}

        {activeTab === 'historico' && (
          <HistoryView
            rows={historyRows}
            now={now}
            onMarkCompleted={handleMarkHistoryCompleted}
          />
        )}
      </main>

      <Footer />
    </div>
  );
}

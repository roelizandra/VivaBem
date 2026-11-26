import { DoseLog, FrequencyType, Medication, ScheduledDose } from '../types/medication';

export const STORAGE_KEYS = {
  MEDICATIONS: 'vivabem_medications_v1',
  LOGS: 'vivabem_dose_logs_v1',
  INITIALIZED: 'vivabem_initialized_v1',
  SOUND_ENABLED: 'vivabem_sound_enabled_v1',
} as const;

export function getTodayISO(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysISO(baseISO: string, deltaDays: number): string {
  const [y, m, d] = baseISO.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + deltaDays);
  return getTodayISO(dt);
}

export function getCurrentTimeHHMM(date: Date = new Date()): string {
  const h = String(date.getHours()).padStart(2, '0');
  const m = String(date.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}

export function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

export function formatDateBR(isoDate: string): string {
  if (!isoDate || !isoDate.includes('-')) return isoDate;
  const [y, m, d] = isoDate.split('-');
  return `${d}/${m}/${y}`;
}

export function formatShortDateBR(isoDate: string, todayISO: string): string {
  if (isoDate === todayISO) return 'Hoje';
  if (isoDate === addDaysISO(todayISO, -1)) return 'Ontem';
  if (isoDate === addDaysISO(todayISO, 1)) return 'Amanhã';
  return formatDateBR(isoDate);
}

export function formatCompletedClock(isoTimestamp?: string): string {
  if (!isoTimestamp) return '';
  const dt = new Date(isoTimestamp);
  if (Number.isNaN(dt.getTime())) return '';
  return dt.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

export function formatRelativeMinutes(minutesUntil: number): string {
  if (minutesUntil === 0) return 'Agora';
  if (minutesUntil > 0) {
    if (minutesUntil < 60) return `Em ${minutesUntil} min`;
    const h = Math.floor(minutesUntil / 60);
    const rem = minutesUntil % 60;
    return rem === 0 ? `Em ${h}h` : `Em ${h}h ${rem}min`;
  }
  const abs = Math.abs(minutesUntil);
  if (abs < 60) return `Há ${abs} min`;
  const h = Math.floor(abs / 60);
  const rem = abs % 60;
  return rem === 0 ? `Há ${h}h` : `Há ${h}h ${rem}min`;
}

export function getGreeting(date: Date = new Date()): string {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return 'Bom dia';
  if (hour >= 12 && hour < 18) return 'Boa tarde';
  return 'Boa noite';
}

export function getFrequencyLabel(
  frequency: FrequencyType,
  customLabel?: string
): string {
  switch (frequency) {
    case 'once':
      return 'Uma vez ao dia';
    case 'twice':
      return 'Duas vezes ao dia';
    case 'custom':
      return customLabel?.trim() || 'Personalizada';
  }
}

export function isMedicationActiveOnDate(med: Medication, dateISO: string): boolean {
  if (dateISO < med.startDate) return false;
  if (med.endDate && dateISO > med.endDate) return false;
  return true;
}

export function makeDoseKey(medicationId: string, dateISO: string, time: string): string {
  return `${medicationId}__${dateISO}__${time}`;
}

export function getScheduledDosesForDate(
  medications: Medication[],
  logsMap: Record<string, DoseLog>,
  dateISO: string,
  now: Date = new Date()
): ScheduledDose[] {
  const todayISO = getTodayISO(now);
  const nowMinutes = timeToMinutes(getCurrentTimeHHMM(now));
  const list: ScheduledDose[] = [];

  for (const med of medications) {
    if (!isMedicationActiveOnDate(med, dateISO)) continue;
    const sortedTimes = [...med.times].sort((a, b) => a.localeCompare(b));
    for (const time of sortedTimes) {
      const key = makeDoseKey(med.id, dateISO, time);
      const log = logsMap[key];
      const status: 'concluido' | 'pendente' =
        log?.status === 'concluido' ? 'concluido' : 'pendente';

      let minutesUntil = 0;
      let timingState: ScheduledDose['timingState'] = 'upcoming';

      if (dateISO === todayISO) {
        minutesUntil = timeToMinutes(time) - nowMinutes;
        if (status === 'concluido') {
          timingState = 'completed';
        } else if (minutesUntil === 0) {
          timingState = 'due_now';
        } else if (minutesUntil < 0) {
          timingState = 'overdue';
        } else {
          timingState = 'upcoming';
        }
      } else if (dateISO < todayISO) {
        minutesUntil = -1440;
        timingState = status === 'concluido' ? 'completed' : 'overdue';
      } else {
        minutesUntil = 1440;
        timingState = status === 'concluido' ? 'completed' : 'upcoming';
      }

      list.push({
        key,
        medication: med,
        date: dateISO,
        time,
        status,
        completedAt: log?.completedAt,
        timingState,
        minutesUntil,
      });
    }
  }

  return list.sort((a, b) => {
    const tCmp = a.time.localeCompare(b.time);
    if (tCmp !== 0) return tCmp;
    return a.medication.name.localeCompare(b.medication.name, 'pt-BR');
  });
}

export function getNextDoseForMedication(
  med: Medication,
  logsMap: Record<string, DoseLog>,
  now: Date = new Date()
): { label: string; time: string; isToday: boolean } | null {
  const todayISO = getTodayISO(now);
  const nowMinutes = timeToMinutes(getCurrentTimeHHMM(now));
  const sortedTimes = [...med.times].sort((a, b) => a.localeCompare(b));

  if (sortedTimes.length === 0) return null;

  if (isMedicationActiveOnDate(med, todayISO)) {
    for (const time of sortedTimes) {
      const key = makeDoseKey(med.id, todayISO, time);
      const isDone = logsMap[key]?.status === 'concluido';
      if (!isDone && timeToMinutes(time) >= nowMinutes) {
        return {
          label: `Hoje às ${time}`,
          time,
          isToday: true,
        };
      }
    }
  }

  // Check tomorrow or startDate if in future
  const nextDateISO =
    med.startDate > todayISO ? med.startDate : addDaysISO(todayISO, 1);

  if (!med.endDate || nextDateISO <= med.endDate) {
    const firstTime = sortedTimes[0];
    const prefix =
      nextDateISO === addDaysISO(todayISO, 1)
        ? 'Amanhã'
        : formatDateBR(nextDateISO);
    return {
      label: `${prefix} às ${firstTime}`,
      time: firstTime,
      isToday: false,
    };
  }

  return null;
}

export interface HistoryRow {
  key: string;
  medicationId: string;
  medicationName: string;
  dosage: string;
  date: string;
  scheduledTime: string;
  status: 'concluido' | 'pendente';
  completedAt?: string;
}

export function buildHistoryRows(
  medications: Medication[],
  logsMap: Record<string, DoseLog>,
  now: Date = new Date(),
  daysBack: number = 14
): HistoryRow[] {
  const todayISO = getTodayISO(now);
  const currentHHMM = getCurrentTimeHHMM(now);
  const rowsMap = new Map<string, HistoryRow>();

  // 1. Add all scheduled doses from active medications across [today - daysBack, today]
  for (let offset = 0; offset <= daysBack; offset++) {
    const dateISO = addDaysISO(todayISO, -offset);
    for (const med of medications) {
      if (!isMedicationActiveOnDate(med, dateISO)) continue;
      for (const time of med.times) {
        // For today, include doses that already happened, are happening now, or are already logged
        const key = makeDoseKey(med.id, dateISO, time);
        const existingLog = logsMap[key];
        const isPastOrDueToday = dateISO < todayISO || time <= currentHHMM;
        if (isPastOrDueToday || existingLog) {
          rowsMap.set(key, {
            key,
            medicationId: med.id,
            medicationName: med.name,
            dosage: med.dosage,
            date: dateISO,
            scheduledTime: time,
            status: existingLog?.status === 'concluido' ? 'concluido' : 'pendente',
            completedAt: existingLog?.completedAt,
          });
        }
      }
    }
  }

  // 2. Include any historical logs whose medication may have been edited/removed
  for (const log of Object.values(logsMap)) {
    if (!rowsMap.has(log.id)) {
      rowsMap.set(log.id, {
        key: log.id,
        medicationId: log.medicationId,
        medicationName: log.medicationName,
        dosage: log.dosage,
        date: log.date,
        scheduledTime: log.scheduledTime,
        status: log.status,
        completedAt: log.completedAt,
      });
    }
  }

  return Array.from(rowsMap.values()).sort((a, b) => {
    const dCmp = b.date.localeCompare(a.date);
    if (dCmp !== 0) return dCmp;
    const tCmp = b.scheduledTime.localeCompare(a.scheduledTime);
    if (tCmp !== 0) return tCmp;
    return a.medicationName.localeCompare(b.medicationName, 'pt-BR');
  });
}

export function addTwelveHours(hhmm: string): string {
  const [h, m] = hhmm.split(':').map(Number);
  const newH = (h + 12) % 24;
  return `${String(newH).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function playReminderChime(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99]; // Gentle C5 - E5 - G5 chime
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const start = ctx.currentTime + idx * 0.14;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.08, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.46);
    });
  } catch {
    // Ignore audio context autoplay restrictions
  }
}

export function sendBrowserNotification(
  title: string,
  body: string
): boolean {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return false;
  }
  if (Notification.permission === 'granted') {
    try {
      new Notification(title, {
        body,
        tag: `vivabem-${title}`,
      });
      return true;
    } catch {
      return false;
    }
  }
  return false;
}

export function createSeedData(now: Date = new Date()): {
  medications: Medication[];
  logs: Record<string, DoseLog>;
} {
  const todayISO = getTodayISO(now);
  const yesterdayISO = addDaysISO(todayISO, -1);

  const medications: Medication[] = [
    {
      id: 'med-losartana',
      name: 'Losartana Potássica',
      dosage: '50 mg · 1 comprimido',
      times: ['08:00', '20:00'],
      frequency: 'twice',
      startDate: yesterdayISO,
      notes: 'Tomar com um copo de água, preferencialmente no mesmo horário.',
      createdAt: new Date(now.getTime() - 86400000).toISOString(),
    },
    {
      id: 'med-vitaminad',
      name: 'Vitamina D3',
      dosage: '2.000 UI · 1 cápsula',
      times: ['12:30'],
      frequency: 'once',
      startDate: yesterdayISO,
      notes: 'Tomar após o almoço para melhor absorção.',
      createdAt: new Date(now.getTime() - 86400000).toISOString(),
    },
    {
      id: 'med-omeprazol',
      name: 'Omeprazol',
      dosage: '20 mg · 1 cápsula',
      times: ['07:30'],
      frequency: 'once',
      startDate: yesterdayISO,
      endDate: addDaysISO(todayISO, 14),
      notes: 'Tomar em jejum, 30 minutos antes do café da manhã.',
      createdAt: new Date(now.getTime() - 86400000).toISOString(),
    },
  ];

  const yestOmeprazolKey = makeDoseKey('med-omeprazol', yesterdayISO, '07:30');
  const yestLosartanaMorningKey = makeDoseKey('med-losartana', yesterdayISO, '08:00');
  const yestVitDKey = makeDoseKey('med-vitaminad', yesterdayISO, '12:30');

  const logs: Record<string, DoseLog> = {
    [yestOmeprazolKey]: {
      id: yestOmeprazolKey,
      medicationId: 'med-omeprazol',
      medicationName: 'Omeprazol',
      dosage: '20 mg · 1 cápsula',
      date: yesterdayISO,
      scheduledTime: '07:30',
      status: 'concluido',
      completedAt: `${yesterdayISO}T07:34:00.000Z`,
    },
    [yestLosartanaMorningKey]: {
      id: yestLosartanaMorningKey,
      medicationId: 'med-losartana',
      medicationName: 'Losartana Potássica',
      dosage: '50 mg · 1 comprimido',
      date: yesterdayISO,
      scheduledTime: '08:00',
      status: 'concluido',
      completedAt: `${yesterdayISO}T08:05:00.000Z`,
    },
    [yestVitDKey]: {
      id: yestVitDKey,
      medicationId: 'med-vitaminad',
      medicationName: 'Vitamina D3',
      dosage: '2.000 UI · 1 cápsula',
      date: yesterdayISO,
      scheduledTime: '12:30',
      status: 'concluido',
      completedAt: `${yesterdayISO}T12:40:00.000Z`,
    },
  };

  return { medications, logs };
}

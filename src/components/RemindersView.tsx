import React from 'react';
import {
  Bell,
  BellOff,
  BellRing,
  CheckCircle2,
  Clock,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ScheduledDose } from '../types/medication';
import {
  formatCompletedClock,
  formatRelativeMinutes,
  getCurrentTimeHHMM,
} from '../utils/schedule';

interface RemindersViewProps {
  todayDoses: ScheduledDose[];
  now: Date;
  notificationPermission: NotificationPermission | 'unsupported';
  soundEnabled: boolean;
  onToggleSound: () => void;
  onRequestNotifications: () => void;
  onToggleDose: (dose: ScheduledDose) => void;
  onSimulateReminder: () => void;
}

export const RemindersView: React.FC<RemindersViewProps> = ({
  todayDoses,
  now,
  notificationPermission,
  soundEnabled,
  onToggleSound,
  onRequestNotifications,
  onToggleDose,
  onSimulateReminder,
}) => {
  const currentTime = getCurrentTimeHHMM(now);
  const completedCount = todayDoses.filter((d) => d.status === 'concluido').length;
  const pendingCount = todayDoses.length - completedCount;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Sistema de lembretes
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-1">
            Acompanhe os horários de hoje e marque cada dose como concluída
            assim que tomar.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-sky-100 text-sm text-slate-700">
            <Clock className="h-4 w-4 text-sky-600" />
            <span>Agora:</span>
            <span className="font-mono tabular-nums font-semibold text-slate-900">
              {currentTime}
            </span>
          </div>

          <button
            type="button"
            onClick={onToggleSound}
            className={`inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] rounded-xl border text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
              soundEnabled
                ? 'bg-white border-sky-200 text-slate-800 hover:bg-sky-50'
                : 'bg-slate-100 border-slate-200 text-slate-500 hover:bg-slate-200'
            }`}
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4 text-sky-600" />
            ) : (
              <VolumeX className="h-4 w-4" />
            )}
            <span>{soundEnabled ? 'Som ligado' : 'Som desligado'}</span>
          </button>

          <button
            type="button"
            onClick={onSimulateReminder}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
          >
            <BellRing className="h-4 w-4" />
            <span>Testar lembrete</span>
          </button>
        </div>
      </div>

      {/* Browser Notification Permission Card */}
      <div className="bg-white border border-sky-100 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div
            className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${
              notificationPermission === 'granted'
                ? 'bg-emerald-50 text-emerald-600'
                : notificationPermission === 'denied'
                  ? 'bg-amber-50 text-amber-700'
                  : 'bg-sky-50 text-sky-600'
            }`}
          >
            {notificationPermission === 'denied' ? (
              <BellOff className="h-5 w-5" />
            ) : (
              <Bell className="h-5 w-5" />
            )}
          </div>
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              {notificationPermission === 'granted'
                ? 'Notificações do navegador ativadas'
                : notificationPermission === 'denied'
                  ? 'Notificações bloqueadas no navegador'
                  : notificationPermission === 'unsupported'
                    ? 'Alertas visuais ativos na tela'
                    : 'Ative as notificações do navegador'}
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              {notificationPermission === 'granted'
                ? 'Quando chegar o horário de um medicamento, você verá um alerta na tela e uma notificação do sistema.'
                : notificationPermission === 'denied'
                  ? 'As notificações foram bloqueadas nas configurações do navegador. Você ainda verá alertas na tela sempre que o VivaBem estiver aberto.'
                  : notificationPermission === 'unsupported'
                    ? 'Este navegador não suporta notificações externas, mas os alertas visuais e sonoros funcionam normalmente no site.'
                    : 'Permita notificações para ser avisado no horário programado de cada medicamento.'}
            </p>
          </div>
        </div>

        {notificationPermission === 'default' && (
          <button
            type="button"
            onClick={onRequestNotifications}
            className="px-4 py-2.5 min-h-[42px] text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-center"
          >
            Permitir notificações
          </button>
        )}
      </div>

      {/* Progress Summary */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-1">
        <p className="text-sm text-slate-600">
          Lembretes de hoje:{' '}
          <strong className="font-semibold text-slate-900 tabular-nums">
            {completedCount} concluídos
          </strong>{' '}
          ·{' '}
          <span className="tabular-nums">
            {pendingCount} {pendingCount === 1 ? 'pendente' : 'pendentes'}
          </span>
        </p>
      </div>

      {/* Reminders List */}
      {todayDoses.length === 0 ? (
        <div className="bg-white border border-sky-100 rounded-2xl p-10 text-center">
          <p className="font-display text-lg font-semibold text-slate-900">
            Nenhum lembrete programado para hoje
          </p>
          <p className="text-sm text-slate-600 mt-1">
            Cadastre um medicamento com data de início até hoje para gerar os
            lembretes automáticos.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {todayDoses.map((dose) => {
            const isDone = dose.status === 'concluido';
            const isDue =
              !isDone &&
              (dose.timingState === 'due_now' || dose.timingState === 'overdue');

            return (
              <div
                key={dose.key}
                className={`bg-white border rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                  isDue
                    ? 'border-amber-200 bg-amber-50/30'
                    : isDone
                      ? 'border-emerald-100 bg-emerald-50/20'
                      : 'border-sky-100'
                }`}
              >
                <div className="flex items-start sm:items-center gap-4">
                  <div
                    className={`px-3.5 py-2.5 rounded-xl border font-mono tabular-nums text-lg font-semibold shrink-0 ${
                      isDone
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                        : isDue
                          ? 'bg-amber-50 border-amber-200 text-amber-800'
                          : 'bg-sky-50 border-sky-200 text-sky-800'
                    }`}
                  >
                    {dose.time}
                  </div>

                  <div>
                    <h3 className="font-display text-lg font-bold text-slate-900">
                      {dose.medication.name}
                    </h3>
                    <p className="text-sm text-slate-600">
                      {dose.medication.dosage}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm">
                      {isDone ? (
                        <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700">
                          <CheckCircle2 className="h-4 w-4" />
                          Concluído
                          {dose.completedAt &&
                            ` às ${formatCompletedClock(dose.completedAt)}`}
                        </span>
                      ) : dose.timingState === 'due_now' ? (
                        <span className="inline-flex items-center gap-1.5 font-semibold text-amber-700">
                          <BellRing className="h-4 w-4" />
                          Horário programado agora
                        </span>
                      ) : dose.timingState === 'overdue' ? (
                        <span className="inline-flex items-center gap-1.5 font-medium text-amber-700">
                          <Clock className="h-4 w-4" />
                          Pendente · {formatRelativeMinutes(dose.minutesUntil)}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 font-medium text-sky-700">
                          <Clock className="h-4 w-4" />
                          Programado · {formatRelativeMinutes(dose.minutesUntil)}
                        </span>
                      )}

                      {dose.medication.notes && (
                        <>
                          <span className="text-slate-300" aria-hidden="true">
                            ·
                          </span>
                          <span className="text-slate-500">
                            {dose.medication.notes}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end shrink-0">
                  {isDone ? (
                    <button
                      type="button"
                      onClick={() => onToggleDose(dose)}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] text-sm font-medium text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <RotateCcw className="h-4 w-4 text-slate-500" />
                      <span>Desfazer</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onToggleDose(dose)}
                      className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[42px] text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-colors whitespace-nowrap cursor-pointer shadow-sm shadow-emerald-600/15"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Marcar como concluído</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

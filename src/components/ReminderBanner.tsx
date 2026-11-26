import React from 'react';
import { BellRing, Check, Clock, X } from 'lucide-react';
import { ActiveAlert } from '../types/medication';

interface ReminderBannerProps {
  alert: ActiveAlert;
  onComplete: (alert: ActiveAlert) => void;
  onSnooze: (alert: ActiveAlert) => void;
  onDismiss: (key: string) => void;
}

export const ReminderBanner: React.FC<ReminderBannerProps> = ({
  alert,
  onComplete,
  onSnooze,
  onDismiss,
}) => {
  return (
    <div
      role="alert"
      aria-live="assertive"
      className="fixed top-20 right-4 left-4 sm:left-auto sm:w-[420px] z-50 bg-white border border-sky-200 rounded-2xl shadow-xl shadow-sky-900/10 p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="h-10 w-10 rounded-xl bg-sky-50 border border-sky-100 text-sky-600 flex items-center justify-center shrink-0">
            <BellRing className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-sky-700">
              {alert.isSimulated
                ? 'Simulação de lembrete · VivaBem'
                : 'Hora do medicamento · VivaBem'}
            </p>
            <h3 className="font-display text-lg font-bold text-slate-900 mt-0.5">
              {alert.medicationName}
            </h3>
            <p className="text-sm text-slate-600 mt-0.5">
              {alert.dosage} ·{' '}
              <span className="font-mono tabular-nums font-medium text-slate-800">
                {alert.time}
              </span>
            </p>
            {alert.notes && (
              <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                {alert.notes}
              </p>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={() => onDismiss(alert.key)}
          className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
          aria-label="Fechar alerta"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => onComplete(alert)}
          className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
        >
          <Check className="h-4 w-4" />
          <span>Marcar como concluído</span>
        </button>
        <button
          type="button"
          onClick={() => onSnooze(alert)}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 min-h-[42px] text-sm font-medium text-slate-700 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
        >
          <Clock className="h-4 w-4 text-sky-600" />
          <span>Adiar 10 min</span>
        </button>
      </div>
    </div>
  );
};

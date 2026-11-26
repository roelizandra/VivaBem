import React, { useState } from 'react';
import {
  ArrowRight,
  Bell,
  CalendarPlus,
  CheckCircle2,
  Clock,
  HeartPulse,
  Pill,
} from 'lucide-react';
import { ActiveTab, ScheduledDose } from '../types/medication';
import { formatRelativeMinutes, getGreeting } from '../utils/schedule';
import { Logo } from './Logo';

interface HomePageProps {
  todayDoses: ScheduledDose[];
  activeMedicationCount: number;
  now: Date;
  onNavigate: (tab: ActiveTab) => void;
  onToggleDose: (dose: ScheduledDose) => void;
  notificationPermission: NotificationPermission | 'unsupported';
  onRequestNotifications: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  todayDoses,
  activeMedicationCount,
  now,
  onNavigate,
  onToggleDose,
  notificationPermission,
  onRequestNotifications,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const greeting = getGreeting(now);
  const completedCount = todayDoses.filter((d) => d.status === 'concluido').length;
  const pendingDoses = todayDoses.filter((d) => d.status === 'pendente');
  const nextPendingDose = pendingDoses[0] ?? null;

  const formattedToday = now.toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  return (
    <div className="space-y-12">
      {/* Hero Section: Balanced 2-Column Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 bg-white border border-sky-100 rounded-3xl p-6 sm:p-10 flex flex-col justify-between">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Logo size="sm" />
              <span className="text-xs sm:text-sm text-slate-500 capitalize">
                {formattedToday}
              </span>
            </div>

            <div className="space-y-3 pt-2">
              <h1
                className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-slate-900 leading-[1.15]"
                style={{ textWrap: 'balance' }}
              >
                {greeting}! Organize seus medicamentos com tranquilidade.
              </h1>
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                O VivaBem ajuda você a cadastrar seus medicamentos diários,
                visualizar os horários corretos de cada dose e receber lembretes
                pontuais para cuidar da sua saúde sem esquecimentos.
              </p>
            </div>
          </div>

          <div className="pt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('cadastrar')}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[48px] text-sm sm:text-base font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-sm shadow-sky-600/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2"
            >
              <CalendarPlus className="h-5 w-5" />
              <span>Cadastrar medicamento</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('medicamentos')}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[48px] text-sm sm:text-base font-semibold text-sky-800 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2"
            >
              <Pill className="h-5 w-5 text-sky-600" />
              <span>Ver meus medicamentos</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-3xl overflow-hidden border border-sky-100 bg-sky-50 min-h-[260px] lg:min-h-[380px] relative">
          {!imgFailed ? (
            <img
              src="/src/assets/images/vivabem_hero_wellness_1795696207053.jpg"
              alt="Organizador semanal de medicamentos em verde suave ao lado de um copo de água sobre mesa clara"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-sky-50 via-white to-emerald-50">
              <div className="h-14 w-14 rounded-2xl bg-sky-100 text-sky-600 flex items-center justify-center mb-3">
                <HeartPulse className="h-7 w-7" />
              </div>
              <p className="font-display text-lg font-semibold text-slate-800">
                VivaBem
              </p>
              <p className="text-sm text-slate-500 mt-1">
                Cuidar da saúde também é lembrar.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Full-Width Summary Strip below Hero Split */}
      <section
        aria-label="Resumo do dia"
        className="grid grid-cols-1 sm:grid-cols-3 gap-4"
      >
        <div className="bg-white border border-sky-100 rounded-2xl p-5 flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-500 font-medium">Doses programadas hoje</p>
            <p className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums mt-1">
              {todayDoses.length}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {activeMedicationCount}{' '}
              {activeMedicationCount === 1
                ? 'medicamento ativo'
                : 'medicamentos ativos'}
            </p>
          </div>
          <div className="h-11 w-11 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
            <Pill className="h-5 w-5" />
          </div>
        </div>

        <div className="bg-white border border-sky-100 rounded-2xl p-5 flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-500 font-medium">Doses concluídas hoje</p>
            <p className="font-display text-2xl sm:text-3xl font-bold text-emerald-700 tabular-nums mt-1">
              {completedCount}{' '}
              <span className="text-base font-normal text-slate-400">
                / {todayDoses.length}
              </span>
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {pendingDoses.length === 0 && todayDoses.length > 0
                ? 'Todas as doses de hoje concluídas'
                : `${pendingDoses.length} ${
                    pendingDoses.length === 1 ? 'dose pendente' : 'doses pendentes'
                  }`}
            </p>
          </div>
          <div className="h-11 w-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <CheckCircle2 className="h-5 w-5" />
          </div>
        </div>

        <div className="bg-white border border-sky-100 rounded-2xl p-5 flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-500 font-medium">Próximo horário</p>
            <p className="font-display text-2xl sm:text-3xl font-bold text-sky-700 font-mono tabular-nums mt-1">
              {nextPendingDose ? nextPendingDose.time : '--:--'}
            </p>
            <p className="text-xs text-slate-500 mt-1 truncate max-w-[200px]">
              {nextPendingDose
                ? `${nextPendingDose.medication.name} · ${formatRelativeMinutes(
                    nextPendingDose.minutesUntil
                  )}`
                : 'Sem doses pendentes hoje'}
            </p>
          </div>
          <div className="h-11 w-11 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
            <Clock className="h-5 w-5" />
          </div>
        </div>
      </section>

      {/* Próximos Medicamentos do Dia */}
      <section aria-labelledby="proximos-medicamentos-heading" className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2
              id="proximos-medicamentos-heading"
              className="font-display text-2xl font-bold text-slate-900"
            >
              Próximos medicamentos do dia
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Horários organizados em ordem cronológica para facilitar sua rotina de hoje.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('lembretes')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-700 hover:text-sky-800 whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
          >
            <span>Abrir central de lembretes</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {todayDoses.length === 0 ? (
          <div className="bg-white border border-sky-100 rounded-2xl p-8 sm:p-10 text-center">
            <div className="h-12 w-12 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center mx-auto mb-4">
              <Clock className="h-6 w-6" />
            </div>
            <h3 className="font-display text-lg font-semibold text-slate-900">
              Nenhum medicamento agendado para hoje
            </h3>
            <p className="text-sm text-slate-600 max-w-md mx-auto mt-1.5">
              Cadastre seu primeiro medicamento com horário e dosagem para
              acompanhar seus lembretes diários por aqui.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('cadastrar')}
              className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-xl transition-colors cursor-pointer"
            >
              <CalendarPlus className="h-4 w-4" />
              <span>Cadastrar medicamento</span>
            </button>
          </div>
        ) : (
          <div className="bg-white border border-sky-100 rounded-2xl divide-y divide-slate-100 overflow-hidden">
            {todayDoses.map((dose) => {
              const isDone = dose.status === 'concluido';
              const isUrgent =
                !isDone &&
                (dose.timingState === 'due_now' || dose.timingState === 'overdue');

              return (
                <div
                  key={dose.key}
                  className={`p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                    isDone ? 'bg-slate-50/60' : 'hover:bg-sky-50/40'
                  }`}
                >
                  <div className="flex items-start sm:items-center gap-4 min-w-0">
                    <div
                      className={`px-3 py-2 rounded-xl border font-mono tabular-nums text-base font-semibold shrink-0 ${
                        isDone
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                          : isUrgent
                            ? 'bg-amber-50 border-amber-200 text-amber-800'
                            : 'bg-sky-50 border-sky-200 text-sky-800'
                      }`}
                    >
                      {dose.time}
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                        <h3
                          className={`font-display text-base sm:text-lg font-semibold truncate ${
                            isDone
                              ? 'text-slate-500 line-through'
                              : 'text-slate-900'
                          }`}
                        >
                          {dose.medication.name}
                        </h3>
                        <span className="text-slate-300" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-sm font-medium text-slate-600">
                          {dose.medication.dosage}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs sm:text-sm text-slate-500 mt-1">
                        {isDone ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Concluído
                          </span>
                        ) : dose.timingState === 'due_now' ? (
                          <span className="inline-flex items-center gap-1 text-amber-700 font-semibold">
                            <Bell className="h-3.5 w-3.5" />
                            Horário da dose agora
                          </span>
                        ) : dose.timingState === 'overdue' ? (
                          <span className="inline-flex items-center gap-1 text-amber-700 font-medium">
                            <Clock className="h-3.5 w-3.5" />
                            Pendente · {formatRelativeMinutes(dose.minutesUntil)}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-sky-700 font-medium">
                            <Clock className="h-3.5 w-3.5" />
                            Programado · {formatRelativeMinutes(dose.minutesUntil)}
                          </span>
                        )}

                        {dose.medication.notes && (
                          <>
                            <span className="text-slate-300" aria-hidden="true">
                              ·
                            </span>
                            <span className="truncate max-w-md">
                              {dose.medication.notes}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-end shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleDose(dose)}
                      className={`inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[42px] text-sm font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
                        isDone
                          ? 'text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 focus-visible:ring-emerald-500'
                          : 'text-white bg-emerald-600 hover:bg-emerald-700 focus-visible:ring-emerald-500'
                      }`}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>
                        {isDone ? 'Concluído' : 'Marcar como concluído'}
                      </span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Gentle Notification Opt-in Strip if not yet granted */}
      {notificationPermission === 'default' && (
        <section className="bg-sky-50/80 border border-sky-200 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="h-10 w-10 rounded-xl bg-white border border-sky-200 text-sky-600 flex items-center justify-center shrink-0">
              <Bell className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900">
                Receba notificações no horário exato de cada dose
              </h3>
              <p className="text-sm text-slate-600 mt-0.5">
                Ative os alertas do navegador para ser avisado automaticamente
                mesmo enquanto realiza outras tarefas.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onRequestNotifications}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-center"
          >
            <Bell className="h-4 w-4" />
            <span>Permitir notificações</span>
          </button>
        </section>
      )}
    </div>
  );
};

import React, { useMemo, useState } from 'react';
import {
  Calendar,
  CalendarPlus,
  Clock,
  Pencil,
  Pill,
  Search,
  Trash2,
} from 'lucide-react';
import { DoseLog, FrequencyType, Medication } from '../types/medication';
import {
  formatDateBR,
  getFrequencyLabel,
  getNextDoseForMedication,
} from '../utils/schedule';

interface MedicationsListProps {
  medications: Medication[];
  logsMap: Record<string, DoseLog>;
  now: Date;
  onEdit: (medication: Medication) => void;
  onDelete: (id: string) => void;
  onAddNew: () => void;
}

export const MedicationsList: React.FC<MedicationsListProps> = ({
  medications,
  logsMap,
  now,
  onEdit,
  onDelete,
  onAddNew,
}) => {
  const [search, setSearch] = useState('');
  const [freqFilter, setFreqFilter] = useState<'all' | FrequencyType>('all');
  const [pendingDelete, setPendingDelete] = useState<Medication | null>(null);

  const sortedAndFiltered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return [...medications]
      .filter((med) => {
        if (freqFilter !== 'all' && med.frequency !== freqFilter) return false;
        if (!query) return true;
        return (
          med.name.toLowerCase().includes(query) ||
          med.dosage.toLowerCase().includes(query) ||
          (med.notes && med.notes.toLowerCase().includes(query))
        );
      })
      .sort((a, b) => {
        const firstA = [...a.times].sort()[0] || '99:99';
        const firstB = [...b.times].sort()[0] || '99:99';
        const timeCmp = firstA.localeCompare(firstB);
        if (timeCmp !== 0) return timeCmp;
        return a.name.localeCompare(b.name, 'pt-BR');
      });
  }, [medications, search, freqFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Meus medicamentos
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-1">
            Consulte seus tratamentos cadastrados, próximos horários e atualize
            informações quando precisar.
          </p>
        </div>

        <button
          type="button"
          onClick={onAddNew}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
        >
          <CalendarPlus className="h-4 w-4" />
          <span>Cadastrar medicamento</span>
        </button>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search
            className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nome, dosagem ou observação..."
            aria-label="Buscar medicamentos"
            className="w-full pl-10 pr-4 py-2.5 min-h-[44px] rounded-xl border border-sky-100 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
        </div>

        <div
          role="group"
          aria-label="Filtrar por frequência"
          className="inline-flex items-center gap-1 p-1 bg-white border border-sky-100 rounded-xl overflow-x-auto"
        >
          {(
            [
              { id: 'all', label: 'Todos' },
              { id: 'once', label: '1x ao dia' },
              { id: 'twice', label: '2x ao dia' },
              { id: 'custom', label: 'Personalizada' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFreqFilter(tab.id)}
              className={`px-3 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                freqFilter === tab.id
                  ? 'bg-sky-600 text-white'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-sky-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      {medications.length === 0 ? (
        <div className="bg-white border border-sky-100 rounded-3xl p-10 text-center">
          <div className="h-12 w-12 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center mx-auto mb-4">
            <Pill className="h-6 w-6" />
          </div>
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Você ainda não cadastrou medicamentos
          </h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto mt-1.5">
            Adicione seus medicamentos para visualizar os horários organizados e
            receber lembretes diários.
          </p>
          <button
            type="button"
            onClick={onAddNew}
            className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-xl transition-colors cursor-pointer"
          >
            <CalendarPlus className="h-4 w-4" />
            <span>Cadastrar primeiro medicamento</span>
          </button>
        </div>
      ) : sortedAndFiltered.length === 0 ? (
        <div className="bg-white border border-sky-100 rounded-2xl p-8 text-center">
          <p className="text-sm font-medium text-slate-700">
            Nenhum medicamento encontrado com os filtros atuais.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setFreqFilter('all');
            }}
            className="mt-3 text-sm font-semibold text-sky-700 hover:text-sky-800 cursor-pointer"
          >
            Limpar filtros
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {sortedAndFiltered.map((med) => {
            const sortedTimes = [...med.times].sort((a, b) => a.localeCompare(b));
            const nextDose = getNextDoseForMedication(med, logsMap, now);
            const freqText = getFrequencyLabel(
              med.frequency,
              med.customFrequencyLabel
            );

            return (
              <article
                key={med.id}
                className="bg-white border border-sky-100 rounded-2xl p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="font-display text-xl font-bold text-slate-900 truncate">
                        {med.name}
                      </h2>
                      <p className="text-sm text-slate-600 mt-0.5">
                        {med.dosage} · {freqText}
                      </p>
                    </div>
                    <div className="h-10 w-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
                      <Pill className="h-5 w-5" />
                    </div>
                  </div>

                  {/* Horários */}
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold text-slate-500">
                      Horários programados
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      {sortedTimes.map((t) => (
                        <span
                          key={t}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-50 border border-sky-200 font-mono tabular-nums text-sm font-semibold text-sky-800"
                        >
                          <Clock className="h-3.5 w-3.5 text-sky-600" />
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Próximo horário e período */}
                  <div className="pt-2 border-t border-slate-100 space-y-1.5 text-sm">
                    <div className="flex items-center gap-2 text-emerald-700 font-medium">
                      <Clock className="h-4 w-4 shrink-0" />
                      <span>
                        Próximo horário:{' '}
                        <strong className="font-semibold">
                          {nextDose ? nextDose.label : 'Tratamento finalizado'}
                        </strong>
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-slate-500 text-xs sm:text-sm tabular-nums">
                      <Calendar className="h-4 w-4 shrink-0 text-slate-400" />
                      <span>
                        Início em {formatDateBR(med.startDate)}
                        {med.endDate
                          ? ` · Término em ${formatDateBR(med.endDate)}`
                          : ' · Uso contínuo'}
                      </span>
                    </div>
                  </div>

                  {med.notes && (
                    <p className="text-sm text-slate-600 bg-slate-50 rounded-xl p-3 leading-relaxed">
                      {med.notes}
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => onEdit(med)}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[40px] text-sm font-medium text-sky-800 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Pencil className="h-4 w-4" />
                    <span>Editar</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPendingDelete(med)}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[40px] text-sm font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                    <span>Excluir</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Confirmation Modal (in-app, never window.confirm) */}
      {pendingDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-modal-title"
          className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <h2
              id="delete-modal-title"
              className="font-display text-xl font-bold text-slate-900"
            >
              Excluir medicamento?
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Você tem certeza que deseja excluir{' '}
              <strong className="font-semibold text-slate-900">
                {pendingDelete.name}
              </strong>{' '}
              ({pendingDelete.dosage})? Os horários futuros deixarão de aparecer
              nos lembretes, mas registros já concluídos no histórico serão
              mantidos.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                className="px-4 py-2 min-h-[42px] text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  onDelete(pendingDelete.id);
                  setPendingDelete(null);
                }}
                className="px-4 py-2 min-h-[42px] text-sm font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition-colors cursor-pointer"
              >
                Sim, excluir
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

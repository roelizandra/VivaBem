import React, { useMemo, useState } from 'react';
import { CheckCircle2, Clock, History, Search } from 'lucide-react';
import {
  HistoryRow,
  formatCompletedClock,
  formatShortDateBR,
  getTodayISO,
} from '../utils/schedule';

interface HistoryViewProps {
  rows: HistoryRow[];
  now: Date;
  onMarkCompleted: (row: HistoryRow) => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  rows,
  now,
  onMarkCompleted,
}) => {
  const [statusFilter, setStatusFilter] = useState<
    'all' | 'concluido' | 'pendente'
  >('all');
  const [search, setSearch] = useState('');

  const todayISO = getTodayISO(now);

  const stats = useMemo(() => {
    const completed = rows.filter((r) => r.status === 'concluido').length;
    const pending = rows.length - completed;
    return { total: rows.length, completed, pending };
  }, [rows]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((row) => {
      if (statusFilter !== 'all' && row.status !== statusFilter) return false;
      if (!q) return true;
      return (
        row.medicationName.toLowerCase().includes(q) ||
        row.dosage.toLowerCase().includes(q)
      );
    });
  }, [rows, statusFilter, search]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
          Histórico de lembretes
        </h1>
        <p className="text-sm sm:text-base text-slate-600 mt-1">
          Acompanhe os registros anteriores e verifique quais doses já foram
          concluídas ou permanecem pendentes.
        </p>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-sky-100 rounded-2xl p-4 sm:p-5">
          <p className="text-xs sm:text-sm text-slate-500 font-medium">
            Registros recentes
          </p>
          <p className="font-display text-2xl font-bold text-slate-900 tabular-nums mt-1">
            {stats.total}
          </p>
        </div>
        <div className="bg-white border border-sky-100 rounded-2xl p-4 sm:p-5">
          <p className="text-xs sm:text-sm text-slate-500 font-medium">
            Lembretes concluídos
          </p>
          <p className="font-display text-2xl font-bold text-emerald-700 tabular-nums mt-1">
            {stats.completed}
          </p>
        </div>
        <div className="bg-white border border-sky-100 rounded-2xl p-4 sm:p-5">
          <p className="text-xs sm:text-sm text-slate-500 font-medium">
            Lembretes pendentes
          </p>
          <p className="font-display text-2xl font-bold text-amber-700 tabular-nums mt-1">
            {stats.pending}
          </p>
        </div>
      </div>

      {/* Filter Toolbar */}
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
            placeholder="Filtrar por medicamento..."
            aria-label="Filtrar histórico por medicamento"
            className="w-full pl-10 pr-4 py-2.5 min-h-[44px] rounded-xl border border-sky-100 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
        </div>

        <div
          role="group"
          aria-label="Filtrar por status do lembrete"
          className="inline-flex items-center gap-1 p-1 bg-white border border-sky-100 rounded-xl"
        >
          {(
            [
              { id: 'all', label: 'Todos' },
              { id: 'concluido', label: 'Concluídos' },
              { id: 'pendente', label: 'Pendentes' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                statusFilter === tab.id
                  ? 'bg-sky-600 text-white'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-sky-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* History Table / List */}
      {filteredRows.length === 0 ? (
        <div className="bg-white border border-sky-100 rounded-2xl p-10 text-center">
          <div className="h-12 w-12 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center mx-auto mb-4">
            <History className="h-6 w-6" />
          </div>
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Nenhum registro encontrado
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Conforme os horários dos medicamentos forem acontecendo, o histórico
            será atualizado automaticamente aqui.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-sky-100 rounded-2xl overflow-hidden">
          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-sky-100 bg-sky-50/50 text-xs font-semibold text-slate-600">
                  <th className="py-3.5 px-5">Medicamento</th>
                  <th className="py-3.5 px-5">Data</th>
                  <th className="py-3.5 px-5">Horário programado</th>
                  <th className="py-3.5 px-5">Status do lembrete</th>
                  <th className="py-3.5 px-5 text-right">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredRows.map((row) => {
                  const isDone = row.status === 'concluido';
                  return (
                    <tr
                      key={row.key}
                      className="hover:bg-sky-50/30 transition-colors"
                    >
                      <td className="py-4 px-5">
                        <p className="font-semibold text-slate-900">
                          {row.medicationName}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {row.dosage}
                        </p>
                      </td>
                      <td className="py-4 px-5 text-slate-700 tabular-nums">
                        {formatShortDateBR(row.date, todayISO)}
                      </td>
                      <td className="py-4 px-5 font-mono tabular-nums font-semibold text-slate-900">
                        {row.scheduledTime}
                      </td>
                      <td className="py-4 px-5">
                        {isDone ? (
                          <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700">
                            <CheckCircle2 className="h-4 w-4 shrink-0" />
                            <span>
                              Concluído
                              {row.completedAt &&
                                ` (${formatCompletedClock(row.completedAt)})`}
                            </span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 font-medium text-amber-700">
                            <Clock className="h-4 w-4 shrink-0" />
                            <span>Pendente</span>
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-5 text-right">
                        {!isDone ? (
                          <button
                            type="button"
                            onClick={() => onMarkCompleted(row)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 min-h-[36px] text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>Marcar concluído</span>
                          </button>
                        ) : (
                          <span className="text-xs text-slate-400">
                            Registrado
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card Rows */}
          <div className="md:hidden divide-y divide-slate-100">
            {filteredRows.map((row) => {
              const isDone = row.status === 'concluido';
              return (
                <div key={row.key} className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-slate-900">
                        {row.medicationName}
                      </p>
                      <p className="text-xs text-slate-500">{row.dosage}</p>
                    </div>
                    <span className="font-mono tabular-nums text-sm font-semibold text-sky-800 bg-sky-50 border border-sky-200 px-2.5 py-1 rounded-lg">
                      {row.scheduledTime}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3 text-xs">
                    <span className="text-slate-500 tabular-nums">
                      {formatShortDateBR(row.date, todayISO)}
                    </span>

                    {isDone ? (
                      <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Concluído
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onMarkCompleted(row)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg cursor-pointer"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Concluir</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

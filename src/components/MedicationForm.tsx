import React, { useEffect, useState } from 'react';
import { Calendar, Clock, Plus, Save, Trash2, X } from 'lucide-react';
import { FrequencyType, Medication } from '../types/medication';
import { addTwelveHours, getTodayISO } from '../utils/schedule';

interface MedicationFormProps {
  editingMedication: Medication | null;
  onSave: (data: Omit<Medication, 'id' | 'createdAt'>, existingId?: string) => void;
  onCancel: () => void;
}

export const MedicationForm: React.FC<MedicationFormProps> = ({
  editingMedication,
  onSave,
  onCancel,
}) => {
  const [name, setName] = useState('');
  const [dosage, setDosage] = useState('');
  const [frequency, setFrequency] = useState<FrequencyType>('once');
  const [customFrequencyLabel, setCustomFrequencyLabel] = useState('');
  const [times, setTimes] = useState<string[]>(['08:00']);
  const [startDate, setStartDate] = useState(getTodayISO());
  const [endDate, setEndDate] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (editingMedication) {
      setName(editingMedication.name);
      setDosage(editingMedication.dosage);
      setFrequency(editingMedication.frequency);
      setCustomFrequencyLabel(editingMedication.customFrequencyLabel || '');
      setTimes(
        editingMedication.times.length > 0 ? editingMedication.times : ['08:00']
      );
      setStartDate(editingMedication.startDate);
      setEndDate(editingMedication.endDate || '');
      setNotes(editingMedication.notes || '');
      setError(null);
    } else {
      setName('');
      setDosage('');
      setFrequency('once');
      setCustomFrequencyLabel('');
      setTimes(['08:00']);
      setStartDate(getTodayISO());
      setEndDate('');
      setNotes('');
      setError(null);
    }
  }, [editingMedication]);

  const handleFrequencyChange = (nextFreq: FrequencyType) => {
    setFrequency(nextFreq);
    setError(null);
    if (nextFreq === 'once') {
      setTimes([times[0] || '08:00']);
    } else if (nextFreq === 'twice') {
      const first = times[0] || '08:00';
      const second = times[1] || addTwelveHours(first);
      setTimes([first, second]);
    } else {
      if (times.length < 2) {
        setTimes([times[0] || '08:00', '14:00', '20:00']);
      }
    }
  };

  const handleTimeChange = (index: number, value: string) => {
    const updated = [...times];
    updated[index] = value;
    if (frequency === 'twice' && index === 0 && value && !editingMedication) {
      updated[1] = addTwelveHours(value);
    }
    setTimes(updated);
  };

  const handleAddTime = () => {
    setTimes([...times, '18:00']);
  };

  const handleRemoveTime = (index: number) => {
    if (times.length <= 1) return;
    setTimes(times.filter((_, idx) => idx !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedDosage = dosage.trim();

    if (!trimmedName) {
      setError('Por favor, informe o nome do medicamento.');
      return;
    }
    if (!trimmedDosage) {
      setError('Por favor, informe a dosagem do medicamento.');
      return;
    }

    const validTimes = Array.from(
      new Set(times.map((t) => t.trim()).filter((t) => /^\d{2}:\d{2}$/.test(t)))
    ).sort((a, b) => a.localeCompare(b));

    if (validTimes.length === 0) {
      setError('Adicione pelo menos um horário válido.');
      return;
    }

    if (!startDate) {
      setError('Informe a data de início do tratamento.');
      return;
    }

    if (endDate && endDate < startDate) {
      setError('A data de término não pode ser anterior à data de início.');
      return;
    }

    onSave(
      {
        name: trimmedName,
        dosage: trimmedDosage,
        times: validTimes,
        frequency,
        customFrequencyLabel:
          frequency === 'custom' ? customFrequencyLabel.trim() : undefined,
        startDate,
        endDate: endDate || undefined,
        notes: notes.trim() || undefined,
      },
      editingMedication?.id
    );
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
          {editingMedication ? 'Editar medicamento' : 'Cadastrar medicamento'}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 mt-1">
          {editingMedication
            ? 'Atualize a dosagem, os horários ou as observações deste medicamento.'
            : 'Preencha as informações abaixo para organizar seus horários e receber lembretes.'}
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="bg-white border border-sky-100 rounded-3xl p-6 sm:p-8 space-y-6"
      >
        {error && (
          <div
            role="alert"
            className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-sm font-medium text-rose-800"
          >
            {error}
          </div>
        )}

        {/* Nome e Dosagem */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="space-y-2">
            <label
              htmlFor="med-name"
              className="block text-sm font-semibold text-slate-800"
            >
              Nome do medicamento <span className="text-sky-600">*</span>
            </label>
            <input
              id="med-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex.: Losartana Potássica"
              className="w-full px-4 py-2.5 min-h-[44px] rounded-xl border border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-shadow"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="med-dosage"
              className="block text-sm font-semibold text-slate-800"
            >
              Dosagem <span className="text-sky-600">*</span>
            </label>
            <input
              id="med-dosage"
              type="text"
              required
              value={dosage}
              onChange={(e) => setDosage(e.target.value)}
              placeholder="Ex.: 50 mg · 1 comprimido"
              className="w-full px-4 py-2.5 min-h-[44px] rounded-xl border border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-shadow"
            />
          </div>
        </div>

        {/* Frequência */}
        <div className="space-y-2.5">
          <span className="block text-sm font-semibold text-slate-800">
            Frequência <span className="text-sky-600">*</span>
          </span>
          <div
            role="group"
            aria-label="Frequência do medicamento"
            className="grid grid-cols-1 sm:grid-cols-3 gap-2 p-1.5 bg-sky-50/70 border border-sky-100 rounded-2xl"
          >
            {(
              [
                { id: 'once', label: 'Uma vez ao dia' },
                { id: 'twice', label: 'Duas vezes ao dia' },
                { id: 'custom', label: 'Personalizada' },
              ] as const
            ).map((option) => {
              const selected = frequency === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => handleFrequencyChange(option.id)}
                  className={`px-3.5 py-2.5 min-h-[42px] text-sm font-medium rounded-xl transition-all whitespace-nowrap cursor-pointer ${
                    selected
                      ? 'bg-white text-sky-700 font-semibold shadow-sm border border-sky-200'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>

          {frequency === 'custom' && (
            <div className="pt-2">
              <label
                htmlFor="med-custom-freq"
                className="block text-xs font-medium text-slate-600 mb-1.5"
              >
                Descrição da frequência (opcional)
              </label>
              <input
                id="med-custom-freq"
                type="text"
                value={customFrequencyLabel}
                onChange={(e) => setCustomFrequencyLabel(e.target.value)}
                placeholder="Ex.: A cada 8 horas ou 3 vezes ao dia"
                className="w-full px-4 py-2 min-h-[42px] rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>
          )}
        </div>

        {/* Horários */}
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <label className="inline-flex items-center gap-2 text-sm font-semibold text-slate-800">
              <Clock className="h-4 w-4 text-sky-600" />
              <span>
                {times.length > 1
                  ? 'Horários em que deve ser tomado'
                  : 'Horário em que deve ser tomado'}{' '}
                <span className="text-sky-600">*</span>
              </span>
            </label>

            {frequency === 'custom' && (
              <button
                type="button"
                onClick={handleAddTime}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Adicionar horário</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {times.map((timeVal, index) => (
              <div
                key={index}
                className="flex items-center gap-2 bg-slate-50/80 border border-slate-200 rounded-xl px-3.5 py-2"
              >
                <span className="text-xs font-medium text-slate-500 whitespace-nowrap">
                  {times.length > 1 ? `${index + 1}º horário` : 'Horário'}
                </span>
                <input
                  type="time"
                  required
                  value={timeVal}
                  onChange={(e) => handleTimeChange(index, e.target.value)}
                  aria-label={`Horário ${index + 1}`}
                  className="flex-1 bg-transparent text-slate-900 font-mono tabular-nums text-base font-medium focus:outline-none min-h-[36px]"
                />
                {frequency === 'custom' && times.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveTime(index)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg transition-colors cursor-pointer"
                    aria-label={`Remover horário ${index + 1}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Datas */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="space-y-2">
            <label
              htmlFor="med-start-date"
              className="inline-flex items-center gap-2 text-sm font-semibold text-slate-800"
            >
              <Calendar className="h-4 w-4 text-sky-600" />
              <span>
                Data de início <span className="text-sky-600">*</span>
              </span>
            </label>
            <input
              id="med-start-date"
              type="date"
              required
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-4 py-2.5 min-h-[44px] rounded-xl border border-slate-200 bg-white text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="med-end-date"
              className="inline-flex items-center gap-2 text-sm font-semibold text-slate-800"
            >
              <Calendar className="h-4 w-4 text-slate-400" />
              <span>Data de término (opcional)</span>
            </label>
            <input
              id="med-end-date"
              type="date"
              value={endDate}
              min={startDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-4 py-2.5 min-h-[44px] rounded-xl border border-slate-200 bg-white text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>
        </div>

        {/* Observações */}
        <div className="space-y-2">
          <label
            htmlFor="med-notes"
            className="block text-sm font-semibold text-slate-800"
          >
            Observações (opcional)
          </label>
          <textarea
            id="med-notes"
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Ex.: Tomar após o café da manhã com bastante água."
            className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 resize-y"
          />
        </div>

        {/* Actions */}
        <div className="pt-2 flex flex-wrap items-center justify-end gap-3 border-t border-slate-100">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
          >
            <X className="h-4 w-4" />
            <span>Cancelar</span>
          </button>

          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 px-6 py-2.5 min-h-[44px] text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-xl transition-colors whitespace-nowrap cursor-pointer shadow-sm shadow-sky-600/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2"
          >
            <Save className="h-4 w-4" />
            <span>
              {editingMedication ? 'Salvar alterações' : 'Salvar medicamento'}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
};

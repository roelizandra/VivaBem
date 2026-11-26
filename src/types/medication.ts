export type FrequencyType = 'once' | 'twice' | 'custom';

export type ActiveTab =
  | 'inicio'
  | 'cadastrar'
  | 'medicamentos'
  | 'lembretes'
  | 'historico';

export interface Medication {
  id: string;
  name: string;
  dosage: string;
  times: string[]; // Format: "HH:MM", sorted ascending
  frequency: FrequencyType;
  customFrequencyLabel?: string;
  startDate: string; // Format: "YYYY-MM-DD"
  endDate?: string; // Optional Format: "YYYY-MM-DD"
  notes?: string;
  createdAt: string;
}

export interface DoseLog {
  id: string; // Composite key: `${medicationId}__${date}__${time}`
  medicationId: string;
  medicationName: string;
  dosage: string;
  date: string; // "YYYY-MM-DD"
  scheduledTime: string; // "HH:MM"
  status: 'concluido' | 'pendente';
  completedAt?: string; // ISO string
}

export interface ScheduledDose {
  key: string; // `${medicationId}__${date}__${time}`
  medication: Medication;
  date: string; // "YYYY-MM-DD"
  time: string; // "HH:MM"
  status: 'concluido' | 'pendente';
  completedAt?: string;
  timingState: 'completed' | 'due_now' | 'overdue' | 'upcoming';
  minutesUntil: number; // positive if upcoming, 0 if now, negative if past
}

export interface ActiveAlert {
  key: string;
  medicationId: string;
  medicationName: string;
  dosage: string;
  time: string;
  date: string;
  notes?: string;
  isSimulated?: boolean;
}

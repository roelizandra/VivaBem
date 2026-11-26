import React from 'react';
import { ShieldAlert } from 'lucide-react';
import { Logo } from './Logo';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-sky-100 bg-white mt-16 pb-20 lg:pb-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b border-slate-100">
          <div className="space-y-2">
            <Logo size="sm" />
            <p className="text-base font-display font-semibold text-slate-800">
              VivaBem – Cuidar da saúde também é lembrar.
            </p>
          </div>
          <p className="text-sm text-slate-500 max-w-md">
            Ferramenta de organização pessoal para rotina diária de horários e
            acompanhamento de doses.
          </p>
        </div>

        <div className="pt-6 flex items-start gap-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
          <ShieldAlert className="h-4 w-4 text-sky-600 shrink-0 mt-0.5" aria-hidden="true" />
          <p>
            <strong className="font-semibold text-slate-700">Aviso importante:</strong>{' '}
            O VivaBem é uma ferramenta de apoio à organização de horários e não
            substitui, em nenhuma hipótese, as orientações, prescrições ou o
            acompanhamento de médicos e farmacêuticos. Em caso de dúvida sobre
            doses ou reações, procure um profissional de saúde.
          </p>
        </div>
      </div>
    </footer>
  );
};

import React from 'react';
import {
  Bell,
  BellRing,
  CalendarPlus,
  History,
  Home,
  Pill,
} from 'lucide-react';
import { ActiveTab } from '../types/medication';
import { Logo } from './Logo';

interface HeaderProps {
  activeTab: ActiveTab;
  onNavigate: (tab: ActiveTab) => void;
  notificationPermission: NotificationPermission | 'unsupported';
  onRequestNotifications: () => void;
  pendingCount: number;
}

const NAV_ITEMS: {
  id: ActiveTab;
  label: string;
  mobileLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'inicio', label: 'Início', mobileLabel: 'Início', icon: Home },
  {
    id: 'cadastrar',
    label: 'Cadastrar medicamento',
    mobileLabel: 'Cadastrar',
    icon: CalendarPlus,
  },
  {
    id: 'medicamentos',
    label: 'Meus medicamentos',
    mobileLabel: 'Medicamentos',
    icon: Pill,
  },
  { id: 'lembretes', label: 'Lembretes', mobileLabel: 'Lembretes', icon: Bell },
  {
    id: 'historico',
    label: 'Histórico',
    mobileLabel: 'Histórico',
    icon: History,
  },
];

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onNavigate,
  notificationPermission,
  onRequestNotifications,
  pendingCount,
}) => {
  const isGranted = notificationPermission === 'granted';

  return (
    <>
      <header className="bg-white/95 backdrop-blur-md border-b border-sky-100 lg:sticky lg:top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element Brand Wordmark */}
          <button
            type="button"
            onClick={() => onNavigate('inicio')}
            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded-lg py-1 whitespace-nowrap shrink-0 cursor-pointer"
            aria-label="Ir para a página inicial do VivaBem"
          >
            <Logo size="md" />
          </button>

          {/* Zone 2: 5 clean single-line navigation links */}
          <nav
            aria-label="Navegação principal"
            className="hidden lg:flex items-center gap-6"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`relative py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded-md ${
                    isActive
                      ? 'text-sky-700 font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                  {item.id === 'lembretes' && pendingCount > 0 && (
                    <span className="ml-1.5 text-xs font-mono tabular-nums text-sky-600">
                      ({pendingCount})
                    </span>
                  )}
                  {isActive && (
                    <span
                      className="absolute left-0 right-0 -bottom-[17px] h-0.5 bg-sky-600 rounded-full"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary notification action */}
          <div className="flex items-center shrink-0">
            {isGranted ? (
              <button
                type="button"
                onClick={() => onNavigate('lembretes')}
                className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-sm font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl hover:bg-emerald-100/80 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              >
                <BellRing className="h-4 w-4 text-emerald-600" />
                <span>Alertas ativos</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onRequestNotifications}
                className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-sm font-semibold text-white bg-sky-600 rounded-xl hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-sm shadow-sky-600/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2"
              >
                <Bell className="h-4 w-4" />
                <span>Ativar alertas</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile & Tablet Bottom Navigation (compact 56px height <= 15% cap) */}
      <nav
        aria-label="Navegação móvel"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-sky-100"
      >
        <div className="grid grid-cols-5 h-14 max-w-2xl mx-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-500 ${
                  isActive
                    ? 'text-sky-600 font-semibold'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <span className="relative">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="text-[11px] leading-tight whitespace-nowrap truncate max-w-[70px]">
                  {item.mobileLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};

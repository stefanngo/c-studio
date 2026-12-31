import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRightLeft,
  BookOpen,
  Calendar,
  Code2,
  Compass,
  Cpu,
  FlaskConical,
  LayoutDashboard,
  Menu,
  Moon,
  RefreshCw,
  Sun,
  Terminal,
  Trophy,
  X,
  Zap,
} from 'lucide-react';
import { NAV_LABELS, getUiText } from '../../i18n/ui';
import { useAppStore } from '../../store/useAppStore';
import type { NavSection } from '../../types';
import { RichText } from '../ui/RichText';

interface NavMeta {
  id: NavSection;
  tourAnchor: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_META: NavMeta[] = [
  { id: 'dashboard', tourAnchor: 'nav-dashboard', icon: LayoutDashboard },
  { id: 'curriculum', tourAnchor: 'nav-curriculum', icon: BookOpen },
  { id: 'visualizers', tourAnchor: 'nav-visualizers', icon: Cpu },
  { id: 'drills', tourAnchor: 'nav-drills', icon: Zap },
  { id: 'labs', tourAnchor: 'nav-labs', icon: FlaskConical },
  { id: 'exercises', tourAnchor: 'nav-exercises', icon: Code2 },
  { id: 'exams', tourAnchor: 'nav-exams', icon: Trophy },
  { id: 'man', tourAnchor: 'nav-man', icon: Terminal },
  { id: 'rosetta', tourAnchor: 'nav-rosetta', icon: ArrowRightLeft },
];

interface AppShellProps {
  activeNav: NavSection;
  onSelectNav: (nav: NavSection) => void;
  readinessPct: number;
  eloRating: number;
  onOpenSync: () => void;
  onOpenGuide: () => void;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  activeNav,
  onSelectNav,
  readinessPct,
  eloRating,
  onOpenSync,
  onOpenGuide,
  children,
}) => {
  const { state, setLens, toggleTheme, toggleLanguage } = useAppStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const t = getUiText(state.language);
  const navText = NAV_LABELS[state.language];
  const reviewCount = Object.keys(state.reviewQueue).length;

  const daysToExam = useMemo(() => {
    const target = new Date(`${state.planner.examDate}T00:00:00`);
    const now = new Date();
    const diff = Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return Math.max(0, Number.isFinite(diff) ? diff : 7);
  }, [state.planner.examDate]);

  const renderNavLinks = (closeOnSelect = false) => (
    <nav className="p-2.5 space-y-0.5">
      {NAV_META.map((item) => {
        const Icon = item.icon;
        const active = activeNav === item.id;
        const copy = navText[item.id];
        return (
          <button
            key={item.id}
            type="button"
            data-tour={closeOnSelect ? undefined : item.tourAnchor}
            onClick={() => {
              onSelectNav(item.id);
              if (closeOnSelect) setMobileMenuOpen(false);
            }}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-left transition cursor-pointer ${
              active
                ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-semibold border border-[var(--accent-border)]'
                : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] border border-transparent'
            }`}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <div className="min-w-0">
              <div className="text-[13px] leading-snug truncate">{copy.label}</div>
              <div className="text-[11px] text-[var(--text-muted)] leading-snug truncate">
                {copy.shortHint}
              </div>
            </div>
          </button>
        );
      })}
    </nav>
  );

  const renderSidebarFooter = (closeOnSelect = false) => (
    <div className="p-2.5 space-y-2.5 border-t border-[var(--border)] bg-[var(--bg-subtle)]">
      {/* Study Pulse Panel — fills bottom space intentionally with live progress */}
      <div className="p-3 rounded-md bg-[var(--bg-surface)] border border-[var(--border)] space-y-2.5">
        <div className="flex items-center justify-between text-[11px]">
          <span className="inline-flex items-center gap-1 font-semibold text-[var(--text-primary)]">
            <Calendar className="w-3.5 h-3.5 text-[var(--accent)]" />
            {t.sidebarExamCountdown}
          </span>
          <span className="font-mono tnum text-[var(--accent)] font-semibold">
            {t.sidebarDaysLeft(daysToExam)}
          </span>
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between text-[11px] font-mono tnum text-[var(--text-secondary)]">
            <span>
              {t.ready}: <strong className="text-[var(--text-primary)]">{readinessPct}%</strong>
            </span>
            <span>{t.sidebarBudget(state.planner.hoursPerDay)}</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-[var(--bg-subtle)] overflow-hidden">
            <div
              className="h-full rounded-full bg-[var(--accent)] transition-all"
              style={{ width: `${Math.max(4, Math.min(100, readinessPct))}%` }}
            />
          </div>
        </div>

        {reviewCount > 0 && (
          <button
            type="button"
            onClick={() => {
              onSelectNav('drills');
              if (closeOnSelect) setMobileMenuOpen(false);
            }}
            className="w-full px-2.5 py-1.5 rounded bg-[var(--warn-soft)] border border-[var(--warn)]/40 text-[11px] font-medium text-[var(--text-primary)] flex items-center justify-between gap-1 hover:border-[var(--warn)] transition cursor-pointer"
          >
            <span className="inline-flex items-center gap-1.5 truncate">
              <AlertCircle className="w-3.5 h-3.5 text-[var(--warn)] shrink-0" />
              <span className="truncate">{t.sidebarReviewQueue(reviewCount)}</span>
            </span>
            <span className="font-mono text-[var(--warn)]">→</span>
          </button>
        )}
      </div>

      {/* Exam Contract */}
      <div className="p-3 rounded-md bg-[var(--bg-surface)] border border-[var(--border)] text-[11px] text-[var(--text-secondary)] space-y-1">
        <div className="font-semibold text-[var(--text-primary)]">{t.sidebarExamContract}</div>
        <div className="leading-relaxed">
          <RichText text={t.sidebarExamContractBody} />
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 h-14 border-b border-[var(--border)] bg-[var(--bg-surface)] px-3 sm:px-5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="lg:hidden p-1.5 rounded-md border border-[var(--border)] hover:bg-[var(--bg-subtle)] cursor-pointer"
            aria-label="Toggle navigation"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => onSelectNav('dashboard')}
            className="flex items-center gap-2.5 cursor-pointer"
          >
            <span className="w-7 h-7 rounded-md bg-[var(--accent)] text-[#F9FAF7] font-mono font-semibold text-sm flex items-center justify-center">
              C
            </span>
            <div className="text-left leading-tight">
              <div className="font-editorial text-xl leading-none text-[var(--text-primary)]">
                C Studio
              </div>
              <div className="text-[10px] font-mono text-[var(--text-muted)] hidden sm:block">
                {t.brandSub}
              </div>
            </div>
          </button>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          {/* Dual Track Switch */}
          <div
            className="inline-flex rounded-md border border-[var(--border)] bg-[var(--bg-subtle)] p-0.5 text-xs"
            role="group"
            aria-label="Learning Track"
          >
            <button
              type="button"
              onClick={() => setLens('beginner')}
              className={`px-2.5 py-1 rounded font-medium transition cursor-pointer ${
                state.lens === 'beginner'
                  ? 'bg-[var(--bg-surface)] text-[var(--accent)] font-semibold'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {t.trackBeginner}
            </button>
            <button
              type="button"
              onClick={() => setLens('python')}
              className={`px-2.5 py-1 rounded font-medium transition cursor-pointer ${
                state.lens === 'python'
                  ? 'bg-[var(--bg-surface)] text-[var(--accent)] font-semibold'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {t.trackPython}
            </button>
          </div>

          {/* Quiet Status Readout */}
          <button
            type="button"
            onClick={() => onSelectNav('dashboard')}
            className="hidden md:inline-flex items-center gap-2 px-2.5 py-1 rounded-md border border-[var(--border)] bg-[var(--bg-subtle)] text-xs font-mono tnum text-[var(--text-secondary)] hover:border-[var(--border-strong)] cursor-pointer"
          >
            <span>
              {t.ready} <strong className="text-[var(--text-primary)]">{readinessPct}%</strong>
            </span>
            <span className="text-[var(--border-strong)]">·</span>
            <span>
              <strong className="text-[var(--accent)]">{eloRating}</strong> Elo
            </span>
          </button>

          {/* Guide / Walkthrough */}
          <button
            type="button"
            onClick={onOpenGuide}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            title="How C Studio Works & Live Tour"
          >
            <Compass className="w-3.5 h-3.5 text-[var(--accent)]" />
            <span className="hidden sm:inline">{t.guide}</span>
          </button>

          {/* Sync & Backup */}
          <button
            type="button"
            onClick={onOpenSync}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            title="Sync Code & JSON Backup"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[var(--text-muted)]" />
            <span className="hidden sm:inline">{t.sync}</span>
          </button>

          {/* EN / VI Language Toggle right beside Theme Toggle */}
          <button
            type="button"
            onClick={toggleLanguage}
            aria-label="Toggle language"
            title={t.switchLangTitle}
            className="inline-flex items-center rounded-md border border-[var(--border)] bg-[var(--bg-subtle)] p-0.5 text-[11px] font-mono font-semibold cursor-pointer hover:border-[var(--accent)] transition"
          >
            <span
              className={`px-1.5 py-0.5 rounded ${
                state.language === 'en'
                  ? 'bg-[var(--bg-surface)] text-[var(--accent)]'
                  : 'text-[var(--text-muted)]'
              }`}
            >
              EN
            </span>
            <span
              className={`px-1.5 py-0.5 rounded ${
                state.language === 'vi'
                  ? 'bg-[var(--bg-surface)] text-[var(--accent)]'
                  : 'text-[var(--text-muted)]'
              }`}
            >
              VI
            </span>
          </button>

          {/* Botanical Paper / Pine Charcoal Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            className="p-1.5 rounded-md border border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            aria-label="Toggle theme"
            title={state.theme === 'dark' ? t.switchToLight : t.switchToDark}
          >
            {state.theme === 'dark' ? (
              <Sun className="w-4 h-4 text-[var(--warn)]" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </button>
        </div>
      </header>

      {/* Body Layout */}
      <div className="flex-1 flex min-h-0">
        {/* Sticky Desktop Sidebar */}
        <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r border-[var(--border)] bg-[var(--bg-subtle)] sticky top-14 h-[calc(100vh-3.5rem)] justify-between overflow-y-auto">
          <div className="flex-1 overflow-y-auto">{renderNavLinks(false)}</div>
          {renderSidebarFooter(false)}
        </aside>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-40 lg:hidden flex">
            <div className="w-64 bg-[var(--bg-subtle)] border-r border-[var(--border)] h-full pt-14 flex flex-col justify-between overflow-y-auto shadow-xl">
              <div className="flex-1 overflow-y-auto">{renderNavLinks(true)}</div>
              {renderSidebarFooter(true)}
            </div>
            <div className="flex-1 bg-black/40" onClick={() => setMobileMenuOpen(false)} />
          </div>
        )}

        {/* Main Workspace */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-[1440px] mx-auto w-full">
          {children}
        </main>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';
import { SECTION_GUIDES, getUiText } from '../../i18n/ui';
import { useAppStore } from '../../store/useAppStore';
import type { NavSection } from '../../types';
import { RichText } from '../ui/RichText';

interface SectionGuideProps {
  section: NavSection;
  defaultOpen?: boolean;
}

export const SectionGuide: React.FC<SectionGuideProps> = ({
  section,
  defaultOpen = false,
}) => {
  const { state } = useAppStore();
  const [open, setOpen] = useState(defaultOpen);
  const guide = SECTION_GUIDES[state.language][section];
  const t = getUiText(state.language);

  return (
    <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-full px-4 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-[var(--bg-subtle)]/70 transition cursor-pointer"
      >
        <span className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
          <HelpCircle className="w-4 h-4 text-[var(--accent)] shrink-0" />
          <span>{guide.title}</span>
        </span>
        <span className="inline-flex items-center gap-1.5 text-[11px] text-[var(--text-muted)] shrink-0">
          <span className="hidden sm:inline">{t.howToUseToggle}</span>
          <ChevronDown
            className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`}
          />
        </span>
      </button>

      {open && (
        <div className="px-4 sm:px-5 pb-4 pt-3 border-t border-[var(--border)] bg-[var(--bg-subtle)]/40 space-y-4">
          <p className="prose-copy-sm text-[var(--text-primary)] m-0 max-w-3xl">
            <RichText text={guide.summary} />
          </p>

          <div className="grid md:grid-cols-2 gap-4 pt-1">
            <div className="space-y-2">
              <div className="text-[11px] font-display font-bold uppercase tracking-wider text-[var(--accent)]">
                {t.featuresLabel}
              </div>
              <ul className="pl-4 list-disc space-y-1.5 prose-copy-xs text-[var(--text-secondary)] m-0">
                {guide.features.map((feat, i) => (
                  <li key={i}>
                    <RichText text={feat} />
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2">
              <div className="text-[11px] font-display font-bold uppercase tracking-wider text-[var(--pass)]">
                {t.howToStudyLabel}
              </div>
              <ul className="pl-4 list-disc space-y-1.5 prose-copy-xs text-[var(--text-secondary)] m-0">
                {guide.howToStudy.map((tip, i) => (
                  <li key={i}>
                    <RichText text={tip} />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

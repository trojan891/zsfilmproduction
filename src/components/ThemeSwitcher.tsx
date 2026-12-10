import { Contrast, Moon, Sun } from 'lucide-react';
import { useTheme, type ThemeMode } from '../context/ThemeContext';

const MODES: Array<{
  id: ThemeMode;
  shortLabel: string;
  fullLabel: string;
  swatch: string;
  icon: typeof Contrast;
}> = [
  {
    id: 'mono',
    shortLabel: 'MONO',
    fullLabel: 'Monochrome',
    swatch: 'linear-gradient(135deg, #080808 50%, #E5E4DF 50%)',
    icon: Contrast,
  },
  {
    id: 'light-color',
    shortLabel: 'LIGHT',
    fullLabel: 'Light Color',
    swatch: 'linear-gradient(135deg, #C81E4B 0%, #EA580C 50%, #1D4ED8 100%)',
    icon: Sun,
  },
  {
    id: 'dark-color',
    shortLabel: 'DARK',
    fullLabel: 'Dark Color',
    swatch: 'linear-gradient(135deg, #F43F5E 0%, #F59E0B 50%, #6366F1 100%)',
    icon: Moon,
  },
];

interface ThemeSwitcherProps {
  variant?: 'bar' | 'drawer' | 'surface';
}

export function ThemeSwitcher({ variant = 'bar' }: ThemeSwitcherProps) {
  const { theme, setTheme } = useTheme();

  if (variant === 'drawer') {
    return (
      <div role="radiogroup" aria-label="Appearance mode" className="grid grid-cols-3 gap-2">
        {MODES.map((mode) => {
          const active = theme === mode.id;
          const Icon = mode.icon;
          return (
            <button
              key={mode.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setTheme(mode.id)}
              className={`min-h-[48px] px-3 py-2.5 border flex flex-col items-center justify-center gap-1.5 transition-colors ${
                active
                  ? 'bg-white text-[#080808] border-white font-bold'
                  : 'bg-white/5 text-white/80 border-white/20 hover:border-white/50'
              }`}
            >
              <span className="inline-flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="w-2.5 h-2.5 rounded-full shrink-0 border border-black/15"
                  style={{ background: mode.swatch }}
                />
                <Icon className="w-3.5 h-3.5" strokeWidth={1.7} />
              </span>
              <span className="text-[10px] uppercase tracking-[0.14em] whitespace-nowrap">
                {mode.fullLabel}
              </span>
            </button>
          );
        })}
      </div>
    );
  }

  if (variant === 'surface') {
    return (
      <div
        role="radiogroup"
        aria-label="Appearance mode"
        className="inline-flex items-center border border-[var(--border-subtle)] bg-[var(--bg-surface-soft)] p-0.5"
      >
        {MODES.map((mode) => {
          const active = theme === mode.id;
          return (
            <button
              key={mode.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setTheme(mode.id)}
              className={`min-h-[36px] px-3 py-1.5 inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] transition-colors whitespace-nowrap ${
                active
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-text-on-primary)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <span
                aria-hidden="true"
                className="w-2 h-2 rounded-full shrink-0 border border-black/20"
                style={{ background: mode.swatch }}
              />
              <span>{mode.shortLabel}</span>
            </button>
          );
        })}
      </div>
    );
  }

  // Default: sleek announcement bar variant (dark band surface)
  return (
    <div
      role="radiogroup"
      aria-label="Appearance mode"
      className="inline-flex items-center border border-white/20 bg-white/[0.04]"
    >
      {MODES.map((mode) => {
        const active = theme === mode.id;
        return (
          <button
            key={mode.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => setTheme(mode.id)}
            title={`Switch to ${mode.fullLabel} mode`}
            className={`px-2.5 py-1 inline-flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.16em] transition-colors whitespace-nowrap ${
              active
                ? 'bg-white text-[#080808]'
                : 'text-white/75 hover:text-white hover:bg-white/10'
            }`}
          >
            <span
              aria-hidden="true"
              className="w-2 h-2 rounded-full shrink-0"
              style={{ background: mode.swatch }}
            />
            <span>{mode.shortLabel}</span>
          </button>
        );
      })}
    </div>
  );
}

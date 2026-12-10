import type { PopupStatus, PromotionalPopup } from '../types';

/**
 * Parse a YYYY-MM-DD + HH:mm pair strictly in Asia/Kolkata (IST, UTC+05:30).
 */
export function parseIstDateTime(dateStr?: string, timeStr?: string): number | null {
  const d = (dateStr ?? '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return null;
  const t = (timeStr ?? '').trim();
  const safeTime = /^\d{2}:\d{2}$/.test(t) ? t : '00:00';
  const iso = `${d}T${safeTime}:00+05:30`;
  const ms = Date.parse(iso);
  return Number.isNaN(ms) ? null : ms;
}

/**
 * Validate popup schedule fields before saving.
 */
export function validatePopupSchedule(popup: Pick<PromotionalPopup, 'startDate' | 'startTime' | 'endDate' | 'endTime'>): string | null {
  const startMs = parseIstDateTime(popup.startDate, popup.startTime || '00:00');
  const endMs = parseIstDateTime(popup.endDate, popup.endTime || '23:59');
  if (popup.startDate && startMs === null) {
    return 'Start date/time must be a valid date in IST (Asia/Kolkata).';
  }
  if (popup.endDate && endMs === null) {
    return 'End date/time must be a valid date in IST (Asia/Kolkata).';
  }
  if (startMs !== null && endMs !== null && endMs <= startMs) {
    return 'End date & time must be after the start date & time.';
  }
  return null;
}

/**
 * Computes the true real-time status of a promotional popup in Asia/Kolkata (IST) timezone.
 * Automatically transitions Scheduled -> Active -> Expired without manual intervention.
 */
export function computeEffectivePopupStatus(
  popup: PromotionalPopup,
  nowMs: number = Date.now()
): PopupStatus {
  if (popup.status === 'Draft') return 'Draft';
  if (!popup.enabled || popup.status === 'Disabled') return 'Disabled';

  const startMs = parseIstDateTime(popup.startDate, popup.startTime || '00:00');
  const endMs = parseIstDateTime(popup.endDate, popup.endTime || '23:59');

  if (endMs !== null && nowMs > endMs) {
    return 'Expired';
  }
  if (startMs !== null && nowMs < startMs) {
    return 'Scheduled';
  }
  return 'Active';
}

export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalMs: number;
}

/**
 * Computes real countdown parts strictly from an explicit IST endDate/endTime.
 * Returns null if no genuine future expiration exists (never fabricates fake urgency).
 */
export function getRealCountdown(
  popup: Pick<PromotionalPopup, 'showCountdown' | 'endDate' | 'endTime'>,
  nowMs: number = Date.now()
): CountdownParts | null {
  if (!popup.showCountdown || !popup.endDate) return null;
  const endMs = parseIstDateTime(popup.endDate, popup.endTime || '23:59');
  if (endMs === null) return null;
  const diff = endMs - nowMs;
  if (diff <= 0) return null;

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds, totalMs: diff };
}

export function formatIstNowLabel(): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date());
  } catch {
    return new Date().toLocaleString();
  }
}

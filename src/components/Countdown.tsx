import { useEffect, useState } from 'react';

interface CountdownProps {
  /** ISO 8601 deadline timestamp (e.g. "2027-02-11T23:59:59-12:00" for AoE). */
  deadlineIso: string;
  /** Human-readable deadline label (e.g. "11 Feb 2027 · AoE"). */
  deadlineLabel: string;
  /** Compact pill for homepage hero, or large banner for the CFP page. */
  variant?: 'compact' | 'hero';
  /** Optional CTA link shown alongside the hero countdown. */
  ctaLabel?: string;
  ctaUrl?: string;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  expired: boolean;
}

function getTimeLeft(targetMs: number): TimeLeft {
  const diff = targetMs - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
  }
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds, expired: false };
}

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

export default function Countdown({
  deadlineIso,
  deadlineLabel,
  variant = 'compact',
  ctaLabel,
  ctaUrl,
}: CountdownProps) {
  const targetMs = Date.parse(deadlineIso);
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);

  useEffect(() => {
    if (Number.isNaN(targetMs)) return;
    setTimeLeft(getTimeLeft(targetMs));
    const intervalMs = variant === 'hero' ? 1000 : 30000;
    const timer = window.setInterval(() => {
      setTimeLeft(getTimeLeft(targetMs));
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [targetMs, variant]);

  if (variant === 'compact') {
    return (
      <a href="/cfp" className="countdown-pill" aria-label={`Submission deadline: ${deadlineLabel}`}>
        <span className="countdown-dot" aria-hidden="true" />
        {timeLeft === null ? (
          <span>Due {deadlineLabel}</span>
        ) : timeLeft.expired ? (
          <span>Submissions closed</span>
        ) : (
          <span>
            <strong>
              {timeLeft.days}d {timeLeft.hours}h
            </strong>{' '}
            left · Due {deadlineLabel}
          </span>
        )}
      </a>
    );
  }

  return (
    <div className="countdown-banner" role="region" aria-label="Submission countdown">
      <div className="countdown-banner-info">
        <div className="countdown-kicker">
          <span className="countdown-dot" aria-hidden="true" />
          Submission deadline · {deadlineLabel}
        </div>
        {timeLeft === null ? (
          <div className="countdown-units" aria-hidden="true">
            <div className="countdown-unit">
              <b>--</b>
              <span>Days</span>
            </div>
            <div className="countdown-unit">
              <b>--</b>
              <span>Hours</span>
            </div>
            <div className="countdown-unit">
              <b>--</b>
              <span>Min</span>
            </div>
            <div className="countdown-unit">
              <b>--</b>
              <span>Sec</span>
            </div>
          </div>
        ) : timeLeft.expired ? (
          <p className="countdown-closed">The submission deadline has passed.</p>
        ) : (
          <div className="countdown-units">
            <div className="countdown-unit">
              <b>{timeLeft.days}</b>
              <span>Days</span>
            </div>
            <div className="countdown-unit">
              <b>{pad(timeLeft.hours)}</b>
              <span>Hours</span>
            </div>
            <div className="countdown-unit">
              <b>{pad(timeLeft.minutes)}</b>
              <span>Min</span>
            </div>
            <div className="countdown-unit">
              <b>{pad(timeLeft.seconds)}</b>
              <span>Sec</span>
            </div>
          </div>
        )}
      </div>

      {ctaUrl && ctaLabel ? (
        <div className="countdown-banner-cta">
          <a
            className="btn primary"
            href={ctaUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            {ctaLabel} ↗
          </a>
          <a className="countdown-sublink" href="#faqs">
            Read FAQs ↓
          </a>
        </div>
      ) : null}
    </div>
  );
}

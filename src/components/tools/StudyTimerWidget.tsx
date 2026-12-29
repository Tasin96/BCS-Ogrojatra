import { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, Timer } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { useAuth } from '../../auth/AuthContext';
import { formatNumber, toBanglaDigits } from '../../lib/format';
import { cn } from '../../lib/cn';
import { GlassCard } from '../ui/GlassCard';
import { GlassButton } from '../ui/GlassButton';
import { Badge } from '../ui/Badge';
import { ProgressBar } from '../ui/ProgressBar';
import { useToast } from '../ui/Toast';

const DAILY_TARGET = 4;

function getSessionCountKey(userId: string | undefined): string {
  return `bcs_ogrojatra_pomodoro_count_${userId ?? 'guest'}`;
}

function getDailyLogKey(userId: string | undefined): string {
  return `bcs_ogrojatra_pomodoro_daily_${userId ?? 'guest'}_v1`;
}

function todayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function readSessions(key: string): number {
  try {
    return Number(localStorage.getItem(key) ?? 0) || 0;
  } catch {
    return 0;
  }
}

function readTodaySessions(key: string): number {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return 0;
    const parsed = JSON.parse(raw) as { date?: string; count?: number };
    return parsed.date === todayKey() ? Number(parsed.count ?? 0) || 0 : 0;
  } catch {
    return 0;
  }
}

export function StudyTimerWidget() {
  const { lang } = useLanguage();
  const { user } = useAuth();
  const { showToast } = useToast();

  const sessionCountKey = getSessionCountKey(user?.id);
  const dailyLogKey = getDailyLogKey(user?.id);

  const [presetMinutes, setPresetMinutes] = useState<25 | 50 | 5>(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [sessions, setSessions] = useState<number>(() => readSessions(sessionCountKey));
  const [todaySessions, setTodaySessions] = useState<number>(() => readTodaySessions(dailyLogKey));

  useEffect(() => {
    setSessions(readSessions(sessionCountKey));
    setTodaySessions(readTodaySessions(dailyLogKey));
  }, [sessionCountKey, dailyLogKey]);

  const totalSeconds = presetMinutes * 60;
  const progress = totalSeconds > 0 ? (totalSeconds - secondsLeft) / totalSeconds : 0;
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  useEffect(() => {
    if (!running) return;
    if (secondsLeft <= 0) {
      setRunning(false);
      if (presetMinutes >= 25) {
        setSessions((prev) => {
          const next = prev + 1;
          try {
            localStorage.setItem(sessionCountKey, String(next));
          } catch {
            // ignore
          }
          return next;
        });
        setTodaySessions((prev) => {
          const next = prev + 1;
          try {
            localStorage.setItem(dailyLogKey, JSON.stringify({ date: todayKey(), count: next }));
          } catch {
            // ignore
          }
          return next;
        });
      }
      showToast(
        lang === 'bn'
          ? 'ফোকাস সেশন সম্পন্ন হয়েছে! একটু বিরতি নিন।'
          : 'Focus session complete! Take a short break.',
        'success',
      );
      return;
    }
    const id = window.setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(id);
  }, [running, secondsLeft, presetMinutes, lang, showToast, sessionCountKey, dailyLogKey]);

  function applyPreset(mins: 25 | 50 | 5) {
    setRunning(false);
    setPresetMinutes(mins);
    setSecondsLeft(mins * 60);
  }

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const asciiClock = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  const clockLabel = lang === 'bn' ? toBanglaDigits(asciiClock) : asciiClock;

  return (
    <GlassCard variant="reading" padding="lg" className="flex flex-col items-center gap-5 text-center">
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-heading">
          <Timer className="h-5 w-5 text-[#A65F70]" aria-hidden="true" />
          <h2 className="text-lg font-bold">
            {lang === 'bn' ? 'ডিপ স্টাডি ফোকাস টাইমার' : 'Deep Study Focus Timer'}
          </h2>
        </div>
        <Badge variant="accent">
          {lang === 'bn' ? 'মোট:' : 'Total:'} {formatNumber(sessions, lang)}
        </Badge>
      </div>

      {/* Daily 4-session focus target */}
      <div className="w-full max-w-sm space-y-1.5 text-left">
        <div className="flex items-center justify-between text-xs font-medium text-ink-muted">
          <span>
            {lang === 'bn' ? 'আজকের ফোকাস লক্ষ্য' : 'Today’s Focus Goal'}
          </span>
          <span className="font-bold text-heading tabular-nums">
            {formatNumber(todaySessions, lang)} / {formatNumber(DAILY_TARGET, lang)}
          </span>
        </div>
        <ProgressBar
          value={Math.min(100, (todaySessions / DAILY_TARGET) * 100)}
          label={lang === 'bn' ? 'আজকের ফোকাস লক্ষ্য' : 'Today’s Focus Goal'}
          size="sm"
        />
      </div>

      {/* Preset buttons */}
      <div className="flex flex-wrap justify-center gap-2">
        {([
          { mins: 25, bn: '২৫ মি. পোমোডোরো', en: '25m Pomodoro' },
          { mins: 50, bn: '৫০ মি. ডিপ স্টাডি', en: '50m Deep Study' },
          { mins: 5, bn: '৫ মি. বিরতি', en: '5m Break' },
        ] as const).map((p) => (
          <button
            key={p.mins}
            type="button"
            onClick={() => applyPreset(p.mins)}
            className={cn(
              'cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all',
              presetMinutes === p.mins ? 'glass-chip-accent' : 'glass-compact text-ink-muted hover:text-ink',
            )}
          >
            {lang === 'bn' ? p.bn : p.en}
          </button>
        ))}
      </div>

      {/* Calm circular SVG progress ring */}
      <div className="relative flex h-40 w-40 items-center justify-center">
        <svg className="h-full w-full -rotate-90" viewBox="0 0 140 140" aria-hidden="true">
          <circle
            cx="70"
            cy="70"
            r={radius}
            fill="none"
            stroke="var(--glass-progress-track)"
            strokeWidth="10"
          />
          <circle
            cx="70"
            cy="70"
            r={radius}
            fill="none"
            stroke="#A65F70"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-700 ease-linear"
          />
        </svg>
        <span className="absolute text-3xl font-bold text-heading tabular-nums">
          {clockLabel}
        </span>
      </div>

      <div className="flex items-center gap-3">
        <GlassButton
          variant="primary"
          size="md"
          onClick={() => setRunning((r) => !r)}
          leftIcon={running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        >
          {running
            ? lang === 'bn' ? 'বিরতি' : 'Pause'
            : lang === 'bn' ? 'শুরু করুন' : 'Start'}
        </GlassButton>
        <GlassButton
          variant="secondary"
          size="md"
          onClick={() => {
            setRunning(false);
            setSecondsLeft(presetMinutes * 60);
          }}
          leftIcon={<RotateCcw className="h-4 w-4" />}
        >
          {lang === 'bn' ? 'রিসেট' : 'Reset'}
        </GlassButton>
      </div>
    </GlassCard>
  );
}

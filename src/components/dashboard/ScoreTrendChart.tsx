import { useMemo } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { TrendingUp } from 'lucide-react';
import type { TestAttempt } from '../../types/domain';
import { useLanguage } from '../../i18n/LanguageContext';
import { useTheme } from '../../theme/ThemeContext';
import { formatNumber, formatPercent } from '../../lib/format';
import { GlassCard } from '../ui/GlassCard';
import { SampleDataBadge } from '../ui/Badge';
import { EmptyState } from '../ui/EmptyState';

interface ScoreTrendChartProps {
  attempts: TestAttempt[];
}

export function ScoreTrendChart({ attempts }: ScoreTrendChartProps) {
  const { lang, t } = useLanguage();
  const { theme } = useTheme();

  const chartData = useMemo(
    () =>
      attempts.map((attempt, index) => {
        const rawPct =
          attempt.maxScore > 0 ? Math.round((attempt.score / attempt.maxScore) * 100) : 0;
        const pct = Math.max(0, Math.min(100, rawPct));
        const formattedScore = formatNumber(attempt.score, lang).replace(/-/g, '−');
        return {
          name: lang === 'bn' ? `#${formatNumber(index + 1, lang)}` : `#${index + 1}`,
          title: lang === 'bn' ? attempt.titleBn : attempt.titleEn,
          pct,
          scoreLabel: `${formattedScore}/${formatNumber(attempt.maxScore, lang)}`,
        };
      }),
    [attempts, lang],
  );

  const hasSample = attempts.some((a) => a.isSample);
  const strokeColor = theme === 'dark' ? '#DDAEAD' : '#713B4B';
  const fillColor = '#A65F70';
  const gridColor = theme === 'dark' ? 'rgba(255,255,255,0.12)' : 'rgba(113,59,75,0.14)';
  const tickColor = theme === 'dark' ? '#D2BEC0' : '#5A4148';

  return (
    <GlassCard className="flex h-full flex-col">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-heading">{t('dash.scoreTrendTitle')}</h2>
          <p className="text-xs text-ink-muted sm:text-sm">{t('dash.scoreTrendSubtitle')}</p>
        </div>
        {hasSample ? <SampleDataBadge label={t('app.sampleData')} /> : null}
      </div>

      {chartData.length === 0 ? (
        <EmptyState
          icon={<TrendingUp className="h-6 w-6" aria-hidden="true" />}
          title={t('dash.scoreTrendEmpty')}
          description={t('dash.scoreTrendEmptyHint')}
        />
      ) : (
        <div className="min-h-64 w-full min-w-0 flex-1">
          <ResponsiveContainer width="100%" height="100%" minHeight={260}>
            <AreaChart data={chartData} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id="scoreAreaFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={fillColor} stopOpacity={theme === 'dark' ? 0.42 : 0.34} />
                  <stop offset="95%" stopColor={fillColor} stopOpacity={0.04} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
              <XAxis
                dataKey="name"
                stroke={tickColor}
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                domain={[0, 100]}
                ticks={[0, 25, 50, 75, 100]}
                allowDataOverflow={true}
                stroke={tickColor}
                fontSize={12}
                tickLine={false}
                axisLine={false}
                tickFormatter={(val: number) => `${formatNumber(val, lang)}%`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: theme === 'dark' ? 'rgba(39, 24, 29, 0.96)' : 'rgba(255, 255, 255, 0.96)',
                  borderColor: theme === 'dark' ? 'rgba(255,255,255,0.22)' : '#DDAEAD',
                  borderRadius: '14px',
                  color: theme === 'dark' ? '#F7EEE5' : '#2B1D21',
                  fontSize: '12px',
                  boxShadow: '0 8px 24px -10px rgba(113, 59, 75, 0.30)',
                }}
                formatter={(_value, _name, item) => {
                  const payload = item?.payload as { pct: number; scoreLabel: string } | undefined;
                  if (!payload) return ['', ''];
                  return [`${formatPercent(payload.pct, lang)} (${payload.scoreLabel})`, ''];
                }}
                labelFormatter={(_label, payload) => {
                  const first = payload?.[0]?.payload as { title?: string } | undefined;
                  return first?.title ?? '';
                }}
              />
              <Area
                type="monotone"
                dataKey="pct"
                stroke={strokeColor}
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#scoreAreaFill)"
                isAnimationActive={false}
                activeDot={{ r: 5, fill: strokeColor, stroke: '#FFFFFF', strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </GlassCard>
  );
}

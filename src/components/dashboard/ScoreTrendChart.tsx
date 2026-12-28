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
import { Card } from '../ui/Card';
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
        const pct =
          attempt.maxScore > 0 ? Math.round((attempt.score / attempt.maxScore) * 100) : 0;
        return {
          name: lang === 'bn' ? `#${formatNumber(index + 1, lang)}` : `#${index + 1}`,
          title: lang === 'bn' ? attempt.titleBn : attempt.titleEn,
          pct,
          scoreLabel: `${formatNumber(attempt.score, lang)}/${formatNumber(attempt.maxScore, lang)}`,
        };
      }),
    [attempts, lang],
  );

  const hasSample = attempts.some((a) => a.isSample);
  const strokeColor = theme === 'dark' ? '#DDAEAD' : '#713B4B';
  const fillColor = theme === 'dark' ? '#C87E90' : '#A65F70';
  const gridColor = theme === 'dark' ? '#3D2830' : '#E8D5CE';
  const tickColor = theme === 'dark' ? '#CBB6B8' : '#614A51';

  return (
    <Card className="flex h-full flex-col">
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
        <div className="h-64 w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id="scoreAreaFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={fillColor} stopOpacity={0.35} />
                  <stop offset="95%" stopColor={fillColor} stopOpacity={0.03} />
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
                stroke={tickColor}
                fontSize={12}
                tickLine={false}
                axisLine={false}
                tickFormatter={(val: number) => `${formatNumber(val, lang)}%`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: theme === 'dark' ? '#26191D' : '#FFFFFF',
                  borderColor: theme === 'dark' ? '#5E3A45' : '#DDAEAD',
                  borderRadius: '12px',
                  color: theme === 'dark' ? '#F7EEE5' : '#2B1D21',
                  fontSize: '12px',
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
                activeDot={{ r: 5, fill: strokeColor, stroke: '#FFFFFF', strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
}

import React, { useState } from 'react';
import { useCloudPanel } from '../context/CloudPanelContext';
import { Icon } from '../components/Icon';

type DateRangeKey = '7d' | '24h' | '30d';

const analyticsPresets: Record<
  DateRangeKey,
  {
    visitsSummary: string;
    loadSummary: string;
    cpuAvg: number;
    ramPeak: number;
    bandwidthPct: number;
    bandwidthText: string;
    bars: { label: string; pct: number; visits: string; peak?: boolean }[];
  }
> = {
  '7d': {
    visitsSummary: '48,920 total visits (+12.4%)',
    loadSummary: 'Average load 24% • 640 GB transferred',
    cpuAvg: 24,
    ramPeak: 61,
    bandwidthPct: 32,
    bandwidthText: '32% (640 GB / 2 TB)',
    bars: [
      { label: 'Mon', pct: 45, visits: '4,820' },
      { label: 'Tue', pct: 62, visits: '6,410' },
      { label: 'Wed', pct: 54, visits: '5,680' },
      { label: 'Thu', pct: 78, visits: '7,950' },
      { label: 'Fri', pct: 70, visits: '7,190' },
      { label: 'Sat', pct: 88, visits: '8,240' },
      { label: 'Sun', pct: 95, visits: '8,630', peak: true },
    ],
  },
  '24h': {
    visitsSummary: '8,630 total visits (+8.1%)',
    loadSummary: 'Average load 19% • 94 GB transferred',
    cpuAvg: 19,
    ramPeak: 54,
    bandwidthPct: 18,
    bandwidthText: '18% (94 GB / 2 TB)',
    bars: [
      { label: '00h', pct: 32, visits: '610' },
      { label: '04h', pct: 25, visits: '440' },
      { label: '08h', pct: 58, visits: '1,180' },
      { label: '12h', pct: 84, visits: '1,790' },
      { label: '16h', pct: 92, visits: '1,960', peak: true },
      { label: '20h', pct: 76, visits: '1,620' },
      { label: '23h', pct: 50, visits: '1,030' },
    ],
  },
  '30d': {
    visitsSummary: '196,450 total visits (+18.9%)',
    loadSummary: 'Average load 27% • 1.42 TB transferred',
    cpuAvg: 27,
    ramPeak: 68,
    bandwidthPct: 71,
    bandwidthText: '71% (1.42 TB / 2 TB)',
    bars: [
      { label: 'W1', pct: 52, visits: '38,400' },
      { label: 'W2', pct: 65, visits: '44,900' },
      { label: 'W3', pct: 74, visits: '52,150' },
      { label: 'W4', pct: 91, visits: '61,000', peak: true },
    ],
  },
};

export const AnalyticsPage: React.FC = () => {
  const { setActivePage, t } = useCloudPanel();
  const [range, setRange] = useState<DateRangeKey>('7d');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const preset = analyticsPresets[range];

  return (
    <div className="flex flex-col gap-6">
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-1.5 text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
      >
        <button
          type="button"
          onClick={() => setActivePage('dashboard')}
          className="hover:text-light-primary dark:hover:text-dark-primary"
        >
          Tools &amp; Security
        </button>
        <Icon name="chevron_right" className="text-[16px]" />
        <span className="text-light-on-surface dark:text-dark-on-surface font-medium">
          Analytics
        </span>
      </nav>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            {t('analytics.title')}
          </h1>
          <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {t('analytics.subtitle')}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select
            aria-label="Date range"
            value={range}
            onChange={(e) => {
              setRange(e.target.value as DateRangeKey);
              setHoveredIdx(null);
            }}
            className="px-3 py-1.5 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-md"
          >
            <option value="7d">Last 7 days</option>
            <option value="24h">Last 24 hours</option>
            <option value="30d">Last 30 days</option>
          </select>
        </div>
      </div>

      {/* Simple Readable Charts */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded p-5 flex flex-col gap-4">
          <header className="flex items-center justify-between">
            <div>
              <h2 className="font-headline text-title-lg">Website Visitors</h2>
              <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                {hoveredIdx !== null && preset.bars[hoveredIdx]
                  ? `${preset.bars[hoveredIdx].label}: ${preset.bars[hoveredIdx].visits} visits`
                  : preset.visitsSummary}
              </p>
            </div>
            <span className="text-label-sm text-success">Live</span>
          </header>
          <div className="h-40 flex items-end gap-2 pt-4">
            {preset.bars.map((bar, idx) => (
              <div
                key={bar.label}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                style={{ height: `${bar.pct}%` }}
                className={`flex-1 rounded-sm transition-colors cursor-pointer ${
                  bar.peak || hoveredIdx === idx
                    ? 'bg-light-primary-container'
                    : 'bg-light-primary-container/25 hover:bg-light-primary-container/50'
                }`}
                title={`${bar.label}: ${bar.visits} visits`}
              />
            ))}
          </div>
          <div className="flex justify-between text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant font-mono">
            {preset.bars.map((bar) => (
              <span key={bar.label} className="flex-1 text-center">
                {bar.label}
              </span>
            ))}
          </div>
        </article>

        <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded p-5 flex flex-col gap-4">
          <header className="flex items-center justify-between">
            <div>
              <h2 className="font-headline text-title-lg">CPU, RAM &amp; Bandwidth</h2>
              <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                {preset.loadSummary}
              </p>
            </div>
          </header>
          <div className="flex flex-col gap-3">
            <div>
              <div className="flex justify-between text-body-sm mb-1">
                <span>CPU Average ({range})</span>
                <span className="tabular-nums">{preset.cpuAvg}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-light-surface-container dark:bg-dark-surface-container overflow-hidden">
                <div
                  className="h-full rounded-full bg-light-primary-container"
                  style={{ width: `${preset.cpuAvg}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-body-sm mb-1">
                <span>RAM Peak</span>
                <span className="tabular-nums">{preset.ramPeak}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-light-surface-container dark:bg-dark-surface-container overflow-hidden">
                <div
                  className="h-full rounded-full bg-light-primary-container"
                  style={{ width: `${preset.ramPeak}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-body-sm mb-1">
                <span>Bandwidth Quota</span>
                <span className="tabular-nums">{preset.bandwidthText}</span>
              </div>
              <div className="w-full h-2 rounded-full bg-light-surface-container dark:bg-dark-surface-container overflow-hidden">
                <div
                  className="h-full rounded-full bg-success"
                  style={{ width: `${preset.bandwidthPct}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-body-sm mb-1">
                <span>Disk Usage</span>
                <span className="tabular-nums text-warning">78% (78.2 / 100 GB)</span>
              </div>
              <div className="w-full h-2 rounded-full bg-light-surface-container dark:bg-dark-surface-container overflow-hidden">
                <div className="h-full rounded-full bg-warning w-[78%]" />
              </div>
            </div>
          </div>
        </article>
      </section>

      {/* Error & Access Logs */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded p-5 flex flex-col gap-3">
          <h2 className="font-headline text-title-lg">Error Logs</h2>
          <div className="p-3 rounded bg-light-surface-container-low dark:bg-dark-surface-container font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant overflow-x-auto space-y-1">
            <p>[2026-11-30 05:12:04] [warn] staging.kopinusantara.id: SSL expires in 7d</p>
            <p>[2026-11-30 04:41:19] [notice] php-fpm8.3: worker pool reloaded cleanly</p>
            <p>[2026-11-30 02:15:08] [notice] nginx: TLS session ticket keys rotated</p>
          </div>
        </article>
        <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded p-5 flex flex-col gap-3">
          <h2 className="font-headline text-title-lg">Access Logs</h2>
          <div className="p-3 rounded bg-light-surface-container-low dark:bg-dark-surface-container font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant overflow-x-auto space-y-1">
            <p>182.253.140.12 - GET /wp-json/v2/posts 200 (42ms)</p>
            <p>103.18.44.91 - POST /api/v1/checkout 201 (68ms)</p>
            <p>114.124.130.7 - GET /products/arabica-gayo 200 (31ms)</p>
          </div>
        </article>
      </section>
    </div>
  );
};

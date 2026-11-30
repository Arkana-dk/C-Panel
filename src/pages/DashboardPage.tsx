import React from 'react';
import { useCloudPanel } from '../context/CloudPanelContext';
import { Icon } from '../components/Icon';

export const DashboardPage: React.FC = () => {
  const { state, setActivePage, navigateWithAction, renewStagingSsl, showToast, t } =
    useCloudPanel();

  const stagingSite = state.websites.find((w) => w.domain === 'staging.kopinusantara.id');
  const sslExpiring = stagingSite ? !stagingSite.sslValid : false;
  const activeAlertsCount = sslExpiring ? 3 : 2;

  const totalDomainsCount =
    state.domains.length + state.subdomains.length + state.aliases.length;

  const firstName = state.profile.name.split(' ')[0] || 'Raka';

  return (
    <div className="flex flex-col gap-6">
      {/* Welcome & Hosting Status Banner */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            {t('dash.welcome')}, {firstName}
          </h1>
          <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {t('dash.subtitle')}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span
            role="status"
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-success-container text-on-success-container text-label-md whitespace-nowrap"
          >
            <span className="w-2 h-2 rounded-full bg-success" aria-hidden="true" />
            <span>{t('dash.status')}</span>
          </span>
          <div className="px-3 py-1 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-label-md text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
            <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Plan:{' '}
            </span>
            <span className="font-semibold">{state.profile.plan}</span>
          </div>
        </div>
      </section>

      {/* Summary Metric Cards (4 columns) */}
      <section aria-label="Account totals" className="grid grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
        <button
          type="button"
          onClick={() => setActivePage('websites')}
          className="h-full text-left bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant hover:border-accent dark:hover:border-dark-primary rounded p-4 flex items-center justify-between gap-3 transition-colors"
        >
          <div>
            <p className="text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {t('stat.websites')}
            </p>
            <p className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums mt-1">
              {state.websites.length}
            </p>
          </div>
          <div className="w-10 h-10 rounded bg-light-primary-container/10 dark:bg-dark-primary-container/20 text-light-primary dark:text-dark-primary flex items-center justify-center shrink-0">
            <Icon name="language" className="text-[20px]" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActivePage('domains')}
          className="h-full text-left bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant hover:border-accent dark:hover:border-dark-primary rounded p-4 flex items-center justify-between gap-3 transition-colors"
        >
          <div>
            <p className="text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {t('stat.domains')}
            </p>
            <p className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums mt-1">
              {totalDomainsCount}
            </p>
          </div>
          <div className="w-10 h-10 rounded bg-light-primary-container/10 dark:bg-dark-primary-container/20 text-light-primary dark:text-dark-primary flex items-center justify-center shrink-0">
            <Icon name="public" className="text-[20px]" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActivePage('databases')}
          className="h-full text-left bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant hover:border-accent dark:hover:border-dark-primary rounded p-4 flex items-center justify-between gap-3 transition-colors"
        >
          <div>
            <p className="text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {t('stat.databases')}
            </p>
            <p className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums mt-1">
              {state.databases.length}
            </p>
          </div>
          <div className="w-10 h-10 rounded bg-light-primary-container/10 dark:bg-dark-primary-container/20 text-light-primary dark:text-dark-primary flex items-center justify-center shrink-0">
            <Icon name="database" className="text-[20px]" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActivePage('email')}
          className="h-full text-left bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant hover:border-accent dark:hover:border-dark-primary rounded p-4 flex items-center justify-between gap-3 transition-colors"
        >
          <div>
            <p className="text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {t('stat.emails')}
            </p>
            <p className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums mt-1">
              {state.emails.length}
            </p>
          </div>
          <div className="w-10 h-10 rounded bg-light-primary-container/10 dark:bg-dark-primary-container/20 text-light-primary dark:text-dark-primary flex items-center justify-center shrink-0">
            <Icon name="mail" className="text-[20px]" />
          </div>
        </button>
      </section>

      {/* Resource Usage + Quick Actions Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Resource Usage */}
        <article className="lg:col-span-5 h-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded p-5 flex flex-col justify-between gap-4">
          <header className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
                {t('res.title')}
              </h2>
              <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-balance">
                Live server telemetry (4 vCPU • 8 GB RAM)
              </p>
            </div>
            <span className="text-mono-sm font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              {state.profile.nodeIp}
            </span>
          </header>

          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-body-sm">
                <span className="font-medium text-light-on-surface dark:text-dark-on-surface">
                  CPU Usage
                </span>
                <span className="tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  24% (0.96 / 4 vCPU)
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-light-surface-container dark:bg-dark-surface-container overflow-hidden">
                <div className="h-full rounded-full bg-light-primary-container w-[24%]" />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-body-sm">
                <span className="font-medium text-light-on-surface dark:text-dark-on-surface">
                  RAM Usage
                </span>
                <span className="tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  54% (4.3 / 8.0 GB)
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-light-surface-container dark:bg-dark-surface-container overflow-hidden">
                <div className="h-full rounded-full bg-light-primary-container w-[54%]" />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-body-sm">
                <span className="font-medium text-light-on-surface dark:text-dark-on-surface">
                  Disk Storage (NVMe)
                </span>
                <span className="tabular-nums text-warning font-medium">
                  78% (78.2 / 100 GB)
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-light-surface-container dark:bg-dark-surface-container overflow-hidden">
                <div className="h-full rounded-full bg-warning w-[78%]" />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-body-sm">
                <span className="font-medium text-light-on-surface dark:text-dark-on-surface">
                  Bandwidth Usage
                </span>
                <span className="tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  32% (640 GB / 2 TB)
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-light-surface-container dark:bg-dark-surface-container overflow-hidden">
                <div className="h-full rounded-full bg-success w-[32%]" />
              </div>
            </div>
          </div>
        </article>

        {/* Quick Actions Grid */}
        <article className="lg:col-span-7 h-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded p-5 flex flex-col gap-4">
          <header>
            <h2 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
              {t('qa.title')}
            </h2>
            <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {t('qa.subtitle')}
            </p>
          </header>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 flex-1">
            <button
              type="button"
              onClick={() => setActivePage('files')}
              className="text-left bg-light-surface-container-low/50 dark:bg-dark-surface-container/50 border border-light-outline-variant dark:border-dark-outline-variant hover:border-accent dark:hover:border-dark-primary rounded p-3.5 flex items-center gap-3 transition-colors"
            >
              <div className="w-9 h-9 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center text-light-primary dark:text-dark-primary shrink-0">
                <Icon name="folder_open" className="text-[18px]" />
              </div>
              <div>
                <h3 className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface">
                  File Manager
                </h3>
                <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Browse &amp; edit files
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => navigateWithAction('domains', 'add-domain', 'domains')}
              className="text-left bg-light-surface-container-low/50 dark:bg-dark-surface-container/50 border border-light-outline-variant dark:border-dark-outline-variant hover:border-accent dark:hover:border-dark-primary rounded p-3.5 flex items-center gap-3 transition-colors"
            >
              <div className="w-9 h-9 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center text-light-primary dark:text-dark-primary shrink-0">
                <Icon name="public" className="text-[18px]" />
              </div>
              <div>
                <h3 className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface">
                  Add Domain
                </h3>
                <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Connect a domain
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => navigateWithAction('databases', 'create-db')}
              className="text-left bg-light-surface-container-low/50 dark:bg-dark-surface-container/50 border border-light-outline-variant dark:border-dark-outline-variant hover:border-accent dark:hover:border-dark-primary rounded p-3.5 flex items-center gap-3 transition-colors"
            >
              <div className="w-9 h-9 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center text-light-primary dark:text-dark-primary shrink-0">
                <Icon name="database" className="text-[18px]" />
              </div>
              <div>
                <h3 className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface">
                  Create Database
                </h3>
                <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  MySQL / MariaDB
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => navigateWithAction('email', 'create-email')}
              className="text-left bg-light-surface-container-low/50 dark:bg-dark-surface-container/50 border border-light-outline-variant dark:border-dark-outline-variant hover:border-accent dark:hover:border-dark-primary rounded p-3.5 flex items-center gap-3 transition-colors"
            >
              <div className="w-9 h-9 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center text-light-primary dark:text-dark-primary shrink-0">
                <Icon name="mail" className="text-[18px]" />
              </div>
              <div>
                <h3 className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface">
                  Create Email
                </h3>
                <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  New mailbox
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => navigateWithAction('applications', 'install-wp')}
              className="text-left bg-light-surface-container-low/50 dark:bg-dark-surface-container/50 border border-light-outline-variant dark:border-dark-outline-variant hover:border-accent dark:hover:border-dark-primary rounded p-3.5 flex items-center gap-3 transition-colors"
            >
              <div className="w-9 h-9 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center text-light-primary dark:text-dark-primary shrink-0">
                <Icon name="deployed_code" className="text-[18px]" />
              </div>
              <div>
                <h3 className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface">
                  Install WordPress
                </h3>
                <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  1-click installer
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => navigateWithAction('backups', 'create-backup')}
              className="text-left bg-light-surface-container-low/50 dark:bg-dark-surface-container/50 border border-light-outline-variant dark:border-dark-outline-variant hover:border-accent dark:hover:border-dark-primary rounded p-3.5 flex items-center gap-3 transition-colors"
            >
              <div className="w-9 h-9 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center text-light-primary dark:text-dark-primary shrink-0">
                <Icon name="backup" className="text-[18px]" />
              </div>
              <div>
                <h3 className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface">
                  Create Backup
                </h3>
                <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Snapshot now
                </p>
              </div>
            </button>
          </div>
        </article>
      </section>

      {/* Recent Activity & Important Alerts */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Important Notifications / Health Alerts */}
        <article className="lg:col-span-5 bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded p-5 flex flex-col gap-4">
          <header className="flex items-center justify-between">
            <h2 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
              {t('alerts.title')}
            </h2>
            <span className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              {activeAlertsCount} active
            </span>
          </header>

          <div className="flex flex-col gap-3">
            {sslExpiring ? (
              <div className="p-3 rounded bg-warning-container/60 dark:bg-warning/15 border border-warning/20 flex items-start gap-3">
                <Icon name="warning" className="text-[18px] text-warning shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <p className="text-title-md text-on-warning-container dark:text-dark-tertiary">
                    SSL Certificate Expiring Soon
                  </p>
                  <p className="text-body-sm text-on-warning-container/80 dark:text-dark-on-surface-variant">
                    staging.kopinusantara.id expires in 7 days. Auto-renewal is paused.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    renewStagingSsl();
                    showToast('SSL certificate renewed for staging.kopinusantara.id.');
                  }}
                  className="text-label-md text-warning font-semibold hover:underline shrink-0"
                >
                  Renew
                </button>
              </div>
            ) : (
              <div className="p-3 rounded bg-success-container/60 dark:bg-success/15 border border-success/20 flex items-start gap-3">
                <Icon name="check_circle" className="text-[18px] text-success shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-title-md text-on-success-container dark:text-dark-on-surface">
                    All SSL Certificates Valid
                  </p>
                  <p className="text-body-sm text-on-success-container/80 dark:text-dark-on-surface-variant">
                    staging.kopinusantara.id renewed with auto-renewal enabled.
                  </p>
                </div>
              </div>
            )}

            <div className="p-3 rounded bg-warning-container/60 dark:bg-warning/15 border border-warning/20 flex items-start gap-3">
              <Icon name="hard_drive" className="text-[18px] text-warning shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-title-md text-on-warning-container dark:text-dark-tertiary">
                  Disk Storage at 78%
                </p>
                <p className="text-body-sm text-on-warning-container/80 dark:text-dark-on-surface-variant">
                  78.2 GB of 100 GB used. Consider cleaning old backup archives.
                </p>
              </div>
            </div>

            <div className="p-3 rounded bg-success-container/60 dark:bg-success/15 border border-success/20 flex items-start gap-3">
              <Icon name="check_circle" className="text-[18px] text-success shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-title-md text-on-success-container dark:text-dark-on-surface">
                  Nightly Backup Succeeded
                </p>
                <p className="text-body-sm text-on-success-container/80 dark:text-dark-on-surface-variant">
                  Full snapshot (4.2 GB) saved at {state.backupSchedule.lastBackup}.
                </p>
              </div>
            </div>
          </div>
        </article>

        {/* Recent Activity Table */}
        <article className="lg:col-span-7 bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded overflow-hidden flex flex-col">
          <header className="px-5 py-4 border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
            <h2 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
              {t('activity.title')}
            </h2>
            <button
              type="button"
              onClick={() => setActivePage('analytics')}
              className="text-label-md text-light-primary dark:text-dark-primary hover:underline"
            >
              View all logs
            </button>
          </header>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low dark:bg-dark-surface-container border-b border-light-outline-variant dark:border-dark-outline-variant">
                <tr>
                  <th
                    scope="col"
                    className="px-5 py-2.5 text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant font-medium"
                  >
                    Event
                  </th>
                  <th
                    scope="col"
                    className="px-5 py-2.5 text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant font-medium"
                  >
                    Target
                  </th>
                  <th
                    scope="col"
                    className="px-5 py-2.5 text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant font-medium text-right"
                  >
                    Time
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant text-body-md">
                {state.activityLogs.slice(0, 5).map((log) => (
                  <tr
                    key={log.id}
                    className="hover:bg-light-surface-container-low/50 dark:hover:bg-dark-surface-container/50"
                  >
                    <td className="px-5 py-3 text-light-on-surface dark:text-dark-on-surface">
                      {log.event}
                    </td>
                    <td className="px-5 py-3 font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {log.target}
                    </td>
                    <td className="px-5 py-3 text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-right tabular-nums whitespace-nowrap">
                      {log.time}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>
      </section>
    </div>
  );
};

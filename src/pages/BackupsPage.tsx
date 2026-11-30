import React, { useState, useEffect } from 'react';
import { useCloudPanel } from '../context/CloudPanelContext';
import { BackupItem } from '../types';
import { Icon } from '../components/Icon';
import { Modal } from '../components/Modal';

export const BackupsPage: React.FC = () => {
  const {
    state,
    setActivePage,
    pendingAction,
    setPendingAction,
    createBackup,
    restoreBackup,
    updateBackupSchedule,
    showToast,
    t,
  } = useCloudPanel();

  const [createOpen, setCreateOpen] = useState(false);
  const [scope, setScope] = useState('Files + DB');
  const [note, setNote] = useState('');

  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [frequency, setFrequency] = useState(state.backupSchedule.frequency);
  const [retention, setRetention] = useState(state.backupSchedule.retention);

  const [restoreTarget, setRestoreTarget] = useState<BackupItem | null>(null);

  useEffect(() => {
    if (pendingAction === 'create-backup') {
      setCreateOpen(true);
      setPendingAction(null);
    }
  }, [pendingAction, setPendingAction]);

  const handleDownload = (bk: BackupItem) => {
    const manifest = `CloudPanel Backup Snapshot Manifest\nFile: ${bk.filename}\nType: ${bk.type}\nSize: ${bk.size}\nCreated: ${bk.createdAt}\n`;
    const blob = new Blob([manifest], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${bk.filename}.manifest.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Downloading ${bk.filename} manifest...`);
  };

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
          Backups
        </span>
      </nav>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            {t('backups.title')}
          </h1>
          <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {t('backups.subtitle')}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="whitespace-nowrap inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-primary-container hover:bg-light-primary text-light-on-primary text-label-lg shrink-0"
        >
          <Icon name="backup" className="text-[18px]" />
          <span>Create Manual Backup</span>
        </button>
      </div>

      {/* Status & Schedule Summary */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded p-4">
          <p className="text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Backup Status
          </p>
          <p className="font-headline text-title-lg text-success mt-1">
            Healthy &amp; Protected
          </p>
        </article>

        <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded p-4">
          <p className="text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Last Successful Backup
          </p>
          <p className="font-headline text-title-lg mt-1 tabular-nums">
            {state.backupSchedule.lastBackup}
          </p>
        </article>

        <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded p-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Automatic Schedule
            </p>
            <p className="font-headline text-title-lg mt-1">{state.backupSchedule.frequency}</p>
          </div>
          <button
            type="button"
            onClick={() => setScheduleOpen(true)}
            className="whitespace-nowrap px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-md hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
          >
            Edit
          </button>
        </article>
      </section>

      {/* Backup History Table */}
      <section className="w-full overflow-x-auto bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded">
        <header className="px-5 py-3.5 border-b border-light-outline-variant dark:border-dark-outline-variant">
          <h2 className="font-headline text-title-lg">Backup History</h2>
        </header>
        <table className="w-full text-left border-collapse">
          <thead className="bg-light-surface-container-low dark:bg-dark-surface-container border-b border-light-outline-variant dark:border-dark-outline-variant">
            <tr>
              <th className="px-4 py-2.5 text-label-md">Snapshot</th>
              <th className="px-4 py-2.5 text-label-md">Type</th>
              <th className="px-4 py-2.5 text-label-md">Size</th>
              <th className="px-4 py-2.5 text-label-md">Status</th>
              <th className="px-4 py-2.5 text-label-md text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant text-body-md">
            {state.backups.map((bk) => (
              <tr key={bk.id}>
                <td className="px-4 py-3 font-mono text-mono-sm">{bk.filename}</td>
                <td className="px-4 py-3 text-body-sm">{bk.type}</td>
                <td className="px-4 py-3 text-body-sm tabular-nums">{bk.size}</td>
                <td className="px-4 py-3">
                  <span className="px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container text-label-sm">
                    {bk.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleDownload(bk)}
                      className="whitespace-nowrap px-2.5 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-md hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
                    >
                      Download
                    </button>
                    <button
                      type="button"
                      onClick={() => setRestoreTarget(bk)}
                      className="whitespace-nowrap px-2.5 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-md hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
                    >
                      Restore
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Restore Confirmation Modal */}
      <Modal
        open={Boolean(restoreTarget)}
        onClose={() => setRestoreTarget(null)}
        title="Restore Backup?"
        isAlert
      >
        <div className="p-6">
          <p className="text-body-md">
            Restoring <strong className="font-mono">{restoreTarget?.filename}</strong> will
            overwrite current website files and databases with the state from{' '}
            <strong className="font-mono">{restoreTarget?.createdAt}</strong>.
          </p>
        </div>
        <footer className="px-6 py-4 border-t border-light-outline-variant dark:border-dark-outline-variant flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setRestoreTarget(null)}
            className="px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-lg"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              if (restoreTarget) {
                restoreBackup(restoreTarget);
                showToast(`Restored snapshot ${restoreTarget.filename}.`);
              }
              setRestoreTarget(null);
            }}
            className="px-4 py-2 rounded bg-light-primary-container text-light-on-primary text-label-lg"
          >
            Confirm Restore
          </button>
        </footer>
      </Modal>

      {/* Create Manual Backup Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Manual Backup"
      >
        <form
          className="p-6 flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            createBackup(scope, note.trim());
            setNote('');
            setCreateOpen(false);
            showToast('Manual backup snapshot created.');
          }}
        >
          <div className="flex flex-col gap-1.5">
            <label className="text-label-md">Backup Scope</label>
            <select
              value={scope}
              onChange={(e) => setScope(e.target.value)}
              className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md"
            >
              <option value="Files + DB">Full Account (Files + Databases)</option>
              <option value="Files Only">Website Files Only</option>
              <option value="Databases Only">Databases Only</option>
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-label-md">Snapshot Note (Optional)</label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Before WordPress 6.7 update"
              className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md"
            />
          </div>
          <footer className="pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-light-primary-container text-light-on-primary text-label-lg"
            >
              Start Backup
            </button>
          </footer>
        </form>
      </Modal>

      {/* Schedule Modal */}
      <Modal
        open={scheduleOpen}
        onClose={() => setScheduleOpen(false)}
        title="Automatic Backup Schedule"
      >
        <form
          className="p-6 flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            updateBackupSchedule(frequency, retention);
            setScheduleOpen(false);
            showToast('Backup schedule updated.');
          }}
        >
          <div className="flex flex-col gap-1.5">
            <label className="text-label-md">Frequency</label>
            <select
              value={frequency}
              onChange={(e) => setFrequency(e.target.value)}
              className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md"
            >
              <option value="Daily at 03:00 UTC">Daily at 03:00 UTC</option>
              <option value="Weekly (Sundays 03:00 UTC)">Weekly (Sundays 03:00 UTC)</option>
              <option value="Disabled">Disabled</option>
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-label-md">Retention</label>
            <select
              value={retention}
              onChange={(e) => setRetention(e.target.value)}
              className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md"
            >
              <option value="Keep last 7 snapshots">Keep last 7 snapshots</option>
              <option value="Keep last 14 snapshots">Keep last 14 snapshots</option>
              <option value="Keep last 30 snapshots">Keep last 30 snapshots</option>
            </select>
          </div>
          <footer className="pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setScheduleOpen(false)}
              className="px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-light-primary-container text-light-on-primary text-label-lg"
            >
              Save Schedule
            </button>
          </footer>
        </form>
      </Modal>
    </div>
  );
};

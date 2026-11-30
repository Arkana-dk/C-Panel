import React, { useState, useRef, useEffect } from 'react';
import { useCloudPanel } from '../context/CloudPanelContext';
import { Icon } from '../components/Icon';
import { Modal } from '../components/Modal';

interface TerminalLine {
  id: string;
  type: 'cmd' | 'out';
  text: string;
}

export const AdvancedToolsPage: React.FC = () => {
  const {
    state,
    setActivePage,
    addCronJob,
    deleteCronJob,
    updatePhpIni,
    updateErrorPages,
    addMimeType,
    deleteMimeType,
    addFtpAccount,
    deleteFtpAccount,
    showToast,
    t,
  } = useCloudPanel();

  // Web Terminal Modal
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [termInput, setTermInput] = useState('');
  const [termLines, setTermLines] = useState<TerminalLine[]>([
    {
      id: 'init-1',
      type: 'out',
      text: `Connected to ${state.profile.nodeName} (${state.profile.nodeIp}) — Ubuntu 24.04.1 LTS`,
    },
    {
      id: 'init-2',
      type: 'out',
      text: 'Type "help" for available commands or click a quick command below.',
    },
  ]);
  const termEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (terminalOpen) {
      termEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [termLines, terminalOpen]);

  const runTerminalCmd = (raw: string) => {
    const cmd = raw.trim();
    if (!cmd) return;
    if (cmd === 'clear') {
      setTermLines([]);
      setTermInput('');
      return;
    }

    let output = '';
    const lower = cmd.toLowerCase();
    if (lower === 'help') {
      output =
        'Available commands: help, ls, pwd, whoami, php -v, node -v, wp --info, df -h, uptime, clear';
    } else if (lower === 'ls' || lower === 'ls -la') {
      output =
        'drwxr-xr-x  nusantaratech.id\ndrwxr-xr-x  kopinusantara.id\ndrwxr-xr-x  garudapay.co.id\ndrwxr-xr-x  backups';
    } else if (lower === 'pwd') {
      output = '/home/raka';
    } else if (lower === 'whoami') {
      output = 'raka';
    } else if (lower === 'php -v') {
      output = 'PHP 8.3.14 (cli) (built: Nov 18 2026) (NTS)\nZend OPcache v8.3.14';
    } else if (lower === 'node -v') {
      output = 'v20.18.0';
    } else if (lower === 'wp --info') {
      output = 'OS: Linux 6.8.0\nPHP binary: /usr/bin/php8.3\nWP-CLI version: 2.11.0';
    } else if (lower === 'df -h') {
      output =
        'Filesystem      Size  Used Avail Use% Mounted on\n/dev/nvme0n1p1  160G   78G   82G  49% /';
    } else if (lower === 'uptime') {
      output = '06:18:04 up 42 days, 14:22,  1 user,  load average: 0.41, 0.38, 0.35';
    } else {
      output = `bash: ${cmd}: command simulated in sandbox. Try "help", "ls", "php -v", or "df -h".`;
    }

    setTermLines((prev) => [
      ...prev,
      { id: `c-${Date.now()}`, type: 'cmd', text: `raka@${state.profile.nodeName}:~$ ${cmd}` },
      { id: `o-${Date.now() + 1}`, type: 'out', text: output },
    ]);
    setTermInput('');
  };

  // Cron Jobs Modal
  const [cronOpen, setCronOpen] = useState(false);
  const [cronSchedule, setCronSchedule] = useState('0 * * * *');
  const [cronCommand, setCronCommand] = useState('');

  // PHP Config Modal
  const [phpOpen, setPhpOpen] = useState(false);
  const [memoryLimit, setMemoryLimit] = useState(state.phpIni.memoryLimit);
  const [uploadMaxFilesize, setUploadMaxFilesize] = useState(state.phpIni.uploadMaxFilesize);
  const [maxExecutionTime, setMaxExecutionTime] = useState(state.phpIni.maxExecutionTime);

  // Error Pages Modal
  const [errorPagesOpen, setErrorPagesOpen] = useState(false);
  const defaultDomain = state.domains[0]?.name || 'nusantaratech.id';
  const [selectedErrorDomain, setSelectedErrorDomain] = useState(defaultDomain);
  const [code404, setCode404] = useState(
    state.errorPages[defaultDomain]?.code404 || '<h1>404 — Page Not Found</h1>'
  );
  const [code500, setCode500] = useState(
    state.errorPages[defaultDomain]?.code500 || '<h1>500 — Server Error</h1>'
  );

  const handleErrorDomainChange = (domain: string) => {
    setSelectedErrorDomain(domain);
    const existing = state.errorPages[domain];
    setCode404(existing?.code404 || `<h1>404 — Not Found</h1><p>Resource missing on ${domain}.</p>`);
    setCode500(existing?.code500 || `<h1>500 — Server Error</h1><p>Please try again later.</p>`);
  };

  // MIME Types Modal
  const [mimeOpen, setMimeOpen] = useState(false);
  const [mimeExt, setMimeExt] = useState('');
  const [mimeType, setMimeType] = useState('');

  // FTP Modal
  const [ftpOpen, setFtpOpen] = useState(false);
  const [ftpUsername, setFtpUsername] = useState('');
  const [ftpHomeDir, setFtpHomeDir] = useState('/home/raka/nusantaratech.id/public_html');
  const [ftpProtocol, setFtpProtocol] = useState<'SFTP' | 'FTP'>('SFTP');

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
          Advanced Tools
        </span>
      </nav>

      <div>
        <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
          {t('advanced.title')}
        </h1>
        <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {t('advanced.subtitle')}
        </p>
      </div>

      {/* 6 Tools Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded p-5 flex flex-col justify-between gap-4">
          <div>
            <h2 className="font-headline text-title-lg">Web Terminal</h2>
            <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
              Run shell commands, WP-CLI, or Composer directly in your browser.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setTerminalOpen(true)}
            className="whitespace-nowrap w-full py-2 rounded bg-light-primary-container hover:bg-light-primary text-light-on-primary text-label-lg transition-colors"
          >
            Launch Terminal
          </button>
        </article>

        <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded p-5 flex flex-col justify-between gap-4">
          <div>
            <h2 className="font-headline text-title-lg">Cron Jobs</h2>
            <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
              Schedule automated scripts and WordPress cron tasks.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCronOpen(true)}
            className="whitespace-nowrap w-full py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container text-label-lg transition-colors tabular-nums"
          >
            Manage Cron ({state.cronJobs.length})
          </button>
        </article>

        <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded p-5 flex flex-col justify-between gap-4">
          <div>
            <h2 className="font-headline text-title-lg">PHP Configuration</h2>
            <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
              Adjust memory_limit, upload_max_filesize, and max_execution_time.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setMemoryLimit(state.phpIni.memoryLimit);
              setUploadMaxFilesize(state.phpIni.uploadMaxFilesize);
              setMaxExecutionTime(state.phpIni.maxExecutionTime);
              setPhpOpen(true);
            }}
            className="whitespace-nowrap w-full py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container text-label-lg transition-colors"
          >
            Edit php.ini
          </button>
        </article>

        <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded p-5 flex flex-col justify-between gap-4">
          <div>
            <h2 className="font-headline text-title-lg">Custom Error Pages</h2>
            <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
              Customize 404 Not Found and 500 Server Error pages per domain.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setErrorPagesOpen(true)}
            className="whitespace-nowrap w-full py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container text-label-lg transition-colors"
          >
            Edit Error Pages
          </button>
        </article>

        <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded p-5 flex flex-col justify-between gap-4">
          <div>
            <h2 className="font-headline text-title-lg">MIME Types</h2>
            <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
              Configure how browsers handle custom file extensions.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setMimeOpen(true)}
            className="whitespace-nowrap w-full py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container text-label-lg transition-colors"
          >
            Manage MIME Types
          </button>
        </article>

        <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded p-5 flex flex-col justify-between gap-4">
          <div>
            <h2 className="font-headline text-title-lg">FTP / SFTP Accounts</h2>
            <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
              Create restricted file-transfer accounts for team members.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setFtpOpen(true)}
            className="whitespace-nowrap w-full py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container text-label-lg transition-colors tabular-nums"
          >
            Manage FTP ({state.ftpAccounts.length})
          </button>
        </article>
      </section>

      {/* Web Terminal Modal */}
      <Modal
        open={terminalOpen}
        onClose={() => setTerminalOpen(false)}
        title="Web Terminal"
        subtitle={`ssh raka@${state.profile.nodeName}`}
        maxWidth="max-w-2xl"
      >
        <div className="p-4 flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {['ls', 'php -v', 'node -v', 'wp --info', 'df -h', 'uptime', 'clear'].map((cmd) => (
              <button
                key={cmd}
                type="button"
                onClick={() => runTerminalCmd(cmd)}
                className="px-2 py-1 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm hover:border-accent"
              >
                {cmd}
              </button>
            ))}
          </div>

          <div className="h-72 overflow-y-auto rounded bg-dark-surface-container-lowest text-dark-on-surface p-4 font-mono text-mono-sm flex flex-col gap-1.5 border border-dark-outline-variant">
            {termLines.map((line) => (
              <pre
                key={line.id}
                className={`whitespace-pre-wrap break-words font-mono text-mono-sm ${
                  line.type === 'cmd' ? 'text-dark-primary font-medium' : 'text-dark-on-surface-variant'
                }`}
              >
                {line.text}
              </pre>
            ))}
            <div ref={termEndRef} />
          </div>

          <form
            className="flex items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              runTerminalCmd(termInput);
            }}
          >
            <span className="font-mono text-mono-sm text-light-primary dark:text-dark-primary shrink-0">
              raka@{state.profile.nodeName}:~$
            </span>
            <input
              type="text"
              value={termInput}
              onChange={(e) => setTermInput(e.target.value)}
              placeholder="Enter shell command (e.g. help, php -v, df -h)"
              autoFocus
              className="flex-1 px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm"
            />
            <button
              type="submit"
              className="whitespace-nowrap px-4 py-2 rounded bg-light-primary-container text-light-on-primary text-label-md"
            >
              Run
            </button>
          </form>
        </div>
      </Modal>

      {/* Cron Jobs Modal */}
      <Modal
        open={cronOpen}
        onClose={() => setCronOpen(false)}
        title="Manage Cron Jobs"
        maxWidth="max-w-xl"
      >
        <div className="p-6 flex flex-col gap-5">
          <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant border border-light-outline-variant dark:border-dark-outline-variant rounded overflow-hidden">
            {state.cronJobs.length === 0 ? (
              <p className="p-4 text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                No cron jobs configured.
              </p>
            ) : (
              state.cronJobs.map((job) => (
                <div
                  key={job.id}
                  className="p-3 flex items-center justify-between gap-3 bg-light-surface-container-lowest dark:bg-dark-surface-container-low"
                >
                  <div className="min-w-0 flex-1">
                    <span className="inline-block px-2 py-0.5 rounded bg-light-surface-container-low dark:bg-dark-surface-container font-mono text-mono-sm text-light-primary dark:text-dark-primary">
                      {job.schedule}
                    </span>
                    <p className="font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface truncate mt-1">
                      {job.command}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      deleteCronJob(job.id);
                      showToast('Cron job removed.');
                    }}
                    className="whitespace-nowrap px-2.5 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-sm text-light-error dark:text-dark-error hover:bg-light-error-container/30"
                  >
                    Delete
                  </button>
                </div>
              ))
            )}
          </div>

          <form
            className="flex flex-col gap-3 pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant"
            onSubmit={(e) => {
              e.preventDefault();
              if (!cronSchedule.trim() || !cronCommand.trim()) return;
              addCronJob({
                schedule: cronSchedule.trim(),
                command: cronCommand.trim(),
                enabled: true,
              });
              setCronCommand('');
              showToast('Cron job scheduled.');
            }}
          >
            <h3 className="font-headline text-title-md">Add Cron Job</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-label-md">Schedule</label>
                <input
                  type="text"
                  value={cronSchedule}
                  onChange={(e) => setCronSchedule(e.target.value)}
                  required
                  className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm"
                />
              </div>
              <div className="sm:col-span-2 flex flex-col gap-1">
                <label className="text-label-md">Command</label>
                <input
                  type="text"
                  value={cronCommand}
                  onChange={(e) => setCronCommand(e.target.value)}
                  placeholder="php /home/raka/nusantaratech.id/artisan schedule:run"
                  required
                  className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm"
                />
              </div>
            </div>
            <footer className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCronOpen(false)}
                className="px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-lg"
              >
                Close
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded bg-light-primary-container text-light-on-primary text-label-lg"
              >
                Save Cron Job
              </button>
            </footer>
          </form>
        </div>
      </Modal>

      {/* PHP Configuration Modal */}
      <Modal
        open={phpOpen}
        onClose={() => setPhpOpen(false)}
        title="PHP Configuration (php.ini)"
      >
        <form
          className="p-6 flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            updatePhpIni(memoryLimit.trim(), uploadMaxFilesize.trim(), maxExecutionTime.trim());
            setPhpOpen(false);
            showToast('php.ini settings applied.');
          }}
        >
          <div className="flex flex-col gap-1.5">
            <label className="text-label-md">memory_limit</label>
            <input
              type="text"
              value={memoryLimit}
              onChange={(e) => setMemoryLimit(e.target.value)}
              required
              className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-label-md">upload_max_filesize</label>
            <input
              type="text"
              value={uploadMaxFilesize}
              onChange={(e) => setUploadMaxFilesize(e.target.value)}
              required
              className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-label-md">max_execution_time (seconds)</label>
            <input
              type="text"
              value={maxExecutionTime}
              onChange={(e) => setMaxExecutionTime(e.target.value)}
              required
              className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm"
            />
          </div>
          <footer className="pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setPhpOpen(false)}
              className="px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-light-primary-container text-light-on-primary text-label-lg"
            >
              Save Config
            </button>
          </footer>
        </form>
      </Modal>

      {/* Custom Error Pages Modal */}
      <Modal
        open={errorPagesOpen}
        onClose={() => setErrorPagesOpen(false)}
        title="Custom Error Pages"
        maxWidth="max-w-lg"
      >
        <form
          className="p-6 flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            updateErrorPages(selectedErrorDomain, code404, code500);
            setErrorPagesOpen(false);
            showToast(`Custom error pages saved for ${selectedErrorDomain}.`);
          }}
        >
          <div className="flex flex-col gap-1.5">
            <label className="text-label-md">Select Domain</label>
            <select
              value={selectedErrorDomain}
              onChange={(e) => handleErrorDomainChange(e.target.value)}
              className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md"
            >
              {state.domains.map((d) => (
                <option key={d.id} value={d.name}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-label-md">404 Not Found HTML</label>
            <textarea
              rows={3}
              value={code404}
              onChange={(e) => setCode404(e.target.value)}
              className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-label-md">500 Server Error HTML</label>
            <textarea
              rows={3}
              value={code500}
              onChange={(e) => setCode500(e.target.value)}
              className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm"
            />
          </div>
          <footer className="pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setErrorPagesOpen(false)}
              className="px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-light-primary-container text-light-on-primary text-label-lg"
            >
              Save Error Pages
            </button>
          </footer>
        </form>
      </Modal>

      {/* MIME Types Modal */}
      <Modal
        open={mimeOpen}
        onClose={() => setMimeOpen(false)}
        title="Manage MIME Types"
        maxWidth="max-w-lg"
      >
        <div className="p-6 flex flex-col gap-4">
          <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant border border-light-outline-variant dark:border-dark-outline-variant rounded overflow-hidden">
            {state.mimeTypes.map((mt) => (
              <div
                key={mt.id}
                className="px-3.5 py-2.5 flex items-center justify-between gap-3 bg-light-surface-container-lowest dark:bg-dark-surface-container-low"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="font-mono text-mono-sm font-medium">{mt.extension}</span>
                  <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                    {mt.mimeType}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    deleteMimeType(mt.id);
                    showToast(`Removed MIME type ${mt.extension}.`);
                  }}
                  className="text-label-sm text-light-error dark:text-dark-error hover:underline"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          <form
            className="flex flex-col gap-3 pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant"
            onSubmit={(e) => {
              e.preventDefault();
              if (!mimeExt.trim() || !mimeType.trim()) return;
              const ext = mimeExt.trim().startsWith('.') ? mimeExt.trim() : `.${mimeExt.trim()}`;
              addMimeType(ext, mimeType.trim());
              setMimeExt('');
              setMimeType('');
              showToast(`Added MIME type ${ext}.`);
            }}
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                value={mimeExt}
                onChange={(e) => setMimeExt(e.target.value)}
                placeholder=".avif"
                required
                className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm"
              />
              <input
                type="text"
                value={mimeType}
                onChange={(e) => setMimeType(e.target.value)}
                placeholder="image/avif"
                required
                className="sm:col-span-2 px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm"
              />
            </div>
            <footer className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setMimeOpen(false)}
                className="px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-lg"
              >
                Close
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded bg-light-primary-container text-light-on-primary text-label-lg"
              >
                Add MIME Type
              </button>
            </footer>
          </form>
        </div>
      </Modal>

      {/* FTP / SFTP Accounts Modal */}
      <Modal
        open={ftpOpen}
        onClose={() => setFtpOpen(false)}
        title="FTP / SFTP Accounts"
        maxWidth="max-w-lg"
      >
        <div className="p-6 flex flex-col gap-5">
          <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant border border-light-outline-variant dark:border-dark-outline-variant rounded overflow-hidden">
            {state.ftpAccounts.map((acc) => (
              <div
                key={acc.id}
                className="p-3 flex items-center justify-between gap-3 bg-light-surface-container-lowest dark:bg-dark-surface-container-low"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-mono-md font-medium">{acc.username}</span>
                    <span className="px-2 py-0.5 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container text-label-sm">
                      {acc.protocol}
                    </span>
                  </div>
                  <p className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate mt-0.5">
                    {acc.homeDir}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    deleteFtpAccount(acc.id);
                    showToast(`Removed FTP account ${acc.username}.`);
                  }}
                  className="text-label-sm text-light-error dark:text-dark-error hover:underline shrink-0"
                >
                  Revoke
                </button>
              </div>
            ))}
          </div>

          <form
            className="flex flex-col gap-3 pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant"
            onSubmit={(e) => {
              e.preventDefault();
              if (!ftpUsername.trim()) return;
              addFtpAccount({
                username: ftpUsername.trim(),
                homeDir: ftpHomeDir.trim() || '/home/raka/nusantaratech.id/public_html',
                protocol: ftpProtocol,
              });
              setFtpUsername('');
              showToast('FTP account created.');
            }}
          >
            <h3 className="font-headline text-title-md">Create FTP / SFTP Account</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2 flex flex-col gap-1">
                <label className="text-label-md">Username</label>
                <input
                  type="text"
                  value={ftpUsername}
                  onChange={(e) => setFtpUsername(e.target.value)}
                  placeholder="deploy_ftp"
                  required
                  className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-label-md">Protocol</label>
                <select
                  value={ftpProtocol}
                  onChange={(e) => setFtpProtocol(e.target.value as 'SFTP' | 'FTP')}
                  className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md"
                >
                  <option value="SFTP">SFTP</option>
                  <option value="FTP">FTP</option>
                </select>
              </div>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-label-md">Home Directory</label>
              <input
                type="text"
                value={ftpHomeDir}
                onChange={(e) => setFtpHomeDir(e.target.value)}
                required
                className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm"
              />
            </div>
            <footer className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setFtpOpen(false)}
                className="px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-lg"
              >
                Close
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded bg-light-primary-container text-light-on-primary text-label-lg"
              >
                Create Account
              </button>
            </footer>
          </form>
        </div>
      </Modal>
    </div>
  );
};

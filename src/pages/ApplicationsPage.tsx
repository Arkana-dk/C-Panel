import React, { useState, useEffect } from 'react';
import { useCloudPanel } from '../context/CloudPanelContext';
import { Icon } from '../components/Icon';
import { Modal } from '../components/Modal';

export const ApplicationsPage: React.FC = () => {
  const {
    state,
    setActivePage,
    pendingAction,
    setPendingAction,
    installApp,
    updateWebsite,
    deployGitRepo,
    cloneGitRepo,
    showToast,
    t,
  } = useCloudPanel();

  const [wpModalOpen, setWpModalOpen] = useState(false);
  const [wpDomain, setWpDomain] = useState('nusantaratech.id');
  const [wpTitle, setWpTitle] = useState('');
  const [wpEmail, setWpEmail] = useState(state.profile.email);

  const [phpModalOpen, setPhpModalOpen] = useState(false);
  const [phpDomainId, setPhpDomainId] = useState(state.websites[0]?.id || '');
  const [phpVersion, setPhpVersion] = useState('PHP 8.3');

  const [appModalOpen, setAppModalOpen] = useState(false);
  const [appRuntime, setAppRuntime] = useState('Node.js 20');
  const [appDomain, setAppDomain] = useState('app.nusantaratech.id');
  const [appName, setAppName] = useState('');

  const [cloneModalOpen, setCloneModalOpen] = useState(false);
  const [repoName, setRepoName] = useState('');
  const [repoUrl, setRepoUrl] = useState('');
  const [repoBranch, setRepoBranch] = useState('main');

  useEffect(() => {
    if (pendingAction === 'install-wp') {
      setWpModalOpen(true);
      setPendingAction(null);
    }
  }, [pendingAction, setPendingAction]);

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
          Applications
        </span>
      </nav>

      <div>
        <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
          {t('apps.title')}
        </h1>
        <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {t('apps.subtitle')}
        </p>
      </div>

      {/* Installers & Runtimes Cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded p-5 flex flex-col justify-between gap-4">
          <div>
            <h2 className="font-headline text-title-lg">WordPress Installer</h2>
            <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
              Launch a fresh WordPress 6.7 site with automatic database and SSL setup.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setWpModalOpen(true)}
            className="w-full py-2 rounded bg-light-primary-container hover:bg-light-primary text-light-on-primary text-label-lg transition-colors"
          >
            Install WordPress
          </button>
        </article>

        <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded p-5 flex flex-col justify-between gap-4">
          <div>
            <h2 className="font-headline text-title-lg">PHP Version Manager</h2>
            <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
              Switch PHP versions (7.4 – 8.3) per domain without server downtime.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setPhpModalOpen(true)}
            className="w-full py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-lg hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors"
          >
            Configure PHP
          </button>
        </article>

        <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded p-5 flex flex-col justify-between gap-4">
          <div>
            <h2 className="font-headline text-title-lg">Node.js &amp; Python Apps</h2>
            <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
              Run Express, Next.js, Django, or FastAPI apps with PM2 / Gunicorn.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setAppModalOpen(true)}
            className="w-full py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-lg hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors"
          >
            Create App
          </button>
        </article>
      </section>

      {/* Installed Applications & Git Version Control */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <article className="lg:col-span-7 bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded overflow-hidden">
          <header className="px-5 py-4 border-b border-light-outline-variant dark:border-dark-outline-variant">
            <h2 className="font-headline text-title-lg">Installed Applications</h2>
          </header>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low dark:bg-dark-surface-container border-b border-light-outline-variant dark:border-dark-outline-variant">
                <tr>
                  <th className="px-4 py-2.5 text-label-md">App</th>
                  <th className="px-4 py-2.5 text-label-md">Domain</th>
                  <th className="px-4 py-2.5 text-label-md">Runtime</th>
                  <th className="px-4 py-2.5 text-label-md text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant text-body-md">
                {state.apps.map((app) => (
                  <tr key={app.id}>
                    <td className="px-4 py-3 font-medium">{app.name}</td>
                    <td className="px-4 py-3 font-mono text-mono-sm">{app.domain}</td>
                    <td className="px-4 py-3 font-mono text-mono-sm">{app.runtime}</td>
                    <td className="px-4 py-3 text-right text-success text-label-sm font-medium">
                      {app.status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>

        <article className="lg:col-span-5 bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded p-5 flex flex-col gap-4">
          <header className="flex items-center justify-between">
            <h2 className="font-headline text-title-lg">Git Version Control</h2>
            <button
              type="button"
              onClick={() => setCloneModalOpen(true)}
              className="px-3 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-md hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
            >
              Clone Repo
            </button>
          </header>
          <div className="flex flex-col gap-3">
            {state.gitRepos.map((repo) => (
              <div
                key={repo.id}
                className="p-3.5 rounded bg-light-surface-container-low dark:bg-dark-surface-container flex flex-col gap-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-mono-md font-medium">{repo.name}</span>
                  <span className="text-label-sm text-success">{repo.branch} • synced</span>
                </div>
                <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Last deploy: {repo.lastDeploy} (commit {repo.commitHash})
                </p>
                <button
                  type="button"
                  onClick={() => {
                    deployGitRepo(repo.id);
                    showToast(`Deployed latest commit from ${repo.branch} for ${repo.name}.`);
                  }}
                  className="mt-2 self-start px-3 py-1 rounded bg-light-primary-container text-light-on-primary text-label-md"
                >
                  Pull &amp; Deploy
                </button>
              </div>
            ))}
          </div>
        </article>
      </section>

      {/* Install WordPress Modal */}
      <Modal
        open={wpModalOpen}
        onClose={() => setWpModalOpen(false)}
        title="Install WordPress"
      >
        <form
          className="p-6 flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            installApp({
              name: wpTitle.trim() ? `WordPress (${wpTitle.trim()})` : 'WordPress 6.7',
              domain: wpDomain,
              runtime: 'PHP 8.3',
              status: 'Running',
            });
            setWpTitle('');
            setWpModalOpen(false);
            showToast(`WordPress 6.7 installed on ${wpDomain}.`);
          }}
        >
          <div className="flex flex-col gap-1.5">
            <label className="text-label-md">Target Domain</label>
            <select
              value={wpDomain}
              onChange={(e) => setWpDomain(e.target.value)}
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
            <label className="text-label-md">Site Title</label>
            <input
              type="text"
              value={wpTitle}
              onChange={(e) => setWpTitle(e.target.value)}
              placeholder="My WordPress Site"
              required
              className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-label-md">Admin Email</label>
            <input
              type="email"
              value={wpEmail}
              onChange={(e) => setWpEmail(e.target.value)}
              required
              className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md"
            />
          </div>
          <footer className="pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setWpModalOpen(false)}
              className="px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-light-primary-container text-light-on-primary text-label-lg"
            >
              Install Now
            </button>
          </footer>
        </form>
      </Modal>

      {/* Configure PHP Modal */}
      <Modal
        open={phpModalOpen}
        onClose={() => setPhpModalOpen(false)}
        title="PHP Version Manager"
      >
        <form
          className="p-6 flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (phpDomainId) {
              updateWebsite(phpDomainId, { runtime: phpVersion });
            }
            setPhpModalOpen(false);
            showToast(`PHP runtime updated to ${phpVersion}.`);
          }}
        >
          <div className="flex flex-col gap-1.5">
            <label className="text-label-md">Website</label>
            <select
              value={phpDomainId}
              onChange={(e) => setPhpDomainId(e.target.value)}
              className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md"
            >
              {state.websites.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.domain} ({w.runtime})
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-label-md">PHP Version</label>
            <select
              value={phpVersion}
              onChange={(e) => setPhpVersion(e.target.value)}
              className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md"
            >
              <option value="PHP 8.3">PHP 8.3 (Latest)</option>
              <option value="PHP 8.2">PHP 8.2 (LTS)</option>
              <option value="PHP 8.1">PHP 8.1</option>
              <option value="PHP 7.4">PHP 7.4 (Legacy)</option>
            </select>
          </div>
          <footer className="pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setPhpModalOpen(false)}
              className="px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-light-primary-container text-light-on-primary text-label-lg"
            >
              Apply Version
            </button>
          </footer>
        </form>
      </Modal>

      {/* Create Node.js / Python App Modal */}
      <Modal
        open={appModalOpen}
        onClose={() => setAppModalOpen(false)}
        title="Create Node.js / Python App"
      >
        <form
          className="p-6 flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            installApp({
              name: appName.trim() || 'Custom Service',
              domain: appDomain.trim(),
              runtime: appRuntime,
              status: 'Running',
            });
            setAppName('');
            setAppModalOpen(false);
            showToast(`Application ${appName || appDomain} created.`);
          }}
        >
          <div className="flex flex-col gap-1.5">
            <label className="text-label-md">Application Name</label>
            <input
              type="text"
              value={appName}
              onChange={(e) => setAppName(e.target.value)}
              placeholder="e.g. Realtime Worker"
              required
              className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-label-md">Runtime</label>
            <select
              value={appRuntime}
              onChange={(e) => setAppRuntime(e.target.value)}
              className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md"
            >
              <option value="Node.js 20">Node.js 20 LTS</option>
              <option value="Python 3.12">Python 3.12 (Gunicorn)</option>
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-label-md">Target Domain</label>
            <input
              type="text"
              value={appDomain}
              onChange={(e) => setAppDomain(e.target.value)}
              required
              className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm"
            />
          </div>
          <footer className="pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setAppModalOpen(false)}
              className="px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-light-primary-container text-light-on-primary text-label-lg"
            >
              Create App
            </button>
          </footer>
        </form>
      </Modal>

      {/* Clone Git Repo Modal */}
      <Modal
        open={cloneModalOpen}
        onClose={() => setCloneModalOpen(false)}
        title="Clone Git Repository"
      >
        <form
          className="p-6 flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            cloneGitRepo(repoName.trim(), repoUrl.trim(), repoBranch.trim() || 'main');
            setRepoName('');
            setRepoUrl('');
            setCloneModalOpen(false);
            showToast('Repository cloned and synced.');
          }}
        >
          <div className="flex flex-col gap-1.5">
            <label className="text-label-md">Repository Name</label>
            <input
              type="text"
              value={repoName}
              onChange={(e) => setRepoName(e.target.value)}
              placeholder="kopi-storefront"
              required
              className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-label-md">Git URL (SSH / HTTPS)</label>
            <input
              type="text"
              value={repoUrl}
              onChange={(e) => setRepoUrl(e.target.value)}
              placeholder="git@github.com:nusantaratech/storefront.git"
              required
              className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-label-md">Branch</label>
            <input
              type="text"
              value={repoBranch}
              onChange={(e) => setRepoBranch(e.target.value)}
              className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm"
            />
          </div>
          <footer className="pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setCloneModalOpen(false)}
              className="px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-light-primary-container text-light-on-primary text-label-lg"
            >
              Clone Repository
            </button>
          </footer>
        </form>
      </Modal>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { useCloudPanel } from '../context/CloudPanelContext';
import { DatabaseUser } from '../types';
import { Icon } from '../components/Icon';
import { Modal } from '../components/Modal';

export const DatabasesPage: React.FC = () => {
  const {
    state,
    setActivePage,
    pendingAction,
    setPendingAction,
    addDatabase,
    addDatabaseUser,
    updateDatabaseUser,
    addRemoteIp,
    removeRemoteIp,
    showToast,
    t,
  } = useCloudPanel();

  const [createDbOpen, setCreateDbOpen] = useState(false);
  const [newDbName, setNewDbName] = useState('');
  const [newDbCollation, setNewDbCollation] = useState('utf8mb4_unicode_ci');

  const [userModalOpen, setUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<DatabaseUser | null>(null);
  const [dbUsername, setDbUsername] = useState('');
  const [dbPassword, setDbPassword] = useState('');
  const [dbPrivs, setDbPrivs] = useState('ALL PRIVILEGES');
  const [dbTarget, setDbTarget] = useState('raka_wp_nusantara');

  const [importModalDb, setImportModalDb] = useState<string | null>(null);
  const [phpMyAdminDb, setPhpMyAdminDb] = useState<string | null>(null);
  const [sqlQuery, setSqlQuery] = useState('SHOW TABLES;');
  const [sqlOutput, setSqlOutput] = useState<string[]>([
    'wp_options (1.4 MB)',
    'wp_posts (42.6 MB)',
    'wp_postmeta (68.1 MB)',
    'wp_users (128 KB)',
  ]);

  const [remoteIpInput, setRemoteIpInput] = useState('');

  useEffect(() => {
    if (pendingAction === 'create-db') {
      setCreateDbOpen(true);
      setPendingAction(null);
    }
  }, [pendingAction, setPendingAction]);

  const handleAllowIp = (e: React.FormEvent) => {
    e.preventDefault();
    const ip = remoteIpInput.trim();
    if (!ip) return;
    addRemoteIp(ip, 'Trusted Client');
    setRemoteIpInput('');
    showToast(`Allowed remote MySQL access for ${ip}.`);
  };

  const handleExportSql = (dbName: string) => {
    const content = `-- CloudPanel MariaDB 10.11 Dump\n-- Database: ${dbName}\n-- Host: localhost\n\nSET NAMES utf8mb4;\nCREATE DATABASE IF NOT EXISTS \`${dbName}\`;\n`;
    const blob = new Blob([content], { type: 'application/sql' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${dbName}.sql`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exporting ${dbName}.sql...`);
  };

  const handleRunSql = (e: React.FormEvent) => {
    e.preventDefault();
    const q = sqlQuery.trim().toUpperCase();
    if (q.startsWith('SELECT')) {
      setSqlOutput([
        'id=1 | option_name="siteurl" | option_value="https://nusantaratech.id"',
        'id=2 | option_name="blogname" | option_value="Nusantara Tech"',
        'Query OK, 2 rows in set (0.004 sec)',
      ]);
    } else {
      setSqlOutput([
        'wp_options (1.4 MB)',
        'wp_posts (42.6 MB)',
        'wp_postmeta (68.1 MB)',
        'wp_users (128 KB)',
        `Executed: ${sqlQuery} (0.002 sec)`,
      ]);
    }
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
          Hosting Management
        </button>
        <Icon name="chevron_right" className="text-[16px]" />
        <span className="text-light-on-surface dark:text-dark-on-surface font-medium">
          Databases
        </span>
      </nav>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            {t('databases.title')}
          </h1>
          <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {t('databases.subtitle')}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setPhpMyAdminDb(state.databases[0]?.name || 'raka_wp_nusantara')}
            className="whitespace-nowrap inline-flex items-center gap-1.5 px-3 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container text-label-lg"
          >
            <Icon name="open_in_new" className="text-[18px]" />
            <span>Open phpMyAdmin</span>
          </button>
          <button
            type="button"
            onClick={() => setCreateDbOpen(true)}
            className="whitespace-nowrap inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-primary-container hover:bg-light-primary text-light-on-primary text-label-lg"
          >
            <Icon name="add" className="text-[18px]" />
            <span>Create Database</span>
          </button>
        </div>
      </div>

      {/* Database List Table */}
      <section className="w-full overflow-x-auto bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded">
        <header className="px-5 py-3.5 border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
          <h2 className="font-headline text-title-lg">Databases ({state.databases.length})</h2>
          <span className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            MariaDB 10.11 LTS
          </span>
        </header>
        <table className="w-full text-left border-collapse">
          <thead className="bg-light-surface-container-low dark:bg-dark-surface-container border-b border-light-outline-variant dark:border-dark-outline-variant">
            <tr>
              <th className="px-4 py-3 text-label-md font-medium">Database Name</th>
              <th className="px-4 py-3 text-label-md font-medium">Assigned Users</th>
              <th className="px-4 py-3 text-label-md font-medium text-right">Size</th>
              <th className="px-4 py-3 text-label-md font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant text-body-md">
            {state.databases.map((db) => (
              <tr
                key={db.id}
                className="hover:bg-light-surface-container-low/60 dark:hover:bg-dark-surface-container/60"
              >
                <td className="px-4 py-3 font-mono text-mono-md font-medium">{db.name}</td>
                <td className="px-4 py-3 font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {db.assignedUsers}
                </td>
                <td className="px-4 py-3 text-right tabular-nums whitespace-nowrap">
                  {db.sizeLabel}
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setImportModalDb(db.name)}
                      className="whitespace-nowrap px-2.5 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-md hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
                    >
                      Import / Export
                    </button>
                    <button
                      type="button"
                      onClick={() => setPhpMyAdminDb(db.name)}
                      className="whitespace-nowrap px-2.5 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-md hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
                    >
                      phpMyAdmin
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Database Users & Remote Access Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <article className="lg:col-span-7 bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded p-5 flex flex-col gap-4">
          <header className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-headline text-title-lg">Database Users &amp; Privileges</h2>
              <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Control which user accounts can read or modify each database.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setEditingUser(null);
                setDbUsername('');
                setDbPassword('');
                setDbPrivs('ALL PRIVILEGES');
                setUserModalOpen(true);
              }}
              className="whitespace-nowrap px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-md hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
            >
              Add User
            </button>
          </header>
          <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
            {state.dbUsers.map((user) => (
              <div key={user.id} className="py-3 flex items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-mono-md font-medium">{user.username}</p>
                  <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Privileges: {user.privileges} on {user.database}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEditingUser(user);
                    setDbUsername(user.username);
                    setDbTarget(user.database);
                    setDbPrivs(user.privileges);
                    setUserModalOpen(true);
                  }}
                  className="whitespace-nowrap px-2.5 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-md hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
                >
                  Edit Privileges
                </button>
              </div>
            ))}
          </div>
        </article>

        <article className="lg:col-span-5 bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded p-5 flex flex-col gap-4">
          <header>
            <h2 className="font-headline text-title-lg">Remote Database Access</h2>
            <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Allow external apps or tools (like TablePlus or DBeaver) to connect from trusted IPs.
            </p>
          </header>
          <form onSubmit={handleAllowIp} className="flex gap-2">
            <input
              type="text"
              value={remoteIpInput}
              onChange={(e) => setRemoteIpInput(e.target.value)}
              placeholder="Enter IPv4 address (e.g. 203.0.113.45)"
              className="flex-1 px-3 py-1.5 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm"
            />
            <button
              type="submit"
              className="whitespace-nowrap px-3 py-1.5 rounded bg-light-primary-container text-light-on-primary text-label-md"
            >
              Allow IP
            </button>
          </form>
          <div className="flex flex-col gap-2">
            {state.remoteIps.map((item) => (
              <div
                key={item.id}
                className="p-3 rounded bg-light-surface-container-low dark:bg-dark-surface-container flex items-center justify-between font-mono text-mono-sm"
              >
                <span>
                  {item.ip} ({item.label})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    removeRemoteIp(item.id);
                    showToast(`Removed ${item.ip} from remote access.`);
                  }}
                  className="text-light-error dark:text-dark-error text-label-sm hover:underline"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </article>
      </section>

      {/* Create Database Modal */}
      <Modal open={createDbOpen} onClose={() => setCreateDbOpen(false)} title="Create Database">
        <form
          className="p-6 flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            const clean = newDbName.trim();
            if (!clean) return;
            addDatabase({
              name: clean,
              assignedUsers: 'raka_wp_admin (ALL)',
              collation: newDbCollation,
              sizeLabel: '0.2 MB',
            });
            setNewDbName('');
            setCreateDbOpen(false);
            showToast(`Database ${clean} created.`);
          }}
        >
          <div className="flex flex-col gap-1.5">
            <label className="text-label-md">Database Name</label>
            <input
              type="text"
              value={newDbName}
              onChange={(e) => setNewDbName(e.target.value)}
              placeholder="raka_app_db"
              required
              className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-label-md">Collation</label>
            <select
              value={newDbCollation}
              onChange={(e) => setNewDbCollation(e.target.value)}
              className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md"
            >
              <option value="utf8mb4_unicode_ci">utf8mb4_unicode_ci (Recommended)</option>
              <option value="utf8mb4_general_ci">utf8mb4_general_ci</option>
            </select>
          </div>
          <footer className="pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setCreateDbOpen(false)}
              className="px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-light-primary-container text-light-on-primary text-label-lg"
            >
              Create Database
            </button>
          </footer>
        </form>
      </Modal>

      {/* DB User Modal */}
      <Modal
        open={userModalOpen}
        onClose={() => setUserModalOpen(false)}
        title="Database User & Privileges"
      >
        <form
          className="p-6 flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (editingUser) {
              updateDatabaseUser(editingUser.id, dbPrivs);
              showToast(`Updated privileges for ${editingUser.username}.`);
            } else {
              addDatabaseUser({
                username: dbUsername.trim(),
                database: dbTarget,
                privileges: dbPrivs,
              });
              showToast(`Database user ${dbUsername} saved.`);
            }
            setUserModalOpen(false);
          }}
        >
          <div className="flex flex-col gap-1.5">
            <label className="text-label-md">Username</label>
            <input
              type="text"
              value={dbUsername}
              onChange={(e) => setDbUsername(e.target.value)}
              disabled={Boolean(editingUser)}
              placeholder="raka_app_usr"
              required
              className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm disabled:opacity-60"
            />
          </div>
          {!editingUser && (
            <>
              <div className="flex flex-col gap-1.5">
                <label className="text-label-md">Target Database</label>
                <select
                  value={dbTarget}
                  onChange={(e) => setDbTarget(e.target.value)}
                  className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm"
                >
                  {state.databases.map((d) => (
                    <option key={d.id} value={d.name}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-label-md">Password</label>
                <input
                  type="password"
                  value={dbPassword}
                  onChange={(e) => setDbPassword(e.target.value)}
                  placeholder="Strong password"
                  required
                  className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md"
                />
              </div>
            </>
          )}
          <div className="flex flex-col gap-1.5">
            <label className="text-label-md">Privileges</label>
            <select
              value={dbPrivs}
              onChange={(e) => setDbPrivs(e.target.value)}
              className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md"
            >
              <option value="ALL PRIVILEGES">ALL PRIVILEGES</option>
              <option value="SELECT">READ ONLY (SELECT)</option>
              <option value="SELECT, INSERT, UPDATE, DELETE">
                READ / WRITE (SELECT, INSERT, UPDATE, DELETE)
              </option>
            </select>
          </div>
          <footer className="pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setUserModalOpen(false)}
              className="px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-light-primary-container text-light-on-primary text-label-lg"
            >
              Save User
            </button>
          </footer>
        </form>
      </Modal>

      {/* Import / Export Modal */}
      <Modal
        open={Boolean(importModalDb)}
        onClose={() => setImportModalDb(null)}
        title="Import / Export SQL"
        subtitle={importModalDb || undefined}
      >
        <form
          className="p-6 flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            showToast(`SQL import completed for ${importModalDb}.`);
            setImportModalDb(null);
          }}
        >
          <div className="flex flex-col gap-1.5">
            <label className="text-label-md">Upload .sql or .sql.gz file</label>
            <input type="file" accept=".sql,.gz" className="text-body-sm" />
          </div>
          <footer className="pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                if (importModalDb) handleExportSql(importModalDb);
                setImportModalDb(null);
              }}
              className="px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-lg"
            >
              Export .sql
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-light-primary-container text-light-on-primary text-label-lg"
            >
              Import SQL
            </button>
          </footer>
        </form>
      </Modal>

      {/* Interactive phpMyAdmin SQL Console Modal */}
      <Modal
        open={Boolean(phpMyAdminDb)}
        onClose={() => setPhpMyAdminDb(null)}
        title="phpMyAdmin Console"
        subtitle={`Connected to MariaDB 10.11 • ${phpMyAdminDb}`}
        maxWidth="max-w-2xl"
      >
        <form className="p-6 flex flex-col gap-4" onSubmit={handleRunSql}>
          <div className="flex flex-col gap-1.5">
            <label className="text-label-md">SQL Query</label>
            <textarea
              rows={3}
              value={sqlQuery}
              onChange={(e) => setSqlQuery(e.target.value)}
              className="w-full p-3 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm"
            />
          </div>
          <div className="p-3 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm space-y-1">
            {sqlOutput.map((line, i) => (
              <p key={i}>{line}</p>
            ))}
          </div>
          <footer className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setPhpMyAdminDb(null)}
              className="px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-lg"
            >
              Close
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-light-primary-container text-light-on-primary text-label-lg"
            >
              Run Query
            </button>
          </footer>
        </form>
      </Modal>
    </div>
  );
};

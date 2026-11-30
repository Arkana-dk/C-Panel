import React, { useState, useMemo } from 'react';
import { useCloudPanel } from '../context/CloudPanelContext';
import { Website, WebsiteStatus } from '../types';
import { Icon } from '../components/Icon';
import { Modal } from '../components/Modal';

export const WebsitesPage: React.FC = () => {
  const { state, setActivePage, addWebsite, updateWebsite, deleteWebsite, showToast, t } =
    useCloudPanel();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [runtimeFilter, setRuntimeFilter] = useState<string>('all');

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newDomain, setNewDomain] = useState('');
  const [newRuntime, setNewRuntime] = useState('PHP 8.3');
  const [newDocRoot, setNewDocRoot] = useState('/public_html');

  const [editingSite, setEditingSite] = useState<Website | null>(null);
  const [editName, setEditName] = useState('');
  const [editStatus, setEditStatus] = useState<WebsiteStatus>('Active');
  const [editRuntime, setEditRuntime] = useState('PHP 8.3');
  const [editAutoRenew, setEditAutoRenew] = useState(true);

  const [deletingSite, setDeletingSite] = useState<Website | null>(null);

  const filteredWebsites = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.websites.filter((site) => {
      const matchQ =
        !q ||
        site.name.toLowerCase().includes(q) ||
        site.domain.toLowerCase().includes(q);
      const matchStatus = statusFilter === 'all' || site.status === statusFilter;
      const matchRuntime = runtimeFilter === 'all' || site.runtime === runtimeFilter;
      return matchQ && matchStatus && matchRuntime;
    });
  }, [state.websites, query, statusFilter, runtimeFilter]);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedDomain = newDomain.trim().toLowerCase();
    if (!cleanedDomain) return;
    const derivedName = cleanedDomain
      .split('.')[0]
      .replace(/[-_]/g, ' ')
      .replace(/\b\w/g, (l) => l.toUpperCase());

    addWebsite({
      name: derivedName,
      domain: cleanedDomain,
      status: 'Active',
      sslStatus: "Valid (Let's Encrypt)",
      sslValid: true,
      sslAutoRenew: true,
      runtime: newRuntime === 'PHP 8.3 (Recommended)' ? 'PHP 8.3' : newRuntime,
      documentRoot: `/home/raka/${cleanedDomain}${newDocRoot.startsWith('/') ? newDocRoot : `/${newDocRoot}`}`,
      storageGb: 0.2,
    });
    setNewDomain('');
    setNewDocRoot('/public_html');
    setAddModalOpen(false);
    showToast(`Website ${cleanedDomain} provisioned.`);
  };

  const openEditModal = (site: Website) => {
    setEditingSite(site);
    setEditName(site.name);
    setEditStatus(site.status);
    setEditRuntime(site.runtime);
    setEditAutoRenew(site.sslAutoRenew);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSite) return;
    updateWebsite(editingSite.id, {
      name: editName.trim() || editingSite.name,
      status: editStatus,
      runtime: editRuntime,
      sslAutoRenew: editAutoRenew,
      sslValid: editAutoRenew ? true : editingSite.sslValid,
      sslStatus: editAutoRenew ? "Valid (Let's Encrypt)" : editingSite.sslStatus,
    });
    setEditingSite(null);
    showToast('Website settings updated.');
  };

  const handleConfirmDelete = () => {
    if (!deletingSite) return;
    deleteWebsite(deletingSite.id);
    showToast(`Website ${deletingSite.domain} deleted.`);
    setDeletingSite(null);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Breadcrumbs */}
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-1.5 text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
      >
        <button
          type="button"
          onClick={() => setActivePage('dashboard')}
          className="hover:text-light-primary dark:hover:text-dark-primary"
        >
          Overview
        </button>
        <Icon name="chevron_right" className="text-[16px]" />
        <span className="text-light-on-surface dark:text-dark-on-surface font-medium">
          Websites
        </span>
      </nav>

      {/* Page Header & Primary Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            {t('websites.title')}
          </h1>
          <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {t('websites.subtitle')}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setAddModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-light-primary-container hover:bg-light-primary text-light-on-primary font-body text-label-lg transition-colors shrink-0 whitespace-nowrap"
        >
          <Icon name="add" className="text-[18px]" />
          <span>{t('websites.add')}</span>
        </button>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded p-3.5 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Icon
            name="search"
            className="text-[18px] text-light-outline dark:text-dark-outline absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by website name or domain..."
            className="w-full pl-9 pr-3 py-1.5 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline focus:outline-none focus:ring-2 focus:ring-accent"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
            className="px-3 py-1.5 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-accent"
          >
            <option value="all">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Maintenance">Maintenance</option>
          </select>
          <select
            value={runtimeFilter}
            onChange={(e) => setRuntimeFilter(e.target.value)}
            aria-label="Filter by PHP version"
            className="px-3 py-1.5 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-accent"
          >
            <option value="all">All Runtimes</option>
            <option value="PHP 8.3">PHP 8.3</option>
            <option value="PHP 8.2">PHP 8.2</option>
            <option value="Node.js 20">Node.js 20</option>
            <option value="Static HTML">Static HTML</option>
          </select>
        </div>
      </div>

      {/* Websites Data Table */}
      <div className="w-full overflow-x-auto bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded">
        {filteredWebsites.length === 0 ? (
          <div className="p-10 text-center flex flex-col items-center gap-3">
            <Icon name="language" className="text-[36px] text-light-outline dark:text-dark-outline" />
            <p className="text-title-md text-light-on-surface dark:text-dark-on-surface">
              No matching websites found
            </p>
            <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Adjust your search filter or provision a new website.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setStatusFilter('all');
                setRuntimeFilter('all');
              }}
              className="px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-md hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface-container-low dark:bg-dark-surface-container border-b border-light-outline-variant dark:border-dark-outline-variant">
              <tr>
                <th scope="col" className="px-4 py-3 text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant font-medium">
                  Website &amp; Domain
                </th>
                <th scope="col" className="px-4 py-3 text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant font-medium">
                  Status
                </th>
                <th scope="col" className="px-4 py-3 text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant font-medium">
                  SSL Status
                </th>
                <th scope="col" className="px-4 py-3 text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant font-medium">
                  Runtime
                </th>
                <th scope="col" className="px-4 py-3 text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant font-medium text-right">
                  Storage
                </th>
                <th scope="col" className="px-4 py-3 text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant font-medium text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
              {filteredWebsites.map((site) => (
                <tr
                  key={site.id}
                  className="hover:bg-light-surface-container-low/60 dark:hover:bg-dark-surface-container/60 transition-colors"
                >
                  <td className="px-4 py-3.5">
                    <div className="flex flex-col">
                      <span className="font-medium text-title-md text-light-on-surface dark:text-dark-on-surface">
                        {site.name}
                      </span>
                      <span className="text-mono-sm font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {site.domain}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-label-sm whitespace-nowrap ${
                        site.status === 'Active'
                          ? 'bg-success-container text-on-success-container'
                          : 'bg-warning-container text-on-warning-container'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          site.status === 'Active' ? 'bg-success' : 'bg-warning'
                        }`}
                        aria-hidden="true"
                      />
                      <span>{site.status}</span>
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-flex items-center gap-1 text-body-sm font-medium whitespace-nowrap ${
                        site.sslValid ? 'text-success' : 'text-warning'
                      }`}
                    >
                      <Icon name={site.sslValid ? 'lock' : 'warning'} className="text-[16px]" />
                      {site.sslStatus}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
                    {site.runtime}
                  </td>
                  <td className="px-4 py-3.5 text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-right tabular-nums whitespace-nowrap">
                    {site.storageGb.toFixed(1)} GB
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(site)}
                        className="whitespace-nowrap px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container text-label-md text-light-on-surface dark:text-dark-on-surface transition-colors"
                      >
                        Manage Website
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingSite(site)}
                        aria-label={`Delete ${site.domain}`}
                        className="w-8 h-8 rounded inline-flex items-center justify-center text-light-on-surface-variant hover:text-light-error hover:bg-light-error-container/40 transition-colors"
                      >
                        <Icon name="delete" className="text-[18px]" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Add Website Modal */}
      <Modal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Add New Website"
        subtitle="Provision a new virtual host with automatic Let's Encrypt SSL."
        maxWidth="max-w-lg"
      >
        <form className="p-6 flex flex-col gap-4" onSubmit={handleAddSubmit}>
          <div className="flex flex-col gap-1.5">
            <label className="text-label-md text-light-on-surface dark:text-dark-on-surface">
              Domain Name
            </label>
            <input
              type="text"
              value={newDomain}
              onChange={(e) => setNewDomain(e.target.value)}
              placeholder="e.g. app.nusantaratech.id"
              required
              className="w-full px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md text-light-on-surface dark:text-dark-on-surface"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-label-md text-light-on-surface dark:text-dark-on-surface">
                Runtime / PHP Version
              </label>
              <select
                value={newRuntime}
                onChange={(e) => setNewRuntime(e.target.value)}
                className="w-full px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md text-light-on-surface dark:text-dark-on-surface"
              >
                <option value="PHP 8.3">PHP 8.3 (Recommended)</option>
                <option value="PHP 8.2">PHP 8.2</option>
                <option value="Node.js 20">Node.js 20 LTS</option>
                <option value="Static HTML">Static HTML</option>
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-label-md text-light-on-surface dark:text-dark-on-surface">
                Document Root
              </label>
              <input
                type="text"
                value={newDocRoot}
                onChange={(e) => setNewDocRoot(e.target.value)}
                className="w-full px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface"
              />
            </div>
          </div>
          <footer className="pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setAddModalOpen(false)}
              className="px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-lg text-light-on-surface dark:text-dark-on-surface"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-light-primary-container text-light-on-primary text-label-lg"
            >
              Create Website
            </button>
          </footer>
        </form>
      </Modal>

      {/* Edit Website Modal */}
      <Modal
        open={Boolean(editingSite)}
        onClose={() => setEditingSite(null)}
        title="Manage Website"
        subtitle={editingSite?.domain}
        maxWidth="max-w-lg"
      >
        <form className="p-6 flex flex-col gap-4" onSubmit={handleEditSubmit}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-label-md">Website Name</label>
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                required
                className="w-full px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-label-md">Status</label>
              <select
                value={editStatus}
                onChange={(e) => setEditStatus(e.target.value as WebsiteStatus)}
                className="w-full px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md"
              >
                <option value="Active">Active</option>
                <option value="Maintenance">Maintenance</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-label-md">Runtime / PHP Version</label>
              <select
                value={editRuntime}
                onChange={(e) => setEditRuntime(e.target.value)}
                className="w-full px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md"
              >
                <option value="PHP 8.3">PHP 8.3</option>
                <option value="PHP 8.2">PHP 8.2</option>
                <option value="Node.js 20">Node.js 20</option>
                <option value="Static HTML">Static HTML</option>
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-label-md">SSL Auto-Renewal</label>
              <select
                value={editAutoRenew ? 'enabled' : 'disabled'}
                onChange={(e) => setEditAutoRenew(e.target.value === 'enabled')}
                className="w-full px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md"
              >
                <option value="enabled">Enabled (Let&apos;s Encrypt)</option>
                <option value="disabled">Disabled</option>
              </select>
            </div>
          </div>
          <footer className="pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditingSite(null)}
              className="px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-light-primary-container text-light-on-primary text-label-lg"
            >
              Save Changes
            </button>
          </footer>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        open={Boolean(deletingSite)}
        onClose={() => setDeletingSite(null)}
        title="Delete Website?"
        titleClassName="text-light-error dark:text-dark-error"
        isAlert
      >
        <div className="p-6">
          <p className="text-body-md text-light-on-surface dark:text-dark-on-surface">
            Are you sure you want to remove{' '}
            <strong className="font-mono">{deletingSite?.domain}</strong>? This will
            permanently delete all files in its document root.
          </p>
        </div>
        <footer className="px-6 py-4 border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => setDeletingSite(null)}
            className="px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-lg text-light-on-surface dark:text-dark-on-surface"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirmDelete}
            className="px-4 py-2 rounded bg-light-error text-light-on-error text-label-lg"
          >
            Delete Website
          </button>
        </footer>
      </Modal>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { useCloudPanel } from '../context/CloudPanelContext';
import { DomainsTab, DnsRecord } from '../types';
import { Icon } from '../components/Icon';
import { Modal } from '../components/Modal';

export const DomainsPage: React.FC = () => {
  const {
    state,
    setActivePage,
    domainsTab,
    setDomainsTab,
    pendingAction,
    setPendingAction,
    addDomain,
    addSubdomain,
    addAlias,
    addRedirect,
    addDnsRecord,
    deleteDnsRecord,
    showToast,
    t,
  } = useCloudPanel();

  const [addDomainOpen, setAddDomainOpen] = useState(false);
  const [domainName, setDomainName] = useState('');
  const [domainRoot, setDomainRoot] = useState('/home/raka/tokokita.id/public_html');

  const [addSubOpen, setAddSubOpen] = useState(false);
  const [subName, setSubName] = useState('');
  const [subRoot, setSubRoot] = useState('/home/raka/nusantaratech.id/sub');

  const [addAliasOpen, setAddAliasOpen] = useState(false);
  const [aliasName, setAliasName] = useState('');
  const [aliasTarget, setAliasTarget] = useState('nusantaratech.id');

  const [addRedirectOpen, setAddRedirectOpen] = useState(false);
  const [redirSource, setRedirSource] = useState('');
  const [redirDest, setRedirDest] = useState('');
  const [redirCode, setRedirCode] = useState<'301 Permanent' | '302 Temporary'>('301 Permanent');

  const [selectedZoneDomain, setSelectedZoneDomain] = useState('nusantaratech.id');
  const [addDnsOpen, setAddDnsOpen] = useState(false);
  const [dnsType, setDnsType] = useState<DnsRecord['type']>('A');
  const [dnsTtl, setDnsTtl] = useState(3600);
  const [dnsHost, setDnsHost] = useState('');
  const [dnsValue, setDnsValue] = useState('');

  useEffect(() => {
    if (pendingAction === 'add-domain') {
      setAddDomainOpen(true);
      setPendingAction(null);
    }
  }, [pendingAction, setPendingAction]);

  const tabs: { id: DomainsTab; label: string }[] = [
    { id: 'domains', label: `Domain List (${state.domains.length})` },
    { id: 'subdomains', label: `Subdomains (${state.subdomains.length})` },
    { id: 'aliases', label: `Aliases (${state.aliases.length})` },
    { id: 'redirects', label: `Redirects (${state.redirects.length})` },
    { id: 'dns', label: 'DNS Zone Editor' },
  ];

  const zoneRecords = state.dnsRecords.filter((r) => r.domain === selectedZoneDomain);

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
          Domains
        </span>
      </nav>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            {t('domains.title')}
          </h1>
          <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {t('domains.subtitle')}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setAddDomainOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-light-primary-container hover:bg-light-primary text-light-on-primary text-label-lg transition-colors shrink-0 whitespace-nowrap"
        >
          <Icon name="add" className="text-[18px]" />
          <span>Add Domain</span>
        </button>
      </div>

      {/* Tabs */}
      <div
        className="border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center gap-1 overflow-x-auto"
        role="tablist"
      >
        {tabs.map((tab) => {
          const active = domainsTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setDomainsTab(tab.id)}
              className={`whitespace-nowrap px-4 py-2.5 text-label-lg border-b-2 transition-colors ${
                active
                  ? 'border-light-primary-container text-light-primary dark:text-dark-primary font-medium'
                  : 'border-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Panel 1: Domain List */}
      {domainsTab === 'domains' && (
        <section className="w-full overflow-x-auto bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface-container-low dark:bg-dark-surface-container border-b border-light-outline-variant dark:border-dark-outline-variant">
              <tr>
                <th scope="col" className="px-4 py-3 text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant font-medium">
                  Domain Name
                </th>
                <th scope="col" className="px-4 py-3 text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant font-medium">
                  Document Root
                </th>
                <th scope="col" className="px-4 py-3 text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant font-medium">
                  SSL Certificate
                </th>
                <th scope="col" className="px-4 py-3 text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant font-medium text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant text-body-md">
              {state.domains.map((dom) => (
                <tr
                  key={dom.id}
                  className="hover:bg-light-surface-container-low/60 dark:hover:bg-dark-surface-container/60"
                >
                  <td className="px-4 py-3.5 font-medium whitespace-nowrap">
                    {dom.name}
                    {dom.isPrimary && (
                      <span className="ml-2 text-label-sm text-light-primary dark:text-dark-primary">
                        Primary
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {dom.documentRoot}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1 text-body-sm text-success font-medium">
                      <Icon name="lock" className="text-[16px]" />
                      {dom.sslStatus}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedZoneDomain(dom.name);
                        setDomainsTab('dns');
                      }}
                      className="whitespace-nowrap px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-md hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
                    >
                      Manage DNS
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {/* Panel 2: Subdomains */}
      {domainsTab === 'subdomains' && (
        <section className="w-full overflow-x-auto bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded">
          <div className="p-4 border-b border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-3">
            <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Subdomains let you host separate apps (like <span className="font-mono">staging.</span> or{' '}
              <span className="font-mono">api.</span>) under your main domain.
            </p>
            <button
              type="button"
              onClick={() => setAddSubOpen(true)}
              className="whitespace-nowrap px-3 py-1.5 rounded bg-light-primary-container text-light-on-primary text-label-md"
            >
              Create Subdomain
            </button>
          </div>
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface-container-low dark:bg-dark-surface-container border-b border-light-outline-variant dark:border-dark-outline-variant">
              <tr>
                <th className="px-4 py-3 text-label-md">Subdomain</th>
                <th className="px-4 py-3 text-label-md">Document Root</th>
                <th className="px-4 py-3 text-label-md">SSL</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant text-body-md">
              {state.subdomains.map((sub) => (
                <tr key={sub.id}>
                  <td className="px-4 py-3 font-mono text-mono-md">{sub.name}</td>
                  <td className="px-4 py-3 font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {sub.documentRoot}
                  </td>
                  <td
                    className={`px-4 py-3 text-body-sm font-medium ${
                      sub.sslValid ? 'text-success' : 'text-warning'
                    }`}
                  >
                    {sub.sslStatus}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {/* Panel 3: Aliases */}
      {domainsTab === 'aliases' && (
        <section className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-title-lg">Domain Aliases</h2>
            <button
              type="button"
              onClick={() => setAddAliasOpen(true)}
              className="px-3 py-1.5 rounded bg-light-primary-container text-light-on-primary text-label-md"
            >
              Add Alias
            </button>
          </div>
          <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Aliases point secondary domain names to the same website content as your primary domain.
          </p>
          <div className="flex flex-col gap-2">
            {state.aliases.map((al) => (
              <div
                key={al.id}
                className="p-3 rounded border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-2"
              >
                <span className="font-mono text-mono-md">
                  {al.alias} → {al.target}
                </span>
                <span className="text-label-sm text-success">{al.status}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Panel 4: Redirects */}
      {domainsTab === 'redirects' && (
        <section className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-title-lg">URL Redirects</h2>
            <button
              type="button"
              onClick={() => setAddRedirectOpen(true)}
              className="px-3 py-1.5 rounded bg-light-primary-container text-light-on-primary text-label-md"
            >
              Add Redirect
            </button>
          </div>
          <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Automatically send visitors from an old URL or non-www domain to a new destination.
          </p>
          <div className="flex flex-col gap-2">
            {state.redirects.map((red) => (
              <div
                key={red.id}
                className="p-3 rounded border border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-2"
              >
                <span className="font-mono text-mono-md">
                  {red.source} → {red.destination}
                </span>
                <span className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {red.code}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Panel 5: DNS Zone Editor */}
      {domainsTab === 'dns' && (
        <section className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded overflow-hidden">
          <div className="p-4 border-b border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="text-title-md">DNS Zone:</span>
              <select
                value={selectedZoneDomain}
                onChange={(e) => setSelectedZoneDomain(e.target.value)}
                className="px-3 py-1.5 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm"
              >
                {state.domains.map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={() => setAddDnsOpen(true)}
              className="whitespace-nowrap px-3 py-1.5 rounded bg-light-primary-container text-light-on-primary text-label-md"
            >
              Add DNS Record
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low dark:bg-dark-surface-container border-b border-light-outline-variant dark:border-dark-outline-variant">
                <tr>
                  <th className="px-4 py-2.5 text-label-md">Type</th>
                  <th className="px-4 py-2.5 text-label-md">Name</th>
                  <th className="px-4 py-2.5 text-label-md">Value / Target</th>
                  <th className="px-4 py-2.5 text-label-md">TTL</th>
                  <th className="px-4 py-2.5 text-label-md text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant font-mono text-mono-sm">
                {zoneRecords.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-6 text-center font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      No custom DNS records for {selectedZoneDomain}. Add your first record above.
                    </td>
                  </tr>
                ) : (
                  zoneRecords.map((rec) => (
                    <tr key={rec.id}>
                      <td className="px-4 py-3 font-semibold text-light-primary dark:text-dark-primary">
                        {rec.type}
                      </td>
                      <td className="px-4 py-3">{rec.name}</td>
                      <td className="px-4 py-3">{rec.value}</td>
                      <td className="px-4 py-3 tabular-nums">{rec.ttl}</td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            deleteDnsRecord(rec.id);
                            showToast(`Removed ${rec.type} record.`);
                          }}
                          className="text-light-error dark:text-dark-error hover:underline font-body text-label-sm"
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Add Domain Modal */}
      <Modal
        open={addDomainOpen}
        onClose={() => setAddDomainOpen(false)}
        title="Add New Domain"
      >
        <form
          className="p-6 flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            const clean = domainName.trim().toLowerCase();
            if (!clean) return;
            addDomain(clean, domainRoot.trim());
            setDomainName('');
            setAddDomainOpen(false);
            showToast(`Domain ${clean} added.`);
          }}
        >
          <div className="flex flex-col gap-1.5">
            <label className="text-label-md">Domain Name</label>
            <input
              type="text"
              value={domainName}
              onChange={(e) => {
                setDomainName(e.target.value);
                setDomainRoot(`/home/raka/${e.target.value.trim() || 'tokokita.id'}/public_html`);
              }}
              placeholder="e.g. tokokita.id"
              required
              className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-label-md">Document Root</label>
            <input
              type="text"
              value={domainRoot}
              onChange={(e) => setDomainRoot(e.target.value)}
              className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm"
            />
          </div>
          <footer className="pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setAddDomainOpen(false)}
              className="px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-light-primary-container text-light-on-primary text-label-lg"
            >
              Add Domain
            </button>
          </footer>
        </form>
      </Modal>

      {/* Add Subdomain Modal */}
      <Modal
        open={addSubOpen}
        onClose={() => setAddSubOpen(false)}
        title="Create Subdomain"
      >
        <form
          className="p-6 flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            addSubdomain(subName.trim(), subRoot.trim());
            setSubName('');
            setAddSubOpen(false);
            showToast('Subdomain created.');
          }}
        >
          <div className="flex flex-col gap-1.5">
            <label className="text-label-md">Subdomain FQDN</label>
            <input
              type="text"
              value={subName}
              onChange={(e) => setSubName(e.target.value)}
              placeholder="e.g. blog.nusantaratech.id"
              required
              className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-label-md">Document Root</label>
            <input
              type="text"
              value={subRoot}
              onChange={(e) => setSubRoot(e.target.value)}
              className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm"
            />
          </div>
          <footer className="pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setAddSubOpen(false)}
              className="px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-light-primary-container text-light-on-primary text-label-lg"
            >
              Create Subdomain
            </button>
          </footer>
        </form>
      </Modal>

      {/* Add Alias Modal */}
      <Modal open={addAliasOpen} onClose={() => setAddAliasOpen(false)} title="Add Domain Alias">
        <form
          className="p-6 flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            addAlias(aliasName.trim(), aliasTarget);
            setAliasName('');
            setAddAliasOpen(false);
            showToast('Domain alias added.');
          }}
        >
          <div className="flex flex-col gap-1.5">
            <label className="text-label-md">Alias Domain</label>
            <input
              type="text"
              value={aliasName}
              onChange={(e) => setAliasName(e.target.value)}
              placeholder="e.g. nusantaratech.org"
              required
              className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-label-md">Points To</label>
            <select
              value={aliasTarget}
              onChange={(e) => setAliasTarget(e.target.value)}
              className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm"
            >
              {state.domains.map((d) => (
                <option key={d.id} value={d.name}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
          <footer className="pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setAddAliasOpen(false)}
              className="px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-light-primary-container text-light-on-primary text-label-lg"
            >
              Add Alias
            </button>
          </footer>
        </form>
      </Modal>

      {/* Add Redirect Modal */}
      <Modal open={addRedirectOpen} onClose={() => setAddRedirectOpen(false)} title="Add URL Redirect">
        <form
          className="p-6 flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            addRedirect(redirSource.trim(), redirDest.trim(), redirCode);
            setRedirSource('');
            setRedirDest('');
            setAddRedirectOpen(false);
            showToast('URL redirect saved.');
          }}
        >
          <div className="flex flex-col gap-1.5">
            <label className="text-label-md">Source URL / Host</label>
            <input
              type="text"
              value={redirSource}
              onChange={(e) => setRedirSource(e.target.value)}
              placeholder="e.g. old.nusantaratech.id"
              required
              className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-label-md">Destination URL</label>
            <input
              type="url"
              value={redirDest}
              onChange={(e) => setRedirDest(e.target.value)}
              placeholder="https://nusantaratech.id"
              required
              className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-label-md">HTTP Status Code</label>
            <select
              value={redirCode}
              onChange={(e) =>
                setRedirCode(e.target.value as '301 Permanent' | '302 Temporary')
              }
              className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md"
            >
              <option value="301 Permanent">301 Permanent</option>
              <option value="302 Temporary">302 Temporary</option>
            </select>
          </div>
          <footer className="pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setAddRedirectOpen(false)}
              className="px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-light-primary-container text-light-on-primary text-label-lg"
            >
              Save Redirect
            </button>
          </footer>
        </form>
      </Modal>

      {/* Add DNS Record Modal */}
      <Modal
        open={addDnsOpen}
        onClose={() => setAddDnsOpen(false)}
        title="Add DNS Record"
        subtitle={`Zone: ${selectedZoneDomain}`}
      >
        <form
          className="p-6 flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            addDnsRecord({
              domain: selectedZoneDomain,
              type: dnsType,
              name: dnsHost.trim(),
              value: dnsValue.trim(),
              ttl: Number(dnsTtl) || 3600,
            });
            setDnsHost('');
            setDnsValue('');
            setAddDnsOpen(false);
            showToast('DNS record added.');
          }}
        >
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label className="text-label-md">Type</label>
              <select
                value={dnsType}
                onChange={(e) => setDnsType(e.target.value as DnsRecord['type'])}
                className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm"
              >
                <option value="A">A</option>
                <option value="AAAA">AAAA</option>
                <option value="CNAME">CNAME</option>
                <option value="MX">MX</option>
                <option value="TXT">TXT</option>
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-label-md">TTL</label>
              <input
                type="number"
                value={dnsTtl}
                onChange={(e) => setDnsTtl(Number(e.target.value))}
                className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm"
              />
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-label-md">Name / Host</label>
            <input
              type="text"
              value={dnsHost}
              onChange={(e) => setDnsHost(e.target.value)}
              placeholder="e.g. @ or api"
              required
              className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-label-md">Value / Target</label>
            <input
              type="text"
              value={dnsValue}
              onChange={(e) => setDnsValue(e.target.value)}
              placeholder="e.g. 103.145.22.84"
              required
              className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm"
            />
          </div>
          <footer className="pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setAddDnsOpen(false)}
              className="px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-light-primary-container text-light-on-primary text-label-lg"
            >
              Save Record
            </button>
          </footer>
        </form>
      </Modal>
    </div>
  );
};

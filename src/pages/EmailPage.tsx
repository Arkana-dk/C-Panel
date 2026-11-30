import React, { useState, useEffect } from 'react';
import { useCloudPanel } from '../context/CloudPanelContext';
import { Icon } from '../components/Icon';
import { Modal } from '../components/Modal';

export const EmailPage: React.FC = () => {
  const {
    state,
    setActivePage,
    pendingAction,
    setPendingAction,
    addEmailAccount,
    addForwarder,
    toggleForwarder,
    addAutoresponder,
    setSpamScore,
    showToast,
    t,
  } = useCloudPanel();

  const [createOpen, setCreateOpen] = useState(false);
  const [userPart, setUserPart] = useState('');
  const [domainPart, setDomainPart] = useState('@nusantaratech.id');
  const [quotaGb, setQuotaGb] = useState(5);

  const [forwarderOpen, setForwarderOpen] = useState(false);
  const [fwdFrom, setFwdFrom] = useState('');
  const [fwdTo, setFwdTo] = useState('');

  const [autoresponderOpen, setAutoresponderOpen] = useState(false);
  const [arEmail, setArEmail] = useState('raka@nusantaratech.id');
  const [arSubject, setArSubject] = useState('');
  const [arBody, setArBody] = useState('');

  const [spamOpen, setSpamOpen] = useState(false);
  const [deliverabilityOpen, setDeliverabilityOpen] = useState(false);
  const [webmailAccount, setWebmailAccount] = useState<string | null>(null);

  useEffect(() => {
    if (pendingAction === 'create-email') {
      setCreateOpen(true);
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
          Hosting Management
        </button>
        <Icon name="chevron_right" className="text-[16px]" />
        <span className="text-light-on-surface dark:text-dark-on-surface font-medium">
          Email Accounts
        </span>
      </nav>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            {t('email.title')}
          </h1>
          <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {t('email.subtitle')}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="whitespace-nowrap inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-primary-container hover:bg-light-primary text-light-on-primary text-label-lg shrink-0"
        >
          <Icon name="add" className="text-[18px]" />
          <span>Create Email Account</span>
        </button>
      </div>

      {/* Email Accounts Table */}
      <section className="w-full overflow-x-auto bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded">
        <table className="w-full text-left border-collapse">
          <thead className="bg-light-surface-container-low dark:bg-dark-surface-container border-b border-light-outline-variant dark:border-dark-outline-variant">
            <tr>
              <th className="px-4 py-3 text-label-md font-medium">Email Address</th>
              <th className="px-4 py-3 text-label-md font-medium">Storage Usage</th>
              <th className="px-4 py-3 text-label-md font-medium">Status</th>
              <th className="px-4 py-3 text-label-md font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant text-body-md">
            {state.emails.map((em) => {
              const pct = Math.round((em.usedGb / em.quotaGb) * 100);
              return (
                <tr
                  key={em.id}
                  className="hover:bg-light-surface-container-low/60 dark:hover:bg-dark-surface-container/60"
                >
                  <td className="px-4 py-3 font-mono text-mono-md font-medium">{em.address}</td>
                  <td className="px-4 py-3 tabular-nums text-body-sm">
                    {em.usedGb.toFixed(1)} GB / {em.quotaGb} GB ({pct}%)
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container text-label-sm">
                      {em.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => setWebmailAccount(em.address)}
                      className="whitespace-nowrap px-3 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-md hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
                    >
                      Open Webmail
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      {/* Secondary Email Features Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded p-4 flex flex-col justify-between gap-3">
          <div>
            <h2 className="font-headline text-title-lg">Forwarders</h2>
            <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
              Automatically forward incoming mail to another address.
            </p>
          </div>
          <div className="text-body-sm font-medium tabular-nums">
            {state.forwarders.filter((f) => f.active).length} active rules
          </div>
          <button
            type="button"
            onClick={() => setForwarderOpen(true)}
            className="w-full py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-md hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
          >
            Manage Forwarders
          </button>
        </article>

        <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded p-4 flex flex-col justify-between gap-3">
          <div>
            <h2 className="font-headline text-title-lg">Autoresponders</h2>
            <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
              Send automatic out-of-office or confirmation replies.
            </p>
          </div>
          <div className="text-body-sm font-medium tabular-nums">
            {state.autoresponders.length} scheduled
          </div>
          <button
            type="button"
            onClick={() => setAutoresponderOpen(true)}
            className="w-full py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-md hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
          >
            Configure Replies
          </button>
        </article>

        <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded p-4 flex flex-col justify-between gap-3">
          <div>
            <h2 className="font-headline text-title-lg">Spam Filters &amp; Routing</h2>
            <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
              Rspamd protection and local/remote MX routing.
            </p>
          </div>
          <div className="text-body-sm text-success font-medium tabular-nums">
            Filter Score: {state.spamFilterScore.toFixed(1)} (Active)
          </div>
          <button
            type="button"
            onClick={() => setSpamOpen(true)}
            className="w-full py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-md hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
          >
            Filter Settings
          </button>
        </article>

        <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded p-4 flex flex-col justify-between gap-3">
          <div>
            <h2 className="font-headline text-title-lg">Deliverability</h2>
            <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
              Verify SPF, DKIM, and DMARC records so emails land in inboxes.
            </p>
          </div>
          <div className="text-body-sm text-success font-medium">SPF &amp; DKIM Valid</div>
          <button
            type="button"
            onClick={() => setDeliverabilityOpen(true)}
            className="w-full py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-md hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
          >
            Inspect Records
          </button>
        </article>
      </section>

      {/* Create Email Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Email Account"
      >
        <form
          className="p-6 flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            const address = `${userPart.trim().toLowerCase()}${domainPart}`;
            addEmailAccount({
              address,
              usedGb: 0.0,
              quotaGb: Number(quotaGb) || 5,
              status: 'Active',
            });
            setUserPart('');
            setCreateOpen(false);
            showToast(`Mailbox ${address} created.`);
          }}
        >
          <div className="flex flex-col gap-1.5">
            <label className="text-label-md">Username &amp; Domain</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={userPart}
                onChange={(e) => setUserPart(e.target.value)}
                placeholder="hello"
                required
                className="flex-1 px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md"
              />
              <select
                value={domainPart}
                onChange={(e) => setDomainPart(e.target.value)}
                className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm"
              >
                {state.domains.map((d) => (
                  <option key={d.id} value={`@${d.name}`}>
                    @{d.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-label-md">Storage Quota (GB)</label>
            <input
              type="number"
              value={quotaGb}
              onChange={(e) => setQuotaGb(Number(e.target.value))}
              min={1}
              max={100}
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
              Create Mailbox
            </button>
          </footer>
        </form>
      </Modal>

      {/* Forwarders Modal */}
      <Modal
        open={forwarderOpen}
        onClose={() => setForwarderOpen(false)}
        title="Email Forwarders"
      >
        <div className="p-6 flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            {state.forwarders.map((f) => (
              <div
                key={f.id}
                className="p-2.5 rounded bg-light-surface-container-low dark:bg-dark-surface-container flex items-center justify-between gap-2 text-mono-sm font-mono"
              >
                <span className="truncate">
                  {f.from} → {f.to}
                </span>
                <button
                  type="button"
                  onClick={() => toggleForwarder(f.id)}
                  className={`font-body text-label-sm ${
                    f.active ? 'text-success' : 'text-light-outline'
                  }`}
                >
                  {f.active ? 'Active' : 'Paused'}
                </button>
              </div>
            ))}
          </div>
          <form
            className="flex flex-col gap-3 pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant"
            onSubmit={(e) => {
              e.preventDefault();
              addForwarder(fwdFrom.trim(), fwdTo.trim());
              setFwdFrom('');
              setFwdTo('');
              showToast('Forwarder rule saved.');
            }}
          >
            <div className="flex flex-col gap-1">
              <label className="text-label-md">Forward From</label>
              <input
                type="email"
                value={fwdFrom}
                onChange={(e) => setFwdFrom(e.target.value)}
                placeholder="info@nusantaratech.id"
                required
                className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-label-md">Destination Email</label>
              <input
                type="email"
                value={fwdTo}
                onChange={(e) => setFwdTo(e.target.value)}
                placeholder="raka@nusantaratech.id"
                required
                className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setForwarderOpen(false)}
                className="px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-lg"
              >
                Close
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded bg-light-primary-container text-light-on-primary text-label-lg"
              >
                Save Rule
              </button>
            </div>
          </form>
        </div>
      </Modal>

      {/* Autoresponder Modal */}
      <Modal
        open={autoresponderOpen}
        onClose={() => setAutoresponderOpen(false)}
        title="Configure Autoresponder"
      >
        <form
          className="p-6 flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            addAutoresponder(arEmail, arSubject, arBody);
            setArSubject('');
            setArBody('');
            setAutoresponderOpen(false);
            showToast('Autoresponder scheduled.');
          }}
        >
          <div className="flex flex-col gap-1">
            <label className="text-label-md">Mailbox</label>
            <select
              value={arEmail}
              onChange={(e) => setArEmail(e.target.value)}
              className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm"
            >
              {state.emails.map((em) => (
                <option key={em.id} value={em.address}>
                  {em.address}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-label-md">Reply Subject</label>
            <input
              type="text"
              value={arSubject}
              onChange={(e) => setArSubject(e.target.value)}
              placeholder="Out of office notice"
              required
              className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-label-md">Message</label>
            <textarea
              rows={3}
              value={arBody}
              onChange={(e) => setArBody(e.target.value)}
              placeholder="Thank you for your email..."
              required
              className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md"
            />
          </div>
          <footer className="pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setAutoresponderOpen(false)}
              className="px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-light-primary-container text-light-on-primary text-label-lg"
            >
              Save Reply
            </button>
          </footer>
        </form>
      </Modal>

      {/* Spam Filter Modal */}
      <Modal
        open={spamOpen}
        onClose={() => setSpamOpen(false)}
        title="Rspamd Spam Filter Settings"
      >
        <div className="p-6 flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <div className="flex justify-between text-label-md">
              <span>Spam Rejection Threshold</span>
              <span className="font-mono tabular-nums">{state.spamFilterScore.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min="3"
              max="10"
              step="0.5"
              value={state.spamFilterScore}
              onChange={(e) => setSpamScore(Number(e.target.value))}
              className="w-full"
            />
            <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Lower thresholds filter aggressively (recommended: 6.0).
            </p>
          </div>
          <footer className="pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant flex justify-end">
            <button
              type="button"
              onClick={() => {
                setSpamOpen(false);
                showToast('Spam filter threshold saved.');
              }}
              className="px-4 py-2 rounded bg-light-primary-container text-light-on-primary text-label-lg"
            >
              Done
            </button>
          </footer>
        </div>
      </Modal>

      {/* Deliverability Records Modal */}
      <Modal
        open={deliverabilityOpen}
        onClose={() => setDeliverabilityOpen(false)}
        title="Email Deliverability (SPF / DKIM / DMARC)"
        maxWidth="max-w-lg"
      >
        <div className="p-6 flex flex-col gap-3">
          <div className="p-3 rounded bg-light-surface-container-low dark:bg-dark-surface-container">
            <p className="text-label-md text-success">SPF Record • Valid</p>
            <p className="font-mono text-mono-sm mt-1 break-all">
              v=spf1 ip4:103.145.22.84 ~all
            </p>
          </div>
          <div className="p-3 rounded bg-light-surface-container-low dark:bg-dark-surface-container">
            <p className="text-label-md text-success">DKIM Signature • Valid (2048-bit RSA)</p>
            <p className="font-mono text-mono-sm mt-1 break-all">
              default._domainkey.nusantaratech.id
            </p>
          </div>
          <div className="p-3 rounded bg-light-surface-container-low dark:bg-dark-surface-container">
            <p className="text-label-md text-success">DMARC Policy • Active</p>
            <p className="font-mono text-mono-sm mt-1 break-all">
              v=DMARC1; p=quarantine; rua=mailto:dmarc@nusantaratech.id
            </p>
          </div>
          <footer className="pt-3 flex justify-end">
            <button
              type="button"
              onClick={() => setDeliverabilityOpen(false)}
              className="px-4 py-2 rounded bg-light-primary-container text-light-on-primary text-label-lg"
            >
              Close
            </button>
          </footer>
        </div>
      </Modal>

      {/* Webmail Preview Modal */}
      <Modal
        open={Boolean(webmailAccount)}
        onClose={() => setWebmailAccount(null)}
        title="Roundcube Webmail"
        subtitle={webmailAccount || undefined}
        maxWidth="max-w-lg"
      >
        <div className="p-6 flex flex-col gap-3">
          <div className="p-3 rounded border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
            <div>
              <p className="text-title-md">Let&apos;s Encrypt Certificate Renewal Notice</p>
              <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                noreply@letsencrypt.org • Today, 08:14
              </p>
            </div>
            <span className="text-label-sm text-light-primary dark:text-dark-primary">Inbox</span>
          </div>
          <div className="p-3 rounded border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
            <div>
              <p className="text-title-md">Daily CloudPanel Backup Summary</p>
              <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                cron@sg-node-04 • Today, 03:02
              </p>
            </div>
            <span className="text-label-sm text-light-on-surface-variant">Read</span>
          </div>
          <footer className="pt-3 flex justify-end">
            <button
              type="button"
              onClick={() => setWebmailAccount(null)}
              className="px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-lg"
            >
              Close Webmail
            </button>
          </footer>
        </div>
      </Modal>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { useCloudPanel } from '../context/CloudPanelContext';
import { Icon } from '../components/Icon';
import { Modal } from '../components/Modal';

export const SecurityPage: React.FC = () => {
  const {
    state,
    setActivePage,
    pendingAction,
    setPendingAction,
    renewStagingSsl,
    addBlockedIp,
    removeBlockedIp,
    addSshKey,
    removeSshKey,
    generateApiToken,
    revokeApiToken,
    toggleTwoFa,
    toggleWaf,
    showToast,
    t,
  } = useCloudPanel();

  const [sslModalOpen, setSslModalOpen] = useState(false);
  const [twoFaModalOpen, setTwoFaModalOpen] = useState(false);
  const [wafModalOpen, setWafModalOpen] = useState(false);
  const [ipModalOpen, setIpModalOpen] = useState(false);
  const [sshModalOpen, setSshModalOpen] = useState(false);
  const [tokenModalOpen, setTokenModalOpen] = useState(false);

  const [cidrInput, setCidrInput] = useState('');
  const [cidrReason, setCidrReason] = useState('');

  const [sshLabel, setSshLabel] = useState('');
  const [sshPub, setSshPub] = useState('');

  const [tokenName, setTokenName] = useState('');
  const [tokenScope, setTokenScope] = useState('Deploy & Backups');
  const [lastTokenSecret, setLastTokenSecret] = useState<string | null>(null);

  useEffect(() => {
    if (pendingAction === 'ssl-modal') {
      setSslModalOpen(true);
      setPendingAction(null);
    } else if (pendingAction === '2fa-modal') {
      setTwoFaModalOpen(true);
      setPendingAction(null);
    } else if (pendingAction === 'ip-modal') {
      setIpModalOpen(true);
      setPendingAction(null);
    }
  }, [pendingAction, setPendingAction]);

  const stagingSite = state.websites.find((w) => w.domain === 'staging.kopinusantara.id');
  const sslExpiring = stagingSite ? !stagingSite.sslValid : false;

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
          Security
        </span>
      </nav>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            {t('security.title')}
          </h1>
          <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {t('security.subtitle')}
          </p>
        </div>
        {sslExpiring ? (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-warning-container text-on-warning-container text-label-md whitespace-nowrap">
            <span className="w-2 h-2 rounded-full bg-warning" />1 Action Recommended
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-success-container text-on-success-container text-label-md whitespace-nowrap">
            <span className="w-2 h-2 rounded-full bg-success" />
            Protected
          </span>
        )}
      </div>

      {/* Actionable Warning Banner */}
      {sslExpiring && (
        <div className="p-4 rounded bg-warning-container/60 dark:bg-warning/15 border border-warning/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <Icon name="warning" className="text-[20px] text-warning mt-0.5 shrink-0" />
            <div>
              <p className="text-title-md text-on-warning-container dark:text-dark-tertiary">
                SSL certificate for staging.kopinusantara.id expires in 7 days
              </p>
              <p className="text-body-sm text-on-warning-container/80 dark:text-dark-on-surface-variant">
                Click &ldquo;Renew Now&rdquo; to issue a new free Let&apos;s Encrypt certificate and
                enable auto-renewal.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              renewStagingSsl();
              showToast('Renewed SSL certificate for staging.kopinusantara.id.');
            }}
            className="whitespace-nowrap px-3 py-1.5 rounded bg-warning text-on-warning text-label-md shrink-0"
          >
            Renew Now
          </button>
        </div>
      )}

      {/* Security Controls Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-title-lg">SSL/TLS Management</h2>
            <span className="text-label-sm text-success">Active</span>
          </div>
          <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Enforce HTTPS and manage Let&apos;s Encrypt or custom certificates.
          </p>
          <button
            type="button"
            onClick={() => setSslModalOpen(true)}
            className="w-full py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-md hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
          >
            Manage Certificates
          </button>
        </article>

        <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-title-lg">Two-Factor Auth (2FA)</h2>
            <span
              className={`text-label-sm ${
                state.securitySettings.twoFaEnabled ? 'text-success' : 'text-warning'
              }`}
            >
              {state.securitySettings.twoFaEnabled ? 'Enabled' : 'Disabled'}
            </span>
          </div>
          <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Authenticator app required for panel logins and SSH key changes.
          </p>
          <button
            type="button"
            onClick={() => setTwoFaModalOpen(true)}
            className="w-full py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-md hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
          >
            Configure 2FA
          </button>
        </article>

        <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-title-lg">ModSecurity WAF</h2>
            <span
              className={`text-label-sm ${
                state.securitySettings.wafEnabled ? 'text-success' : 'text-warning'
              }`}
            >
              {state.securitySettings.wafMode}
            </span>
          </div>
          <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Blocks SQL injection, XSS, and automated bot attacks automatically.
          </p>
          <button
            type="button"
            onClick={() => setWafModalOpen(true)}
            className="w-full py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-md hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
          >
            WAF Rules
          </button>
        </article>

        <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-title-lg">IP Blocker</h2>
            <span className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              {state.blockedIps.length} IPs blocked
            </span>
          </div>
          <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Deny traffic from specific IP addresses or CIDR ranges.
          </p>
          <button
            type="button"
            onClick={() => setIpModalOpen(true)}
            className="w-full py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-md hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
          >
            Manage Blocklist
          </button>
        </article>

        <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-title-lg">SSH Access</h2>
            <span className="text-label-sm text-success">
              Key-Only ({state.sshKeys.length})
            </span>
          </div>
          <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Manage authorized Ed25519 / RSA public keys for SFTP &amp; shell.
          </p>
          <button
            type="button"
            onClick={() => setSshModalOpen(true)}
            className="w-full py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-md hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
          >
            Manage SSH Keys
          </button>
        </article>

        <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-title-lg">API Tokens</h2>
            <span className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              {state.apiTokens.length} active
            </span>
          </div>
          <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Scoped tokens for CI/CD deployments and automated backups.
          </p>
          <button
            type="button"
            onClick={() => {
              setLastTokenSecret(null);
              setTokenModalOpen(true);
            }}
            className="w-full py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-md hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
          >
            Generate Token
          </button>
        </article>
      </section>

      {/* Security Activity Logs */}
      <section className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded overflow-hidden">
        <header className="px-5 py-3.5 border-b border-light-outline-variant dark:border-dark-outline-variant">
          <h2 className="font-headline text-title-lg">Security Activity Logs</h2>
        </header>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface-container-low dark:bg-dark-surface-container border-b border-light-outline-variant dark:border-dark-outline-variant">
              <tr>
                <th className="px-4 py-2.5 text-label-md">Event</th>
                <th className="px-4 py-2.5 text-label-md">Source IP</th>
                <th className="px-4 py-2.5 text-label-md text-right">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant text-body-md">
              {state.securityLogs.map((log) => (
                <tr key={log.id}>
                  <td className="px-4 py-3">{log.event}</td>
                  <td className="px-4 py-3 font-mono text-mono-sm">{log.sourceIp}</td>
                  <td className="px-4 py-3 text-right text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    {log.time}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* SSL Certificates Modal */}
      <Modal
        open={sslModalOpen}
        onClose={() => setSslModalOpen(false)}
        title="SSL/TLS Certificates"
        maxWidth="max-w-lg"
      >
        <div className="p-6 flex flex-col gap-3">
          {state.websites.map((w) => (
            <div
              key={w.id}
              className="p-3 rounded border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-3"
            >
              <div>
                <p className="font-mono text-mono-md">{w.domain}</p>
                <p
                  className={`text-body-sm ${
                    w.sslValid ? 'text-success' : 'text-warning'
                  }`}
                >
                  {w.sslStatus}
                </p>
              </div>
              {!w.sslValid && (
                <button
                  type="button"
                  onClick={() => {
                    renewStagingSsl();
                    showToast(`Issued Let's Encrypt certificate for ${w.domain}.`);
                  }}
                  className="px-3 py-1 rounded bg-warning text-on-warning text-label-md"
                >
                  Renew
                </button>
              )}
            </div>
          ))}
        </div>
      </Modal>

      {/* 2FA Modal */}
      <Modal
        open={twoFaModalOpen}
        onClose={() => setTwoFaModalOpen(false)}
        title="Two-Factor Authentication (2FA)"
      >
        <div className="p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-title-md">Authenticator App (TOTP)</p>
              <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Protects panel login and SSH changes.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                toggleTwoFa();
                showToast(
                  state.securitySettings.twoFaEnabled ? '2FA disabled.' : '2FA enabled.'
                );
              }}
              className={`px-3 py-1.5 rounded text-label-md ${
                state.securitySettings.twoFaEnabled
                  ? 'bg-success-container text-on-success-container'
                  : 'bg-light-primary-container text-light-on-primary'
              }`}
            >
              {state.securitySettings.twoFaEnabled ? 'Enabled (Turn Off)' : 'Enable 2FA'}
            </button>
          </div>
          <div className="p-3 rounded bg-light-surface-container-low dark:bg-dark-surface-container font-mono text-mono-sm">
            Recovery Codes: 8491-204A • 9310-77BC • 4412-90FE
          </div>
        </div>
      </Modal>

      {/* WAF Modal */}
      <Modal
        open={wafModalOpen}
        onClose={() => setWafModalOpen(false)}
        title="ModSecurity WAF Rules"
      >
        <div className="p-6 flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-label-md">OWASP Core Rule Set Mode</label>
            <select
              value={state.securitySettings.wafMode}
              onChange={(e) => {
                toggleWaf(e.target.value);
                showToast(`WAF mode updated to ${e.target.value}.`);
              }}
              className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md"
            >
              <option value="On (OWASP)">On (OWASP Blocking)</option>
              <option value="Detection Only">Detection Only</option>
              <option value="Off">Off</option>
            </select>
          </div>
        </div>
      </Modal>

      {/* IP Blocker Modal */}
      <Modal
        open={ipModalOpen}
        onClose={() => setIpModalOpen(false)}
        title="IP Blocker"
        maxWidth="max-w-lg"
      >
        <div className="p-6 flex flex-col gap-4">
          <div className="flex flex-col gap-2 max-h-44 overflow-y-auto">
            {state.blockedIps.map((b) => (
              <div
                key={b.id}
                className="p-2.5 rounded bg-light-surface-container-low dark:bg-dark-surface-container flex items-center justify-between gap-2"
              >
                <div>
                  <p className="font-mono text-mono-sm font-medium">{b.cidr}</p>
                  <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {b.reason} • {b.addedAt}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => removeBlockedIp(b.id)}
                  className="text-label-sm text-light-error dark:text-dark-error hover:underline"
                >
                  Unblock
                </button>
              </div>
            ))}
          </div>
          <form
            className="flex flex-col gap-3 pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant"
            onSubmit={(e) => {
              e.preventDefault();
              addBlockedIp(cidrInput.trim(), cidrReason.trim());
              setCidrInput('');
              setCidrReason('');
              showToast('IP address blocked.');
            }}
          >
            <div className="flex flex-col gap-1.5">
              <label className="text-label-md">IP Address or CIDR</label>
              <input
                type="text"
                value={cidrInput}
                onChange={(e) => setCidrInput(e.target.value)}
                placeholder="e.g. 45.155.205.0/24"
                required
                className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-label-md">Reason</label>
              <input
                type="text"
                value={cidrReason}
                onChange={(e) => setCidrReason(e.target.value)}
                placeholder="e.g. Brute force attempts"
                className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md"
              />
            </div>
            <footer className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIpModalOpen(false)}
                className="px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-lg"
              >
                Close
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded bg-light-error text-light-on-error text-label-lg"
              >
                Block IP
              </button>
            </footer>
          </form>
        </div>
      </Modal>

      {/* SSH Key Modal */}
      <Modal
        open={sshModalOpen}
        onClose={() => setSshModalOpen(false)}
        title="Add SSH Public Key"
        maxWidth="max-w-lg"
      >
        <div className="p-6 flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            {state.sshKeys.map((k) => (
              <div
                key={k.id}
                className="p-2.5 rounded bg-light-surface-container-low dark:bg-dark-surface-container flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-title-md">{k.label}</p>
                  <p className="font-mono text-mono-sm text-light-on-surface-variant truncate">
                    {k.fingerprint}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => removeSshKey(k.id)}
                  className="text-label-sm text-light-error dark:text-dark-error hover:underline shrink-0"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
          <form
            className="flex flex-col gap-3 pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant"
            onSubmit={(e) => {
              e.preventDefault();
              addSshKey(sshLabel.trim(), sshPub.trim());
              setSshLabel('');
              setSshPub('');
              showToast('SSH key added.');
            }}
          >
            <div className="flex flex-col gap-1.5">
              <label className="text-label-md">Key Label</label>
              <input
                type="text"
                value={sshLabel}
                onChange={(e) => setSshLabel(e.target.value)}
                placeholder="MacBook Pro (Raka)"
                required
                className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-label-md">Public Key (ssh-ed25519 / ssh-rsa)</label>
              <textarea
                rows={3}
                value={sshPub}
                onChange={(e) => setSshPub(e.target.value)}
                placeholder="ssh-ed25519 AAAA..."
                required
                className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm"
              />
            </div>
            <footer className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSshModalOpen(false)}
                className="px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-lg"
              >
                Close
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded bg-light-primary-container text-light-on-primary text-label-lg"
              >
                Save Key
              </button>
            </footer>
          </form>
        </div>
      </Modal>

      {/* API Token Modal */}
      <Modal
        open={tokenModalOpen}
        onClose={() => setTokenModalOpen(false)}
        title="Generate API Token"
        maxWidth="max-w-lg"
      >
        <div className="p-6 flex flex-col gap-4">
          {lastTokenSecret && (
            <div className="p-3 rounded bg-success-container/60 border border-success/30">
              <p className="text-label-md text-on-success-container">
                Copy your new token now (shown once):
              </p>
              <p className="font-mono text-mono-sm mt-1 break-all select-all">
                {lastTokenSecret}
              </p>
            </div>
          )}

          <div className="flex flex-col gap-2">
            {state.apiTokens.map((tok) => (
              <div
                key={tok.id}
                className="p-2.5 rounded bg-light-surface-container-low dark:bg-dark-surface-container flex items-center justify-between gap-2"
              >
                <div>
                  <p className="text-title-md">{tok.name}</p>
                  <p className="font-mono text-mono-sm text-light-on-surface-variant">
                    {tok.prefix} • {tok.scope}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => revokeApiToken(tok.id)}
                  className="text-label-sm text-light-error dark:text-dark-error hover:underline"
                >
                  Revoke
                </button>
              </div>
            ))}
          </div>

          <form
            className="flex flex-col gap-3 pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant"
            onSubmit={(e) => {
              e.preventDefault();
              const sec = generateApiToken(tokenName.trim(), tokenScope);
              setLastTokenSecret(sec);
              setTokenName('');
              showToast('New API token generated.');
            }}
          >
            <div className="flex flex-col gap-1.5">
              <label className="text-label-md">Token Name</label>
              <input
                type="text"
                value={tokenName}
                onChange={(e) => setTokenName(e.target.value)}
                placeholder="GitHub Actions Deploy"
                required
                className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-label-md">Permissions Scope</label>
              <select
                value={tokenScope}
                onChange={(e) => setTokenScope(e.target.value)}
                className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md"
              >
                <option value="Deploy & Backups">Deploy &amp; Backups</option>
                <option value="Read-Only Telemetry">Read-Only Telemetry</option>
                <option value="Full Account Access">Full Account Access</option>
              </select>
            </div>
            <footer className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setTokenModalOpen(false)}
                className="px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-lg"
              >
                Close
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded bg-light-primary-container text-light-on-primary text-label-lg"
              >
                Generate
              </button>
            </footer>
          </form>
        </div>
      </Modal>
    </div>
  );
};

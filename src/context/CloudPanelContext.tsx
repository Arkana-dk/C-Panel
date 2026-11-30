import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  CloudPanelState,
  PageId,
  DomainsTab,
  Website,
  FileItem,
  DnsRecord,
  DatabaseItem,
  DatabaseUser,
  EmailAccount,
  InstalledApp,
  BackupItem,
  CronJob,
  FtpAccount,
  SupportTicket,
} from '../types';
import { initialCloudPanelState } from '../data/initialState';
import { translations } from '../i18n';

const STORAGE_KEY = 'cloudpanel_state_v1';

interface CloudPanelContextValue {
  state: CloudPanelState;
  activePage: PageId;
  setActivePage: (page: PageId) => void;
  domainsTab: DomainsTab;
  setDomainsTab: (tab: DomainsTab) => void;
  pendingAction: string | null;
  setPendingAction: (action: string | null) => void;
  navigateWithAction: (page: PageId, action?: string, subTab?: DomainsTab) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  t: (key: string) => string;
  toggleTheme: () => void;
  toggleLanguage: () => void;
  setLanguage: (lang: 'en' | 'id') => void;
  logActivity: (event: string, target: string) => void;
  // CRUD & Actions
  addWebsite: (site: Omit<Website, 'id'>) => void;
  updateWebsite: (id: string, patch: Partial<Website>) => void;
  deleteWebsite: (id: string) => void;
  renewStagingSsl: () => void;
  addFileItem: (item: Omit<FileItem, 'id'>) => void;
  updateFileItem: (id: string, patch: Partial<FileItem>) => void;
  deleteFileItems: (ids: string[]) => void;
  addDomain: (name: string, documentRoot: string) => void;
  addSubdomain: (name: string, documentRoot: string) => void;
  addAlias: (alias: string, target: string) => void;
  addRedirect: (source: string, destination: string, code: '301 Permanent' | '302 Temporary') => void;
  addDnsRecord: (rec: Omit<DnsRecord, 'id'>) => void;
  deleteDnsRecord: (id: string) => void;
  addDatabase: (db: Omit<DatabaseItem, 'id'>) => void;
  addDatabaseUser: (user: Omit<DatabaseUser, 'id'>) => void;
  updateDatabaseUser: (id: string, privileges: string) => void;
  addRemoteIp: (ip: string, label: string) => void;
  removeRemoteIp: (id: string) => void;
  addEmailAccount: (email: Omit<EmailAccount, 'id'>) => void;
  addForwarder: (from: string, to: string) => void;
  toggleForwarder: (id: string) => void;
  addAutoresponder: (email: string, subject: string, body: string) => void;
  setSpamScore: (score: number) => void;
  installApp: (app: Omit<InstalledApp, 'id'>) => void;
  deployGitRepo: (id: string) => void;
  cloneGitRepo: (name: string, repoUrl: string, branch: string) => void;
  addBlockedIp: (cidr: string, reason: string) => void;
  removeBlockedIp: (id: string) => void;
  addSshKey: (label: string, publicKey: string) => void;
  removeSshKey: (id: string) => void;
  generateApiToken: (name: string, scope: string) => string;
  revokeApiToken: (id: string) => void;
  toggleTwoFa: () => void;
  toggleWaf: (mode: string) => void;
  createBackup: (scope: string, note: string) => void;
  restoreBackup: (backup: BackupItem) => void;
  updateBackupSchedule: (frequency: string, retention: string) => void;
  addCronJob: (job: Omit<CronJob, 'id'>) => void;
  deleteCronJob: (id: string) => void;
  updatePhpIni: (memoryLimit: string, uploadMaxFilesize: string, maxExecutionTime: string) => void;
  updateErrorPages: (domain: string, code404: string, code500: string) => void;
  addMimeType: (extension: string, mimeType: string) => void;
  deleteMimeType: (id: string) => void;
  addFtpAccount: (acc: Omit<FtpAccount, 'id'>) => void;
  deleteFtpAccount: (id: string) => void;
  updateProfile: (name: string, email: string) => void;
  updateNotificationPrefs: (patch: Partial<CloudPanelState['notificationPrefs']>) => void;
  inviteTeamMember: (name: string, email: string, role: 'Developer' | 'Viewer') => void;
  submitTicket: (subject: string, priority: string, message: string) => SupportTicket;
  markNotificationsRead: () => void;
  signedOut: boolean;
  setSignedOut: (v: boolean) => void;
}

const CloudPanelContext = createContext<CloudPanelContextValue | null>(null);

export const CloudPanelProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<CloudPanelState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return { ...initialCloudPanelState, ...JSON.parse(saved) };
      }
    } catch {
      // fallback to initial
    }
    return initialCloudPanelState;
  });

  const [activePage, setActivePage] = useState<PageId>('dashboard');
  const [domainsTab, setDomainsTab] = useState<DomainsTab>('domains');
  const [pendingAction, setPendingAction] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [signedOut, setSignedOut] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    const html = document.documentElement;
    if (state.theme === 'dark') {
      html.classList.add('dark');
    } else {
      html.classList.remove('dark');
    }
  }, [state.theme]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 2800);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const t = useCallback(
    (key: string) => translations[state.lang]?.[key] || translations.en[key] || key,
    [state.lang]
  );

  const navigateWithAction = useCallback(
    (page: PageId, action?: string, subTab?: DomainsTab) => {
      setActivePage(page);
      if (subTab) setDomainsTab(subTab);
      if (action) setPendingAction(action);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const toggleTheme = useCallback(() => {
    setState((prev) => ({
      ...prev,
      theme: prev.theme === 'light' ? 'dark' : 'light',
    }));
  }, []);

  const toggleLanguage = useCallback(() => {
    setState((prev) => ({
      ...prev,
      lang: prev.lang === 'en' ? 'id' : 'en',
    }));
  }, []);

  const setLanguage = useCallback((lang: 'en' | 'id') => {
    setState((prev) => ({ ...prev, lang }));
  }, []);

  const logActivity = useCallback((event: string, target: string) => {
    setState((prev) => ({
      ...prev,
      activityLogs: [
        { id: `act-${Date.now()}`, event, target, time: 'Just now' },
        ...prev.activityLogs.slice(0, 14),
      ],
    }));
  }, []);

  const addWebsite = useCallback((site: Omit<Website, 'id'>) => {
    setState((prev) => ({
      ...prev,
      websites: [{ ...site, id: `ws-${Date.now()}` }, ...prev.websites],
      activityLogs: [
        { id: `act-${Date.now()}`, event: `Website created (${site.runtime})`, target: site.domain, time: 'Just now' },
        ...prev.activityLogs.slice(0, 14),
      ],
    }));
  }, []);

  const updateWebsite = useCallback((id: string, patch: Partial<Website>) => {
    setState((prev) => {
      const target = prev.websites.find((w) => w.id === id);
      return {
        ...prev,
        websites: prev.websites.map((w) => (w.id === id ? { ...w, ...patch } : w)),
        activityLogs: [
          {
            id: `act-${Date.now()}`,
            event: 'Website configuration updated',
            target: target?.domain || id,
            time: 'Just now',
          },
          ...prev.activityLogs.slice(0, 14),
        ],
      };
    });
  }, []);

  const deleteWebsite = useCallback((id: string) => {
    setState((prev) => {
      const target = prev.websites.find((w) => w.id === id);
      return {
        ...prev,
        websites: prev.websites.filter((w) => w.id !== id),
        activityLogs: [
          {
            id: `act-${Date.now()}`,
            event: 'Website deleted',
            target: target?.domain || id,
            time: 'Just now',
          },
          ...prev.activityLogs.slice(0, 14),
        ],
      };
    });
  }, []);

  const renewStagingSsl = useCallback(() => {
    setState((prev) => ({
      ...prev,
      websites: prev.websites.map((w) =>
        w.domain === 'staging.kopinusantara.id'
          ? { ...w, sslStatus: "Valid (Let's Encrypt)", sslValid: true, sslAutoRenew: true }
          : w
      ),
      subdomains: prev.subdomains.map((s) =>
        s.name === 'staging.kopinusantara.id'
          ? { ...s, sslStatus: 'Valid • Auto-Renew', sslValid: true }
          : s
      ),
      notifications: prev.notifications.map((n) =>
        n.detail === 'staging.kopinusantara.id'
          ? {
              ...n,
              title: 'SSL renewed successfully',
              detail: 'staging.kopinusantara.id • Valid 90 days',
              severity: 'success',
              read: true,
            }
          : n
      ),
      securityLogs: [
        { id: `sec-${Date.now()}`, event: "Let's Encrypt SSL renewed (staging.kopinusantara.id)", sourceIp: '103.145.22.84', time: 'Just now' },
        ...prev.securityLogs,
      ],
      activityLogs: [
        { id: `act-${Date.now()}`, event: 'SSL certificate renewed', target: 'staging.kopinusantara.id', time: 'Just now' },
        ...prev.activityLogs.slice(0, 14),
      ],
    }));
  }, []);

  const addFileItem = useCallback((item: Omit<FileItem, 'id'>) => {
    setState((prev) => ({
      ...prev,
      files: [{ ...item, id: `f-${Date.now()}` }, ...prev.files],
    }));
  }, []);

  const updateFileItem = useCallback((id: string, patch: Partial<FileItem>) => {
    setState((prev) => ({
      ...prev,
      files: prev.files.map((f) => (f.id === id ? { ...f, ...patch } : f)),
    }));
  }, []);

  const deleteFileItems = useCallback((ids: string[]) => {
    setState((prev) => ({
      ...prev,
      files: prev.files.filter((f) => !ids.includes(f.id)),
    }));
  }, []);

  const addDomain = useCallback((name: string, documentRoot: string) => {
    setState((prev) => ({
      ...prev,
      domains: [
        ...prev.domains,
        {
          id: `dom-${Date.now()}`,
          name,
          documentRoot,
          sslStatus: 'Valid • Auto-Renew',
          sslValid: true,
        },
      ],
      activityLogs: [
        { id: `act-${Date.now()}`, event: 'Domain added', target: name, time: 'Just now' },
        ...prev.activityLogs.slice(0, 14),
      ],
    }));
  }, []);

  const addSubdomain = useCallback((name: string, documentRoot: string) => {
    setState((prev) => ({
      ...prev,
      subdomains: [
        ...prev.subdomains,
        { id: `sub-${Date.now()}`, name, documentRoot, sslStatus: 'Valid', sslValid: true },
      ],
      activityLogs: [
        { id: `act-${Date.now()}`, event: 'Subdomain created', target: name, time: 'Just now' },
        ...prev.activityLogs.slice(0, 14),
      ],
    }));
  }, []);

  const addAlias = useCallback((alias: string, target: string) => {
    setState((prev) => ({
      ...prev,
      aliases: [...prev.aliases, { id: `al-${Date.now()}`, alias, target, status: 'Active' }],
    }));
  }, []);

  const addRedirect = useCallback(
    (source: string, destination: string, code: '301 Permanent' | '302 Temporary') => {
      setState((prev) => ({
        ...prev,
        redirects: [...prev.redirects, { id: `red-${Date.now()}`, source, destination, code }],
      }));
    },
    []
  );

  const addDnsRecord = useCallback((rec: Omit<DnsRecord, 'id'>) => {
    setState((prev) => ({
      ...prev,
      dnsRecords: [...prev.dnsRecords, { ...rec, id: `dns-${Date.now()}` }],
      activityLogs: [
        { id: `act-${Date.now()}`, event: `DNS ${rec.type} record added`, target: rec.domain, time: 'Just now' },
        ...prev.activityLogs.slice(0, 14),
      ],
    }));
  }, []);

  const deleteDnsRecord = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      dnsRecords: prev.dnsRecords.filter((r) => r.id !== id),
    }));
  }, []);

  const addDatabase = useCallback((db: Omit<DatabaseItem, 'id'>) => {
    setState((prev) => ({
      ...prev,
      databases: [...prev.databases, { ...db, id: `db-${Date.now()}` }],
      activityLogs: [
        { id: `act-${Date.now()}`, event: 'Database created', target: db.name, time: 'Just now' },
        ...prev.activityLogs.slice(0, 14),
      ],
    }));
  }, []);

  const addDatabaseUser = useCallback((user: Omit<DatabaseUser, 'id'>) => {
    setState((prev) => ({
      ...prev,
      dbUsers: [...prev.dbUsers, { ...user, id: `dbu-${Date.now()}` }],
    }));
  }, []);

  const updateDatabaseUser = useCallback((id: string, privileges: string) => {
    setState((prev) => ({
      ...prev,
      dbUsers: prev.dbUsers.map((u) => (u.id === id ? { ...u, privileges } : u)),
    }));
  }, []);

  const addRemoteIp = useCallback((ip: string, label: string) => {
    setState((prev) => ({
      ...prev,
      remoteIps: [...prev.remoteIps, { id: `rip-${Date.now()}`, ip, label: label || 'Trusted Host' }],
    }));
  }, []);

  const removeRemoteIp = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      remoteIps: prev.remoteIps.filter((r) => r.id !== id),
    }));
  }, []);

  const addEmailAccount = useCallback((email: Omit<EmailAccount, 'id'>) => {
    setState((prev) => ({
      ...prev,
      emails: [...prev.emails, { ...email, id: `em-${Date.now()}` }],
      activityLogs: [
        { id: `act-${Date.now()}`, event: 'New email account created', target: email.address, time: 'Just now' },
        ...prev.activityLogs.slice(0, 14),
      ],
    }));
  }, []);

  const addForwarder = useCallback((from: string, to: string) => {
    setState((prev) => ({
      ...prev,
      forwarders: [...prev.forwarders, { id: `fwd-${Date.now()}`, from, to, active: true }],
    }));
  }, []);

  const toggleForwarder = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      forwarders: prev.forwarders.map((f) => (f.id === id ? { ...f, active: !f.active } : f)),
    }));
  }, []);

  const addAutoresponder = useCallback((email: string, subject: string, body: string) => {
    setState((prev) => ({
      ...prev,
      autoresponders: [
        ...prev.autoresponders,
        { id: `ar-${Date.now()}`, email, subject, body, active: true },
      ],
    }));
  }, []);

  const setSpamScore = useCallback((score: number) => {
    setState((prev) => ({ ...prev, spamFilterScore: score }));
  }, []);

  const installApp = useCallback((app: Omit<InstalledApp, 'id'>) => {
    setState((prev) => ({
      ...prev,
      apps: [{ ...app, id: `app-${Date.now()}` }, ...prev.apps],
      activityLogs: [
        { id: `act-${Date.now()}`, event: `Installed ${app.name}`, target: app.domain, time: 'Just now' },
        ...prev.activityLogs.slice(0, 14),
      ],
    }));
  }, []);

  const deployGitRepo = useCallback((id: string) => {
    const newHash = Math.random().toString(16).substring(2, 9);
    setState((prev) => ({
      ...prev,
      gitRepos: prev.gitRepos.map((g) =>
        g.id === id ? { ...g, commitHash: newHash, lastDeploy: 'Just now' } : g
      ),
      activityLogs: [
        { id: `act-${Date.now()}`, event: `Git deployed (${newHash})`, target: 'garudapay-api', time: 'Just now' },
        ...prev.activityLogs.slice(0, 14),
      ],
    }));
  }, []);

  const cloneGitRepo = useCallback((name: string, repoUrl: string, branch: string) => {
    setState((prev) => ({
      ...prev,
      gitRepos: [
        ...prev.gitRepos,
        {
          id: `git-${Date.now()}`,
          name,
          repoUrl,
          branch,
          commitHash: Math.random().toString(16).substring(2, 9),
          lastDeploy: 'Just now',
        },
      ],
    }));
  }, []);

  const addBlockedIp = useCallback((cidr: string, reason: string) => {
    setState((prev) => ({
      ...prev,
      blockedIps: [{ id: `bip-${Date.now()}`, cidr, reason: reason || 'Manual rule', addedAt: 'Just now' }, ...prev.blockedIps],
      securityLogs: [
        { id: `sec-${Date.now()}`, event: `Blocked IP rule added (${cidr})`, sourceIp: cidr, time: 'Just now' },
        ...prev.securityLogs,
      ],
    }));
  }, []);

  const removeBlockedIp = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      blockedIps: prev.blockedIps.filter((b) => b.id !== id),
    }));
  }, []);

  const addSshKey = useCallback((label: string, publicKey: string) => {
    const fingerprint = 'SHA256:' + btoa(publicKey.slice(0, 18)).replace(/=/g, '').slice(0, 22);
    setState((prev) => ({
      ...prev,
      sshKeys: [...prev.sshKeys, { id: `ssh-${Date.now()}`, label, publicKey, fingerprint }],
      securityLogs: [
        { id: `sec-${Date.now()}`, event: `SSH key added (${label})`, sourceIp: '182.253.140.12', time: 'Just now' },
        ...prev.securityLogs,
      ],
    }));
  }, []);

  const removeSshKey = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      sshKeys: prev.sshKeys.filter((k) => k.id !== id),
    }));
  }, []);

  const generateApiToken = useCallback((name: string, scope: string) => {
    const secret = `cp_live_${Math.random().toString(36).slice(2, 10)}${Math.random().toString(36).slice(2, 10)}`;
    setState((prev) => ({
      ...prev,
      apiTokens: [
        ...prev.apiTokens,
        {
          id: `tok-${Date.now()}`,
          name,
          scope,
          prefix: `${secret.slice(0, 12)}...`,
          createdAt: 'Just now',
        },
      ],
      securityLogs: [
        { id: `sec-${Date.now()}`, event: `API token generated (${name})`, sourceIp: '182.253.140.12', time: 'Just now' },
        ...prev.securityLogs,
      ],
    }));
    return secret;
  }, []);

  const revokeApiToken = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      apiTokens: prev.apiTokens.filter((t) => t.id !== id),
    }));
  }, []);

  const toggleTwoFa = useCallback(() => {
    setState((prev) => ({
      ...prev,
      securitySettings: { ...prev.securitySettings, twoFaEnabled: !prev.securitySettings.twoFaEnabled },
    }));
  }, []);

  const toggleWaf = useCallback((mode: string) => {
    setState((prev) => ({
      ...prev,
      securitySettings: { ...prev.securitySettings, wafMode: mode, wafEnabled: mode !== 'Off' },
    }));
  }, []);

  const createBackup = useCallback((scope: string, note: string) => {
    const dateSlug = new Date().toISOString().slice(0, 10);
    const filename = `backup-${dateSlug}-${Math.floor(100 + Math.random() * 900)}.tar.gz`;
    setState((prev) => ({
      ...prev,
      backupSchedule: { ...prev.backupSchedule, lastBackup: 'Just now' },
      backups: [
        {
          id: `bk-${Date.now()}`,
          filename,
          type: `Manual (${scope})`,
          size: scope.includes('Databases') && !scope.includes('Full') ? '618 MB' : '4.2 GB',
          status: 'Completed',
          createdAt: 'Just now',
          note,
        },
        ...prev.backups,
      ],
      activityLogs: [
        { id: `act-${Date.now()}`, event: 'Manual backup completed', target: filename, time: 'Just now' },
        ...prev.activityLogs.slice(0, 14),
      ],
    }));
  }, []);

  const restoreBackup = useCallback((backup: BackupItem) => {
    setState((prev) => ({
      ...prev,
      activityLogs: [
        { id: `act-${Date.now()}`, event: 'Snapshot restored', target: backup.filename, time: 'Just now' },
        ...prev.activityLogs.slice(0, 14),
      ],
    }));
  }, []);

  const updateBackupSchedule = useCallback((frequency: string, retention: string) => {
    setState((prev) => ({
      ...prev,
      backupSchedule: { ...prev.backupSchedule, frequency, retention },
    }));
  }, []);

  const addCronJob = useCallback((job: Omit<CronJob, 'id'>) => {
    setState((prev) => ({
      ...prev,
      cronJobs: [...prev.cronJobs, { ...job, id: `cr-${Date.now()}` }],
    }));
  }, []);

  const deleteCronJob = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      cronJobs: prev.cronJobs.filter((c) => c.id !== id),
    }));
  }, []);

  const updatePhpIni = useCallback(
    (memoryLimit: string, uploadMaxFilesize: string, maxExecutionTime: string) => {
      setState((prev) => ({
        ...prev,
        phpIni: { memoryLimit, uploadMaxFilesize, maxExecutionTime },
      }));
    },
    []
  );

  const updateErrorPages = useCallback((domain: string, code404: string, code500: string) => {
    setState((prev) => ({
      ...prev,
      errorPages: {
        ...prev.errorPages,
        [domain]: { code404, code500 },
      },
    }));
  }, []);

  const addMimeType = useCallback((extension: string, mimeType: string) => {
    setState((prev) => ({
      ...prev,
      mimeTypes: [...prev.mimeTypes, { id: `mt-${Date.now()}`, extension, mimeType }],
    }));
  }, []);

  const deleteMimeType = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      mimeTypes: prev.mimeTypes.filter((m) => m.id !== id),
    }));
  }, []);

  const addFtpAccount = useCallback((acc: Omit<FtpAccount, 'id'>) => {
    setState((prev) => ({
      ...prev,
      ftpAccounts: [...prev.ftpAccounts, { ...acc, id: `ftp-${Date.now()}` }],
    }));
  }, []);

  const deleteFtpAccount = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      ftpAccounts: prev.ftpAccounts.filter((f) => f.id !== id),
    }));
  }, []);

  const updateProfile = useCallback((name: string, email: string) => {
    const parts = name.trim().split(/\s+/);
    const initials =
      parts.length >= 2
        ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
        : name.slice(0, 2).toUpperCase();
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, name, email, initials },
    }));
  }, []);

  const updateNotificationPrefs = useCallback(
    (patch: Partial<CloudPanelState['notificationPrefs']>) => {
      setState((prev) => ({
        ...prev,
        notificationPrefs: { ...prev.notificationPrefs, ...patch },
      }));
    },
    []
  );

  const inviteTeamMember = useCallback(
    (name: string, email: string, role: 'Developer' | 'Viewer') => {
      setState((prev) => ({
        ...prev,
        teamMembers: [...prev.teamMembers, { id: `tm-${Date.now()}`, name, email, role, twoFa: false }],
      }));
    },
    []
  );

  const submitTicket = useCallback((subject: string, priority: string, message: string) => {
    const ticket: SupportTicket = {
      id: `t-${Date.now()}`,
      number: `#${4822 + Math.floor(Math.random() * 50)}`,
      subject,
      priority,
      status: 'Open',
      updatedAt: 'Opened just now',
      message,
    };
    setState((prev) => ({
      ...prev,
      tickets: [ticket, ...prev.tickets],
    }));
    return ticket;
  }, []);

  const markNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  return (
    <CloudPanelContext.Provider
      value={{
        state,
        activePage,
        setActivePage,
        domainsTab,
        setDomainsTab,
        pendingAction,
        setPendingAction,
        navigateWithAction,
        toastMessage,
        showToast,
        t,
        toggleTheme,
        toggleLanguage,
        setLanguage,
        logActivity,
        addWebsite,
        updateWebsite,
        deleteWebsite,
        renewStagingSsl,
        addFileItem,
        updateFileItem,
        deleteFileItems,
        addDomain,
        addSubdomain,
        addAlias,
        addRedirect,
        addDnsRecord,
        deleteDnsRecord,
        addDatabase,
        addDatabaseUser,
        updateDatabaseUser,
        addRemoteIp,
        removeRemoteIp,
        addEmailAccount,
        addForwarder,
        toggleForwarder,
        addAutoresponder,
        setSpamScore,
        installApp,
        deployGitRepo,
        cloneGitRepo,
        addBlockedIp,
        removeBlockedIp,
        addSshKey,
        removeSshKey,
        generateApiToken,
        revokeApiToken,
        toggleTwoFa,
        toggleWaf,
        createBackup,
        restoreBackup,
        updateBackupSchedule,
        addCronJob,
        deleteCronJob,
        updatePhpIni,
        updateErrorPages,
        addMimeType,
        deleteMimeType,
        addFtpAccount,
        deleteFtpAccount,
        updateProfile,
        updateNotificationPrefs,
        inviteTeamMember,
        submitTicket,
        markNotificationsRead,
        signedOut,
        setSignedOut,
      }}
    >
      {children}
    </CloudPanelContext.Provider>
  );
};

export const useCloudPanel = (): CloudPanelContextValue => {
  const ctx = useContext(CloudPanelContext);
  if (!ctx) throw new Error('useCloudPanel must be used within CloudPanelProvider');
  return ctx;
};

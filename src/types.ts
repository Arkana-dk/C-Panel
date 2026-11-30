export type PageId =
  | 'dashboard'
  | 'websites'
  | 'files'
  | 'domains'
  | 'databases'
  | 'email'
  | 'applications'
  | 'security'
  | 'backups'
  | 'analytics'
  | 'advanced'
  | 'settings'
  | 'help';

export type DomainsTab = 'domains' | 'subdomains' | 'aliases' | 'redirects' | 'dns';

export type WebsiteStatus = 'Active' | 'Maintenance';

export interface Website {
  id: string;
  name: string;
  domain: string;
  status: WebsiteStatus;
  sslStatus: string;
  sslValid: boolean;
  sslAutoRenew: boolean;
  runtime: string;
  documentRoot: string;
  storageGb: number;
}

export interface FileItem {
  id: string;
  name: string;
  path: string; // parent directory path e.g. '/home/raka/nusantaratech.id/public_html'
  isFolder: boolean;
  size: string;
  type: string;
  permissions: string;
  modified: string;
  content?: string;
}

export interface DomainItem {
  id: string;
  name: string;
  isPrimary?: boolean;
  documentRoot: string;
  sslStatus: string;
  sslValid: boolean;
}

export interface SubdomainItem {
  id: string;
  name: string;
  documentRoot: string;
  sslStatus: string;
  sslValid: boolean;
}

export interface AliasItem {
  id: string;
  alias: string;
  target: string;
  status: 'Active' | 'Paused';
}

export interface RedirectItem {
  id: string;
  source: string;
  destination: string;
  code: '301 Permanent' | '302 Temporary';
}

export interface DnsRecord {
  id: string;
  domain: string;
  type: 'A' | 'AAAA' | 'CNAME' | 'MX' | 'TXT';
  name: string;
  value: string;
  ttl: number;
}

export interface DatabaseItem {
  id: string;
  name: string;
  assignedUsers: string;
  collation: string;
  sizeLabel: string;
}

export interface DatabaseUser {
  id: string;
  username: string;
  database: string;
  privileges: string;
}

export interface RemoteIpItem {
  id: string;
  ip: string;
  label: string;
}

export interface EmailAccount {
  id: string;
  address: string;
  usedGb: number;
  quotaGb: number;
  status: 'Active' | 'Suspended';
}

export interface EmailForwarder {
  id: string;
  from: string;
  to: string;
  active: boolean;
}

export interface Autoresponder {
  id: string;
  email: string;
  subject: string;
  body: string;
  active: boolean;
}

export interface InstalledApp {
  id: string;
  name: string;
  domain: string;
  runtime: string;
  status: 'Running' | 'Stopped';
}

export interface GitRepo {
  id: string;
  name: string;
  branch: string;
  commitHash: string;
  lastDeploy: string;
  repoUrl: string;
}

export interface BlockedIp {
  id: string;
  cidr: string;
  reason: string;
  addedAt: string;
}

export interface SshKey {
  id: string;
  label: string;
  fingerprint: string;
  publicKey: string;
}

export interface ApiToken {
  id: string;
  name: string;
  scope: string;
  prefix: string;
  createdAt: string;
}

export interface BackupItem {
  id: string;
  filename: string;
  type: string;
  size: string;
  status: 'Completed' | 'In Progress';
  createdAt: string;
  note?: string;
}

export interface CronJob {
  id: string;
  schedule: string;
  command: string;
  enabled: boolean;
}

export interface MimeTypeItem {
  id: string;
  extension: string;
  mimeType: string;
}

export interface FtpAccount {
  id: string;
  username: string;
  homeDir: string;
  protocol: 'SFTP' | 'FTP';
}

export interface ActivityLog {
  id: string;
  event: string;
  target: string;
  time: string;
}

export interface SecurityLog {
  id: string;
  event: string;
  sourceIp: string;
  time: string;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: 'Owner' | 'Developer' | 'Viewer';
  twoFa: boolean;
}

export interface SupportTicket {
  id: string;
  number: string;
  subject: string;
  priority: string;
  status: 'Open' | 'Resolved';
  updatedAt: string;
  message: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  severity: 'warning' | 'success' | 'info';
  read: boolean;
  targetPage?: PageId;
}

export interface CloudPanelState {
  theme: 'light' | 'dark';
  lang: 'en' | 'id';
  profile: {
    name: string;
    email: string;
    initials: string;
    plan: string;
    nodeName: string;
    nodeIp: string;
    uptime: string;
  };
  notificationPrefs: {
    sslExpiry: boolean;
    diskWarning: boolean;
    dailyBackup: boolean;
  };
  securitySettings: {
    twoFaEnabled: boolean;
    wafEnabled: boolean;
    wafMode: string;
    sshKeyOnly: boolean;
  };
  spamFilterScore: number;
  phpIni: {
    memoryLimit: string;
    uploadMaxFilesize: string;
    maxExecutionTime: string;
  };
  errorPages: Record<string, { code404: string; code500: string }>;
  backupSchedule: {
    frequency: string;
    retention: string;
    lastBackup: string;
  };
  websites: Website[];
  files: FileItem[];
  domains: DomainItem[];
  subdomains: SubdomainItem[];
  aliases: AliasItem[];
  redirects: RedirectItem[];
  dnsRecords: DnsRecord[];
  databases: DatabaseItem[];
  dbUsers: DatabaseUser[];
  remoteIps: RemoteIpItem[];
  emails: EmailAccount[];
  forwarders: EmailForwarder[];
  autoresponders: Autoresponder[];
  apps: InstalledApp[];
  gitRepos: GitRepo[];
  blockedIps: BlockedIp[];
  sshKeys: SshKey[];
  apiTokens: ApiToken[];
  backups: BackupItem[];
  cronJobs: CronJob[];
  mimeTypes: MimeTypeItem[];
  ftpAccounts: FtpAccount[];
  activityLogs: ActivityLog[];
  securityLogs: SecurityLog[];
  teamMembers: TeamMember[];
  tickets: SupportTicket[];
  notifications: NotificationItem[];
}

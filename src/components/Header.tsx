import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useCloudPanel } from '../context/CloudPanelContext';
import { PageId } from '../types';
import { Icon } from './Icon';

interface HeaderProps {
  onOpenMobileMenu: () => void;
}

interface SearchResult {
  id: string;
  label: string;
  sublabel: string;
  icon: string;
  page: PageId;
}

export const Header: React.FC<HeaderProps> = ({ onOpenMobileMenu }) => {
  const {
    state,
    setActivePage,
    toggleTheme,
    toggleLanguage,
    markNotificationsRead,
    setSignedOut,
  } = useCloudPanel();

  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const searchResults = useMemo<SearchResult[]>(() => {
    const q = searchQuery.trim().toLowerCase();
    const basePages: SearchResult[] = [
      { id: 'p-dash', label: 'Dashboard Overview', sublabel: 'Server telemetry & quick actions', icon: 'dashboard', page: 'dashboard' },
      { id: 'p-web', label: 'Websites Management', sublabel: `${state.websites.length} hosted websites`, icon: 'language', page: 'websites' },
      { id: 'p-files', label: 'File Manager (/public_html)', sublabel: 'Browse & edit server files', icon: 'folder_open', page: 'files' },
      { id: 'p-dom', label: 'Domains & DNS Zone Editor', sublabel: `${state.domains.length} primary domains`, icon: 'public', page: 'domains' },
      { id: 'p-db', label: 'Databases (MariaDB)', sublabel: `${state.databases.length} databases`, icon: 'database', page: 'databases' },
      { id: 'p-email', label: 'Email Accounts', sublabel: `${state.emails.length} mailboxes`, icon: 'mail', page: 'email' },
      { id: 'p-apps', label: 'Applications & Git', sublabel: 'WordPress, Node.js, PHP', icon: 'apps', page: 'applications' },
      { id: 'p-sec', label: 'Security Center', sublabel: 'SSL/TLS, 2FA, WAF, SSH', icon: 'shield', page: 'security' },
      { id: 'p-bk', label: 'Backup & Restore', sublabel: `${state.backups.length} snapshots`, icon: 'backup', page: 'backups' },
      { id: 'p-ana', label: 'Analytics & Monitoring', sublabel: 'Traffic & server logs', icon: 'analytics', page: 'analytics' },
      { id: 'p-adv', label: 'Advanced Tools', sublabel: 'Web Terminal, Cron, php.ini', icon: 'terminal', page: 'advanced' },
      { id: 'p-set', label: 'Account Settings', sublabel: 'Profile, password & team', icon: 'settings', page: 'settings' },
      { id: 'p-help', label: 'Help & Support', sublabel: 'Guides & support tickets', icon: 'help', page: 'help' },
    ];

    if (!q) {
      return basePages.slice(0, 4);
    }

    const dynamicItems: SearchResult[] = [
      ...state.websites.map((w) => ({
        id: w.id,
        label: w.name,
        sublabel: `${w.domain} • ${w.runtime}`,
        icon: 'language',
        page: 'websites' as PageId,
      })),
      ...state.databases.map((d) => ({
        id: d.id,
        label: d.name,
        sublabel: `Database • ${d.sizeLabel}`,
        icon: 'database',
        page: 'databases' as PageId,
      })),
      ...state.emails.map((e) => ({
        id: e.id,
        label: e.address,
        sublabel: 'Email Account',
        icon: 'mail',
        page: 'email' as PageId,
      })),
    ];

    return [...basePages, ...dynamicItems]
      .filter(
        (item) =>
          item.label.toLowerCase().includes(q) ||
          item.sublabel.toLowerCase().includes(q)
      )
      .slice(0, 7);
  }, [searchQuery, state.websites, state.databases, state.emails, state.domains.length, state.backups.length]);

  const unreadCount = state.notifications.filter((n) => !n.read).length;

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-20 h-16 px-4 md:px-6 bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-4"
    >
      <div className="flex items-center gap-3 flex-1 max-w-xl">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
        >
          <Icon name="menu" className="text-[22px]" />
        </button>

        {/* Global Search */}
        <div className="relative flex-1">
          <Icon
            name="search"
            className="text-[18px] text-light-outline dark:text-dark-outline absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
          />
          <input
            ref={searchInputRef}
            type="search"
            value={searchQuery}
            onFocus={() => setSearchOpen(true)}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setSearchOpen(true);
            }}
            placeholder="Search websites, domains, files, or tools (⌘K)..."
            className="w-full pl-9 pr-12 py-1.5 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline dark:placeholder:text-dark-outline focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent"
          />
          <span className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant text-label-sm text-light-outline dark:text-dark-outline font-mono absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none">
            ⌘K
          </span>

          {searchOpen && (
            <div className="absolute left-0 right-0 mt-1.5 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant shadow-lg p-2 z-50">
              <p className="px-2 py-1 text-label-sm text-light-outline dark:text-dark-outline uppercase">
                {searchQuery.trim() ? 'Search Results' : 'Quick Jump'}
              </p>
              {searchResults.length === 0 ? (
                <p className="px-2.5 py-3 text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  No matching resources found for &ldquo;{searchQuery}&rdquo;.
                </p>
              ) : (
                searchResults.map((res) => (
                  <button
                    key={res.id}
                    type="button"
                    onClick={() => {
                      setActivePage(res.page);
                      setSearchOpen(false);
                      setSearchQuery('');
                    }}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-sm hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container text-left transition-colors"
                  >
                    <Icon
                      name={res.icon}
                      className="text-[18px] text-light-primary dark:text-dark-primary shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-body-md text-light-on-surface dark:text-dark-on-surface truncate">
                        {res.label}
                      </p>
                      <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                        {res.sublabel}
                      </p>
                    </div>
                  </button>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* Header Utilities */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Language Toggle */}
        <button
          type="button"
          onClick={toggleLanguage}
          aria-label="Switch language"
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container text-label-md text-light-on-surface dark:text-dark-on-surface transition-colors whitespace-nowrap"
        >
          <Icon name="translate" className="text-[16px]" />
          <span>{state.lang.toUpperCase()}</span>
        </button>

        {/* Theme Toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle light and dark mode"
          className="inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant transition-colors"
        >
          <Icon name={state.theme === 'dark' ? 'light_mode' : 'dark_mode'} className="text-[18px]" />
        </button>

        {/* Notification Center */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setProfileOpen(false);
              setNotifOpen((v) => !v);
            }}
            aria-label="Notifications"
            className="relative inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant transition-colors"
          >
            <Icon name="notifications" className="text-[18px]" />
            {unreadCount > 0 && (
              <span
                role="status"
                aria-label="Unread alerts"
                className="w-2 h-2 rounded-full bg-warning absolute top-1.5 right-1.5"
              />
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant shadow-lg z-50">
              <div className="px-4 py-3 border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                    Notifications
                  </span>
                  <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-light-primary-container text-light-on-primary text-label-sm tabular-nums">
                    {unreadCount}
                  </span>
                </div>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markNotificationsRead}
                    className="text-label-sm text-light-primary dark:text-dark-primary hover:underline"
                  >
                    Mark read
                  </button>
                )}
              </div>
              <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                {state.notifications.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => {
                      if (n.targetPage) setActivePage(n.targetPage);
                      setNotifOpen(false);
                    }}
                    className="w-full p-3.5 flex items-start gap-3 text-left hover:bg-light-surface-container-low/60 dark:hover:bg-dark-surface-container/60 transition-colors"
                  >
                    <Icon
                      name={n.severity === 'warning' ? 'warning' : 'check_circle'}
                      className={`text-[18px] shrink-0 mt-0.5 ${
                        n.severity === 'warning' ? 'text-warning' : 'text-success'
                      }`}
                    />
                    <div>
                      <p className="text-body-sm font-medium text-light-on-surface dark:text-dark-on-surface">
                        {n.title}
                      </p>
                      <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {n.detail}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User Profile Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setNotifOpen(false);
              setProfileOpen((v) => !v);
            }}
            className="inline-flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors whitespace-nowrap"
          >
            <div className="w-7 h-7 rounded-full bg-light-primary-container text-light-on-primary flex items-center justify-center text-label-sm font-semibold">
              {state.profile.initials}
            </div>
            <span className="hidden md:inline text-label-lg text-light-on-surface dark:text-dark-on-surface">
              {state.profile.name}
            </span>
            <Icon
              name="expand_more"
              className="text-[16px] text-light-on-surface-variant dark:text-dark-on-surface-variant"
            />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-56 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant shadow-lg z-50 p-1.5">
              <div className="px-3 py-2 border-b border-light-outline-variant dark:border-dark-outline-variant mb-1">
                <p className="text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                  {state.profile.name}
                </p>
                <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                  {state.profile.email}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActivePage('settings');
                  setProfileOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-sm text-body-md text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container text-left"
              >
                <Icon name="person" className="text-[18px]" />
                <span>Profile &amp; Security</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  setSignedOut(true);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-sm text-body-md text-light-error dark:text-dark-error hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container text-left"
              >
                <Icon name="logout" className="text-[18px]" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

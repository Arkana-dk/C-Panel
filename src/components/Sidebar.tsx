import React, { useState } from 'react';
import { useCloudPanel } from '../context/CloudPanelContext';
import { PageId } from '../types';
import { Icon } from './Icon';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, onCloseMobile }) => {
  const { state, activePage, setActivePage, setDomainsTab, navigateWithAction, t } = useCloudPanel();
  const [collapsed, setCollapsed] = useState(false);
  const [domainsExpanded, setDomainsExpanded] = useState(false);
  const [securityExpanded, setSecurityExpanded] = useState(false);

  const go = (page: PageId) => {
    setActivePage(page);
    onCloseMobile();
  };

  const navLinkClass = (isActive: boolean) =>
    `flex items-center gap-3 px-3 py-2 rounded-sm text-label-lg transition-colors whitespace-nowrap ${
      isActive
        ? 'bg-light-primary-container/10 dark:bg-dark-primary-container/20 text-light-primary dark:text-dark-primary font-medium'
        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
    }`;

  return (
    <>
      {mobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen ${
          collapsed ? 'lg:w-16 w-64' : 'w-64'
        } bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-r border-light-outline-variant dark:border-dark-outline-variant flex flex-col justify-between transition-all duration-200 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } shrink-0`}
      >
        <div className="flex flex-col min-h-0 flex-1">
          {/* Brand Header */}
          <div className="h-16 px-4 border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-2 shrink-0">
            <button
              type="button"
              onClick={() => go('dashboard')}
              className="flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded text-left"
            >
              <div className="w-8 h-8 rounded bg-light-primary-container text-light-on-primary flex items-center justify-center shrink-0">
                <Icon name="dns" className="text-[20px]" />
              </div>
              {!collapsed && (
                <span className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
                  CloudPanel
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="hidden lg:inline-flex items-center justify-center w-8 h-8 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors shrink-0"
            >
              <Icon name="dock_to_left" className="text-[18px]" />
            </button>
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation"
              className="lg:hidden inline-flex items-center justify-center w-8 h-8 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low"
            >
              <Icon name="close" className="text-[20px]" />
            </button>
          </div>

          {/* Navigation Categories */}
          <nav aria-label="Main navigation" className="p-3 flex flex-col gap-6 overflow-y-auto flex-1">
            {/* OVERVIEW */}
            <div className="flex flex-col gap-1">
              {!collapsed && (
                <span className="px-3 text-label-sm uppercase text-light-outline dark:text-dark-outline">
                  {t('nav.overview')}
                </span>
              )}
              <button
                type="button"
                onClick={() => go('dashboard')}
                aria-current={activePage === 'dashboard' ? 'page' : undefined}
                title={t('nav.dashboard')}
                className={navLinkClass(activePage === 'dashboard')}
              >
                <Icon name="dashboard" className="text-[20px] shrink-0" />
                {!collapsed && <span>{t('nav.dashboard')}</span>}
              </button>
            </div>

            {/* HOSTING MANAGEMENT */}
            <div className="flex flex-col gap-1">
              {!collapsed && (
                <span className="px-3 text-label-sm uppercase text-light-outline dark:text-dark-outline">
                  {t('nav.hosting')}
                </span>
              )}
              <button
                type="button"
                onClick={() => go('websites')}
                aria-current={activePage === 'websites' ? 'page' : undefined}
                title={t('nav.websites')}
                className={navLinkClass(activePage === 'websites')}
              >
                <Icon name="language" className="text-[20px] shrink-0" />
                {!collapsed && <span>{t('nav.websites')}</span>}
              </button>
              <button
                type="button"
                onClick={() => go('files')}
                aria-current={activePage === 'files' ? 'page' : undefined}
                title={t('nav.files')}
                className={navLinkClass(activePage === 'files')}
              >
                <Icon name="folder_open" className="text-[20px] shrink-0" />
                {!collapsed && <span>{t('nav.files')}</span>}
              </button>

              {/* Expandable Domains Submenu */}
              <div>
                <div className="flex items-center">
                  <button
                    type="button"
                    onClick={() => {
                      if (collapsed) {
                        go('domains');
                      } else {
                        setDomainsExpanded((v) => !v);
                        go('domains');
                      }
                    }}
                    aria-expanded={domainsExpanded}
                    title={t('nav.domains')}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-sm text-label-lg transition-colors whitespace-nowrap ${
                      activePage === 'domains'
                        ? 'bg-light-primary-container/10 dark:bg-dark-primary-container/20 text-light-primary dark:text-dark-primary font-medium'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon name="public" className="text-[20px] shrink-0" />
                      {!collapsed && <span>{t('nav.domains')}</span>}
                    </span>
                    {!collapsed && (
                      <Icon
                        name="expand_more"
                        className={`text-[18px] transition-transform ${domainsExpanded ? 'rotate-180' : ''}`}
                      />
                    )}
                  </button>
                </div>
                {!collapsed && domainsExpanded && (
                  <div className="pl-9 pr-2 py-1 flex flex-col gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setDomainsTab('domains');
                        go('domains');
                      }}
                      className="text-left px-2 py-1.5 rounded-sm text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
                    >
                      All Domains
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDomainsTab('dns');
                        go('domains');
                      }}
                      className="text-left px-2 py-1.5 rounded-sm text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
                    >
                      DNS Zone Editor
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDomainsTab('redirects');
                        go('domains');
                      }}
                      className="text-left px-2 py-1.5 rounded-sm text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
                    >
                      Redirects
                    </button>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => go('databases')}
                aria-current={activePage === 'databases' ? 'page' : undefined}
                title={t('nav.databases')}
                className={navLinkClass(activePage === 'databases')}
              >
                <Icon name="database" className="text-[20px] shrink-0" />
                {!collapsed && <span>{t('nav.databases')}</span>}
              </button>
              <button
                type="button"
                onClick={() => go('email')}
                aria-current={activePage === 'email' ? 'page' : undefined}
                title={t('nav.email')}
                className={navLinkClass(activePage === 'email')}
              >
                <Icon name="mail" className="text-[20px] shrink-0" />
                {!collapsed && <span>{t('nav.email')}</span>}
              </button>
            </div>

            {/* TOOLS & SECURITY */}
            <div className="flex flex-col gap-1">
              {!collapsed && (
                <span className="px-3 text-label-sm uppercase text-light-outline dark:text-dark-outline">
                  {t('nav.tools')}
                </span>
              )}
              <button
                type="button"
                onClick={() => go('applications')}
                aria-current={activePage === 'applications' ? 'page' : undefined}
                title={t('nav.apps')}
                className={navLinkClass(activePage === 'applications')}
              >
                <Icon name="apps" className="text-[20px] shrink-0" />
                {!collapsed && <span>{t('nav.apps')}</span>}
              </button>

              {/* Expandable Security Submenu */}
              <div>
                <button
                  type="button"
                  onClick={() => {
                    if (collapsed) {
                      go('security');
                    } else {
                      setSecurityExpanded((v) => !v);
                      go('security');
                    }
                  }}
                  aria-expanded={securityExpanded}
                  title={t('nav.security')}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-sm text-label-lg transition-colors whitespace-nowrap ${
                    activePage === 'security'
                      ? 'bg-light-primary-container/10 dark:bg-dark-primary-container/20 text-light-primary dark:text-dark-primary font-medium'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon name="shield" className="text-[20px] shrink-0" />
                    {!collapsed && <span>{t('nav.security')}</span>}
                  </span>
                  {!collapsed && (
                    <Icon
                      name="expand_more"
                      className={`text-[18px] transition-transform ${securityExpanded ? 'rotate-180' : ''}`}
                    />
                  )}
                </button>
                {!collapsed && securityExpanded && (
                  <div className="pl-9 pr-2 py-1 flex flex-col gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        navigateWithAction('security', 'ssl-modal');
                        onCloseMobile();
                      }}
                      className="text-left px-2 py-1.5 rounded-sm text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
                    >
                      SSL/TLS Certificates
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        navigateWithAction('security', '2fa-modal');
                        onCloseMobile();
                      }}
                      className="text-left px-2 py-1.5 rounded-sm text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
                    >
                      Two-Factor Auth
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        navigateWithAction('security', 'ip-modal');
                        onCloseMobile();
                      }}
                      className="text-left px-2 py-1.5 rounded-sm text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
                    >
                      IP Blocker &amp; SSH
                    </button>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => go('backups')}
                aria-current={activePage === 'backups' ? 'page' : undefined}
                title={t('nav.backups')}
                className={navLinkClass(activePage === 'backups')}
              >
                <Icon name="backup" className="text-[20px] shrink-0" />
                {!collapsed && <span>{t('nav.backups')}</span>}
              </button>
              <button
                type="button"
                onClick={() => go('analytics')}
                aria-current={activePage === 'analytics' ? 'page' : undefined}
                title={t('nav.analytics')}
                className={navLinkClass(activePage === 'analytics')}
              >
                <Icon name="analytics" className="text-[20px] shrink-0" />
                {!collapsed && <span>{t('nav.analytics')}</span>}
              </button>
              <button
                type="button"
                onClick={() => go('advanced')}
                aria-current={activePage === 'advanced' ? 'page' : undefined}
                title={t('nav.advanced')}
                className={navLinkClass(activePage === 'advanced')}
              >
                <Icon name="terminal" className="text-[20px] shrink-0" />
                {!collapsed && <span>{t('nav.advanced')}</span>}
              </button>
            </div>

            {/* ACCOUNT */}
            <div className="flex flex-col gap-1">
              {!collapsed && (
                <span className="px-3 text-label-sm uppercase text-light-outline dark:text-dark-outline">
                  {t('nav.account')}
                </span>
              )}
              <button
                type="button"
                onClick={() => go('settings')}
                aria-current={activePage === 'settings' ? 'page' : undefined}
                title={t('nav.settings')}
                className={navLinkClass(activePage === 'settings')}
              >
                <Icon name="settings" className="text-[20px] shrink-0" />
                {!collapsed && <span>{t('nav.settings')}</span>}
              </button>
              <button
                type="button"
                onClick={() => go('help')}
                aria-current={activePage === 'help' ? 'page' : undefined}
                title={t('nav.help')}
                className={navLinkClass(activePage === 'help')}
              >
                <Icon name="help" className="text-[20px] shrink-0" />
                {!collapsed && <span>{t('nav.help')}</span>}
              </button>
            </div>
          </nav>
        </div>

        {/* Server Node Status Footer */}
        <div className="p-3 border-t border-light-outline-variant dark:border-dark-outline-variant shrink-0">
          <div className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-2 h-2 rounded-full bg-success shrink-0" aria-hidden="true" />
              {!collapsed && (
                <span className="text-mono-sm font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                  {state.profile.nodeName}
                </span>
              )}
            </div>
            {!collapsed && (
              <span className="text-label-sm text-success tabular-nums">{state.profile.uptime}</span>
            )}
          </div>
        </div>
      </aside>
    </>
  );
};

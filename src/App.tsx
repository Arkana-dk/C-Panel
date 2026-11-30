import React, { useState } from 'react';
import { CloudPanelProvider, useCloudPanel } from './context/CloudPanelContext';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { Icon } from './components/Icon';
import { DashboardPage } from './pages/DashboardPage';
import { WebsitesPage } from './pages/WebsitesPage';
import { FileManagerPage } from './pages/FileManagerPage';
import { DomainsPage } from './pages/DomainsPage';
import { DatabasesPage } from './pages/DatabasesPage';
import { EmailPage } from './pages/EmailPage';
import { ApplicationsPage } from './pages/ApplicationsPage';
import { SecurityPage } from './pages/SecurityPage';
import { BackupsPage } from './pages/BackupsPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { AdvancedToolsPage } from './pages/AdvancedToolsPage';
import { SettingsPage } from './pages/SettingsPage';
import { HelpSupportPage } from './pages/HelpSupportPage';

const CloudPanelShell: React.FC = () => {
  const { state, activePage, toastMessage, signedOut, setSignedOut } = useCloudPanel();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (signedOut) {
    return (
      <div className="min-h-screen bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-6 shadow-lg flex flex-col gap-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded bg-light-primary-container text-light-on-primary flex items-center justify-center shrink-0">
              <Icon name="dns" className="text-[22px]" />
            </div>
            <div>
              <h1 className="font-headline text-headline-md">CloudPanel</h1>
              <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Node {state.profile.nodeName} • {state.profile.nodeIp}
              </p>
            </div>
          </div>
          <div className="p-3.5 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-light-primary-container text-light-on-primary flex items-center justify-center text-label-md font-semibold shrink-0">
              {state.profile.initials}
            </div>
            <div className="min-w-0">
              <p className="text-title-md truncate">{state.profile.name}</p>
              <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                {state.profile.email}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSignedOut(false)}
            className="w-full py-2.5 rounded bg-light-primary-container hover:bg-light-primary text-light-on-primary text-label-lg transition-colors"
          >
            Sign In to CloudPanel
          </button>
        </div>
      </div>
    );
  }

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <DashboardPage />;
      case 'websites':
        return <WebsitesPage />;
      case 'files':
        return <FileManagerPage />;
      case 'domains':
        return <DomainsPage />;
      case 'databases':
        return <DatabasesPage />;
      case 'email':
        return <EmailPage />;
      case 'applications':
        return <ApplicationsPage />;
      case 'security':
        return <SecurityPage />;
      case 'backups':
        return <BackupsPage />;
      case 'analytics':
        return <AnalyticsPage />;
      case 'advanced':
        return <AdvancedToolsPage />;
      case 'settings':
        return <SettingsPage />;
      case 'help':
        return <HelpSupportPage />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <div className="min-h-screen flex bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      <Sidebar mobileOpen={mobileMenuOpen} onCloseMobile={() => setMobileMenuOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0">
        <Header onOpenMobileMenu={() => setMobileMenuOpen(true)} />

        <main className="flex-1 p-4 md:p-6 max-w-[1440px] w-full mx-auto">
          {renderPage()}
        </main>
      </div>

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded bg-light-inverse-surface dark:bg-dark-inverse-surface text-light-inverse-on-surface dark:text-dark-inverse-on-surface text-body-md shadow-lg flex items-center gap-2"
        >
          <Icon name="check_circle" className="text-[18px] text-success" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <CloudPanelProvider>
      <CloudPanelShell />
    </CloudPanelProvider>
  );
}

import React, { useState } from 'react';
import { useCloudPanel } from '../context/CloudPanelContext';
import { Icon } from '../components/Icon';
import { Modal } from '../components/Modal';

const GUIDES = [
  {
    id: 'domains',
    title: 'Connecting Domains',
    summary: 'Point your domain A record and configure SSL/TLS in under 5 minutes.',
    steps: [
      'Log in to your domain registrar and set an A record pointing "@" to 103.145.22.84.',
      'Open Domains in CloudPanel and add your domain with its target document root.',
      'Enable Let\'s Encrypt Auto-Renew under Security Center → SSL/TLS Certificates.',
    ],
  },
  {
    id: 'wordpress',
    title: 'Installing WordPress',
    summary: 'Launch an optimized WordPress 6.7 stack with PHP 8.3 and MariaDB.',
    steps: [
      'Navigate to Applications and click Install WordPress.',
      'Select your domain, site title, and admin email address.',
      'CloudPanel automatically provisions the database, wp-config.php, and Redis object cache.',
    ],
  },
  {
    id: 'email',
    title: 'Setting up Email',
    summary: 'Create mailboxes and verify SPF, DKIM, and DMARC deliverability.',
    steps: [
      'Open Email Accounts and click Create Email Account to assign a mailbox and quota.',
      'Check the SPF / DKIM / DMARC Deliverability panel to confirm DNS records match.',
      'Launch Roundcube Webmail or connect IMAP/SMTP via mail.nusantaratech.id (port 993/465).',
    ],
  },
];

export const HelpSupportPage: React.FC = () => {
  const { state, setActivePage, submitTicket, showToast, t } = useCloudPanel();

  const [ticketOpen, setTicketOpen] = useState(false);
  const [subject, setSubject] = useState('');
  const [priority, setPriority] = useState('Normal');
  const [message, setMessage] = useState('');

  const [guidesOpen, setGuidesOpen] = useState(false);
  const [activeGuideId, setActiveGuideId] = useState('domains');

  const [ticketsHistoryOpen, setTicketsHistoryOpen] = useState(false);

  const latestTicket = state.tickets[0];
  const currentGuide = GUIDES.find((g) => g.id === activeGuideId) || GUIDES[0];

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
          Account
        </button>
        <Icon name="chevron_right" className="text-[16px]" />
        <span className="text-light-on-surface dark:text-dark-on-surface font-medium">
          Help &amp; Support
        </span>
      </nav>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            {t('help.title')}
          </h1>
          <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {t('help.subtitle')}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setTicketOpen(true)}
          className="whitespace-nowrap inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-primary-container hover:bg-light-primary text-light-on-primary text-label-lg shrink-0 transition-colors"
        >
          <Icon name="support_agent" className="text-[18px]" />
          <span>Open Support Ticket</span>
        </button>
      </div>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded p-5 flex flex-col justify-between gap-3">
          <div>
            <h2 className="font-headline text-title-lg">Getting Started Guides</h2>
            <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
              Step-by-step tutorials for connecting domains, installing WordPress, and setting up email.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setGuidesOpen(true)}
            className="self-start text-label-md text-light-primary dark:text-dark-primary hover:underline"
          >
            Read Documentation →
          </button>
        </article>

        <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded p-5 flex flex-col justify-between gap-3">
          <div>
            <h2 className="font-headline text-title-lg">System Status</h2>
            <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
              Singapore ({state.profile.nodeName}) is 100% operational with {state.profile.uptime}{' '}
              30-day uptime.
            </p>
          </div>
          <span className="text-label-md text-success">All Services Healthy</span>
        </article>

        <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded p-5 flex flex-col justify-between gap-3">
          <div>
            <h2 className="font-headline text-title-lg">Recent Tickets</h2>
            <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
              {latestTicket
                ? `${latestTicket.number} — ${latestTicket.subject} (${latestTicket.updatedAt})`
                : 'No recent support tickets.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setTicketsHistoryOpen(true)}
            className="self-start text-label-md text-light-primary dark:text-dark-primary hover:underline"
          >
            View All Tickets ({state.tickets.length}) →
          </button>
        </article>
      </section>

      {/* Open Support Ticket Modal */}
      <Modal
        open={ticketOpen}
        onClose={() => setTicketOpen(false)}
        title="Open Support Ticket"
      >
        <form
          className="p-6 flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!subject.trim() || !message.trim()) return;
            const created = submitTicket(subject.trim(), priority, message.trim());
            setSubject('');
            setPriority('Normal');
            setMessage('');
            setTicketOpen(false);
            showToast(`Support ticket ${created.number} submitted.`);
          }}
        >
          <div className="flex flex-col gap-1.5">
            <label className="text-label-md">Subject</label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. SSL renewal issue on staging"
              required
              className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-label-md">Priority</label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md"
            >
              <option value="Normal">Normal</option>
              <option value="High (Site Down)">High (Site Down)</option>
              <option value="Low (General Question)">Low (General Question)</option>
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-label-md">Message</label>
            <textarea
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Describe what happened..."
              required
              className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md"
            />
          </div>
          <footer className="pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setTicketOpen(false)}
              className="px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-light-primary-container text-light-on-primary text-label-lg"
            >
              Submit Ticket
            </button>
          </footer>
        </form>
      </Modal>

      {/* Documentation Guides Modal */}
      <Modal
        open={guidesOpen}
        onClose={() => setGuidesOpen(false)}
        title="Getting Started Guides"
        maxWidth="max-w-xl"
      >
        <div className="p-6 flex flex-col gap-4">
          <div className="flex flex-wrap gap-2 border-b border-light-outline-variant dark:border-dark-outline-variant pb-3">
            {GUIDES.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setActiveGuideId(g.id)}
                className={`whitespace-nowrap px-3 py-1.5 rounded text-label-md transition-colors ${
                  activeGuideId === g.id
                    ? 'bg-light-primary-container text-light-on-primary'
                    : 'bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }`}
              >
                {g.title}
              </button>
            ))}
          </div>
          <div className="flex flex-col gap-2">
            <h3 className="font-headline text-title-md">{currentGuide.title}</h3>
            <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {currentGuide.summary}
            </p>
            <ol className="list-decimal pl-5 flex flex-col gap-2 mt-2 text-body-md">
              {currentGuide.steps.map((step, idx) => (
                <li key={idx}>{step}</li>
              ))}
            </ol>
          </div>
          <footer className="pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant flex justify-end">
            <button
              type="button"
              onClick={() => setGuidesOpen(false)}
              className="px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-lg"
            >
              Close
            </button>
          </footer>
        </div>
      </Modal>

      {/* All Tickets Modal */}
      <Modal
        open={ticketsHistoryOpen}
        onClose={() => setTicketsHistoryOpen(false)}
        title="Support Tickets"
        maxWidth="max-w-xl"
      >
        <div className="p-6 flex flex-col gap-4">
          <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant border border-light-outline-variant dark:border-dark-outline-variant rounded overflow-hidden">
            {state.tickets.map((tk) => (
              <div
                key={tk.id}
                className="p-4 flex flex-col gap-1.5 bg-light-surface-container-lowest dark:bg-dark-surface-container-low"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-headline text-title-md">
                    <span className="font-mono text-light-primary dark:text-dark-primary mr-2">
                      {tk.number}
                    </span>
                    {tk.subject}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-label-sm ${
                      tk.status === 'Resolved'
                        ? 'bg-success-container text-on-success-container'
                        : 'bg-warning-container text-on-warning-container'
                    }`}
                  >
                    {tk.status}
                  </span>
                </div>
                <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {tk.message}
                </p>
                <p className="text-body-sm text-light-outline dark:text-dark-outline">
                  Priority: {tk.priority} • {tk.updatedAt}
                </p>
              </div>
            ))}
          </div>
          <footer className="flex justify-between items-center pt-2">
            <button
              type="button"
              onClick={() => {
                setTicketsHistoryOpen(false);
                setTicketOpen(true);
              }}
              className="px-4 py-2 rounded bg-light-primary-container text-light-on-primary text-label-lg"
            >
              Open New Ticket
            </button>
            <button
              type="button"
              onClick={() => setTicketsHistoryOpen(false)}
              className="px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-lg"
            >
              Close
            </button>
          </footer>
        </div>
      </Modal>
    </div>
  );
};

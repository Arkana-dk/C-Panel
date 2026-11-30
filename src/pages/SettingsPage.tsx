import React, { useState, useEffect } from 'react';
import { useCloudPanel } from '../context/CloudPanelContext';
import { Icon } from '../components/Icon';
import { Modal } from '../components/Modal';

export const SettingsPage: React.FC = () => {
  const {
    state,
    setActivePage,
    updateProfile,
    setLanguage,
    toggleTheme,
    updateNotificationPrefs,
    inviteTeamMember,
    showToast,
    t,
  } = useCloudPanel();

  const [fullName, setFullName] = useState(state.profile.name);
  const [email, setEmail] = useState(state.profile.email);
  const [currentPassword, setCurrentPassword] = useState('••••••••••••');
  const [newPassword, setNewPassword] = useState('');

  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteName, setInviteName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<'Developer' | 'Viewer'>('Developer');

  useEffect(() => {
    setFullName(state.profile.name);
    setEmail(state.profile.email);
  }, [state.profile.name, state.profile.email]);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim()) return;
    updateProfile(fullName.trim(), email.trim());
    showToast('Profile information saved.');
  };

  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.trim().length < 12) {
      showToast('New password must be at least 12 characters.');
      return;
    }
    setNewPassword('');
    setCurrentPassword('••••••••••••');
    showToast('Account password updated securely.');
  };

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
          Settings
        </span>
      </nav>

      <div>
        <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
          {t('settings.title')}
        </h1>
        <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {t('settings.subtitle')}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Profile & Password */}
        <section className="lg:col-span-7 flex flex-col gap-6">
          <form
            onSubmit={handleSaveProfile}
            className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded p-5 flex flex-col gap-4"
          >
            <h2 className="font-headline text-title-lg">Profile Information</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-label-md">Full Name</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-label-md">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md"
                />
              </div>
            </div>
            <button
              type="submit"
              className="whitespace-nowrap self-start px-4 py-2 rounded bg-light-primary-container hover:bg-light-primary text-light-on-primary text-label-lg transition-colors"
            >
              Save Profile
            </button>
          </form>

          <form
            onSubmit={handleUpdatePassword}
            className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded p-5 flex flex-col gap-4"
          >
            <h2 className="font-headline text-title-lg">
              Change Password &amp; Account Security
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-label-md">Current Password</label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-label-md">New Password</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 12 characters"
                  className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md"
                />
              </div>
            </div>
            <button
              type="submit"
              className="whitespace-nowrap self-start px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container text-label-lg transition-colors"
            >
              Update Password
            </button>
          </form>
        </section>

        {/* Preferences, Notifications & Team */}
        <section className="lg:col-span-5 flex flex-col gap-6">
          <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded p-5 flex flex-col gap-4">
            <h2 className="font-headline text-title-lg">Language &amp; Theme Preferences</h2>
            <div className="flex flex-col gap-1">
              <label className="text-label-md">Interface Language</label>
              <select
                value={state.lang}
                onChange={(e) => {
                  const next = e.target.value as 'en' | 'id';
                  setLanguage(next);
                  showToast(
                    next === 'id'
                      ? 'Bahasa diubah ke Bahasa Indonesia.'
                      : 'Interface language set to English.'
                  );
                }}
                className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md"
              >
                <option value="en">English (EN)</option>
                <option value="id">Bahasa Indonesia (ID)</option>
              </select>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-body-md">
                Dark Mode ({state.theme === 'dark' ? 'On' : 'Off'})
              </span>
              <button
                type="button"
                onClick={toggleTheme}
                className="whitespace-nowrap px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container text-label-md"
              >
                Toggle Theme
              </button>
            </div>
          </article>

          <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded p-5 flex flex-col gap-3">
            <h2 className="font-headline text-title-lg">Notification Settings</h2>
            <label className="flex items-center justify-between text-body-md cursor-pointer">
              <span>SSL expiration alerts</span>
              <input
                type="checkbox"
                checked={state.notificationPrefs.sslExpiry}
                onChange={(e) => {
                  updateNotificationPrefs({ sslExpiry: e.target.checked });
                  showToast('Notification preferences updated.');
                }}
                className="rounded text-light-primary-container focus:ring-accent"
              />
            </label>
            <label className="flex items-center justify-between text-body-md cursor-pointer">
              <span>Disk storage warnings (&gt;80%)</span>
              <input
                type="checkbox"
                checked={state.notificationPrefs.diskWarning}
                onChange={(e) => {
                  updateNotificationPrefs({ diskWarning: e.target.checked });
                  showToast('Notification preferences updated.');
                }}
                className="rounded text-light-primary-container focus:ring-accent"
              />
            </label>
            <label className="flex items-center justify-between text-body-md cursor-pointer">
              <span>Daily backup summaries</span>
              <input
                type="checkbox"
                checked={state.notificationPrefs.dailyBackup}
                onChange={(e) => {
                  updateNotificationPrefs({ dailyBackup: e.target.checked });
                  showToast('Notification preferences updated.');
                }}
                className="rounded text-light-primary-container focus:ring-accent"
              />
            </label>
          </article>

          <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-headline text-title-lg">User Management</h2>
              <button
                type="button"
                onClick={() => setInviteOpen(true)}
                className="whitespace-nowrap px-2.5 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container text-label-md"
              >
                Invite User
              </button>
            </div>
            <div className="flex flex-col gap-2">
              {state.teamMembers.map((member) => (
                <div
                  key={member.id}
                  className="flex items-center justify-between text-body-sm py-1"
                >
                  <span>
                    {member.name} ({member.role})
                  </span>
                  <span className={member.twoFa ? 'text-success' : 'text-warning'}>
                    {member.twoFa ? '2FA On' : 'Pending 2FA'}
                  </span>
                </div>
              ))}
            </div>
          </article>
        </section>
      </div>

      {/* Invite User Modal */}
      <Modal
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        title="Invite Team Member"
      >
        <form
          className="p-6 flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!inviteName.trim() || !inviteEmail.trim()) return;
            inviteTeamMember(inviteName.trim(), inviteEmail.trim(), inviteRole);
            setInviteName('');
            setInviteEmail('');
            setInviteOpen(false);
            showToast(`Invitation sent to ${inviteEmail.trim()}.`);
          }}
        >
          <div className="flex flex-col gap-1.5">
            <label className="text-label-md">Full Name</label>
            <input
              type="text"
              value={inviteName}
              onChange={(e) => setInviteName(e.target.value)}
              placeholder="Budi Santoso"
              required
              className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-label-md">Email Address</label>
            <input
              type="email"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder="budi@nusantaratech.id"
              required
              className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-label-md">Role</label>
            <select
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value as 'Developer' | 'Viewer')}
              className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md"
            >
              <option value="Developer">Developer</option>
              <option value="Viewer">Viewer (Read-Only)</option>
            </select>
          </div>
          <footer className="pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setInviteOpen(false)}
              className="px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-light-primary-container text-light-on-primary text-label-lg"
            >
              Send Invite
            </button>
          </footer>
        </form>
      </Modal>
    </div>
  );
};

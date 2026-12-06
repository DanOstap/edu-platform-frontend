import React, { useEffect } from 'react';
import { getInitials } from '../utils/formatters.js';
import {
  UsersIcon,
  BookOpenIcon,
  FileTextIcon,
  FileDownIcon,
  RefreshIcon,
  LogOutIcon,
  SwitchRoleIcon,
  CloseIcon,
  ExternalLinkIcon,
} from './Icons.jsx';

export default function Sidebar({
  currentUser,
  activePage,
  usersCount,
  subjectsCount,
  totalNotesCount,
  selectedSubject,
  backendStatus,
  isSyncing,
  isOpen,
  onClose,
  onNavigate,
  onSyncApi,
  onSwitchDemoRole,
  onSignOut,
}) {
  const notesPath = selectedSubject
    ? `/subjects/${encodeURIComponent(selectedSubject.id)}/notes`
    : '/subjects';

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const handleNav = (path) => {
    onNavigate(path);
    onClose();
  };

  const isTeacher = currentUser.role === 'teacher';

  return (
    <>
      {isOpen && (
        <div
          className="sidebar-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`admin-sidebar ${isOpen ? 'open' : ''}`}
        aria-label="Primary console navigation"
      >
        {/* Top Brand Header */}
        <div className="sidebar-brand-bar">
          <button
            type="button"
            className="sidebar-brand-btn"
            onClick={() => handleNav('/directory')}
          >
            <div className="brand-mark" aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
            </div>
            <div className="sidebar-brand-text">
              <div className="sidebar-brand-title">Faculty</div>
              <div className="sidebar-brand-badge">ACADEMIC PORTAL</div>
            </div>
          </button>

          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <CloseIcon size={16} />
          </button>
        </div>

        {/* Navigation Groups */}
        <div className="sidebar-scroll">
          <div className="sidebar-group">
            <div className="sidebar-group-label">WORKSPACE</div>
            <nav className="sidebar-nav">
              <button
                type="button"
                className={`sidebar-nav-item ${activePage === 'directory' ? 'active' : ''}`}
                onClick={() => handleNav('/directory')}
                aria-current={activePage === 'directory' ? 'page' : undefined}
              >
                <span className="sidebar-nav-left">
                  <UsersIcon size={16} className="sidebar-nav-icon" />
                  <span>Overview &amp; Directory</span>
                </span>
                <span className="sidebar-count">{usersCount}</span>
              </button>

              <button
                type="button"
                className={`sidebar-nav-item ${activePage === 'subjects' ? 'active' : ''}`}
                onClick={() => handleNav('/subjects')}
                aria-current={activePage === 'subjects' ? 'page' : undefined}
              >
                <span className="sidebar-nav-left">
                  <BookOpenIcon size={16} className="sidebar-nav-icon" />
                  <span>Subjects &amp; Enrollment</span>
                </span>
                <span className="sidebar-count">{subjectsCount}</span>
              </button>

              <button
                type="button"
                className={`sidebar-nav-item ${activePage === 'materials' ? 'active' : ''}`}
                onClick={() => handleNav(notesPath)}
                aria-current={activePage === 'materials' ? 'page' : undefined}
              >
                <span className="sidebar-nav-left">
                  <FileTextIcon size={16} className="sidebar-nav-icon" />
                  <span>Lecture Notes</span>
                </span>
                <span className="sidebar-count">{totalNotesCount}</span>
              </button>
            </nav>
          </div>

          <div className="sidebar-group">
            <div className="sidebar-group-label">REPORTS &amp; SYSTEM</div>
            <div className="sidebar-nav">
              <a
                href="/api/Reports/faculty-pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="sidebar-nav-item sidebar-nav-link"
                title="Download Faculty QuestPDF report from backend"
              >
                <span className="sidebar-nav-left">
                  <FileDownIcon size={16} className="sidebar-nav-icon" />
                  <span>Export PDF Report</span>
                </span>
                <ExternalLinkIcon size={13} className="sidebar-external-icon" />
              </a>
            </div>

            <div className="sidebar-system-card">
              <div className="sidebar-system-row">
                <span
                  className={`sidebar-status-indicator ${
                    backendStatus === 'connected' ? 'is-live' : 'is-demo'
                  }`}
                >
                  <span className="sidebar-status-dot" />
                  {backendStatus === 'connected' ? 'API Live' : 'Demo Mode'}
                </span>
                <span className="sidebar-api-tag">/api</span>
              </div>
              <p className="sidebar-system-desc">
                {backendStatus === 'connected'
                  ? 'Synced with WARP_Project backend.'
                  : 'Local dataset active. Backend offline.'}
              </p>
              <button
                type="button"
                className="sidebar-sync-btn"
                onClick={onSyncApi}
                disabled={isSyncing}
              >
                <RefreshIcon size={13} className={isSyncing ? 'icon-spin' : ''} />
                <span>{isSyncing ? 'Syncing API...' : 'Sync API'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Operator Account Panel */}
        <div className="sidebar-footer">
          <div className="sidebar-operator">
            <div className={`sidebar-avatar ${isTeacher ? 'is-teacher' : 'is-student'}`}>
              {getInitials(currentUser.name)}
            </div>
            <div className="sidebar-operator-meta">
              <div className="sidebar-operator-name" title={currentUser.name}>
                {currentUser.name}
              </div>
              <div className="sidebar-operator-sub">
                <span className={`sidebar-role-tag ${isTeacher ? 'is-teacher' : 'is-student'}`}>
                  {isTeacher ? 'Teacher' : 'Student'}
                </span>
                {currentUser.code && (
                  <span className="sidebar-operator-code">{currentUser.code}</span>
                )}
              </div>
            </div>
          </div>

          <div className="sidebar-footer-actions">
            {import.meta.env.DEV && (
              <button
                type="button"
                className="sidebar-action-btn"
                onClick={onSwitchDemoRole}
                title="Dev helper: switch between Teacher and Student session"
              >
                <SwitchRoleIcon size={14} />
                <span>Switch to {isTeacher ? 'Student' : 'Teacher'}</span>
              </button>
            )}

            <button
              type="button"
              className="sidebar-action-btn is-signout"
              onClick={onSignOut}
            >
              <LogOutIcon size={14} />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

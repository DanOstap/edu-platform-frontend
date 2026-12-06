import React from 'react';

export default function Header({
  currentUser,
  activePage,
  usersCount,
  subjectsCount,
  selectedSubject,
  backendStatus,
  onNavigate,
  onSwitchDemoRole,
  onSignOut,
}) {
  const notesPath = selectedSubject
    ? `/subjects/${encodeURIComponent(selectedSubject.id)}/notes`
    : '/subjects';

  return (
    <header className="app-header">
      <div className="header-inner">
        <div
          className="brand-row"
          style={{ cursor: 'pointer' }}
          onClick={() => onNavigate('/directory')}
        >
          <div className="brand-mark light" aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
          </div>
          <div>
            <div className="brand-title">Faculty</div>
            <div style={{ fontSize: '0.74rem', color: 'var(--ink-muted)' }}>
              Academic Portal
            </div>
          </div>
        </div>

        <nav className="nav-tabs" aria-label="Main navigation">
          <button
            type="button"
            className={`nav-tab ${activePage === 'directory' ? 'active' : ''}`}
            onClick={() => onNavigate('/directory')}
          >
            Directory
            <span className="nav-count">{usersCount}</span>
          </button>
          <button
            type="button"
            className={`nav-tab ${activePage === 'subjects' ? 'active' : ''}`}
            onClick={() => onNavigate('/subjects')}
          >
            Subjects
            <span className="nav-count">{subjectsCount}</span>
          </button>
          <button
            type="button"
            className={`nav-tab ${activePage === 'materials' ? 'active' : ''}`}
            onClick={() => onNavigate(notesPath)}
          >
            Lecture Notes & Materials
            <span className="nav-count">
              {selectedSubject ? selectedSubject.materials.length : 0}
            </span>
          </button>
        </nav>

        <div className="user-bar">
          <span
            className={`status-dot-pill ${backendStatus === 'connected' ? 'online' : 'demo'}`}
            title={
              backendStatus === 'connected'
                ? 'Connected to WARP_Project API'
                : 'Backend offline — running with local demo data'
            }
          >
            <span className="status-dot" />
            {backendStatus === 'connected' ? 'API Live' : 'Demo Mode'}
          </span>

          <span className={`role-pill ${currentUser.role}`}>
            {currentUser.role === 'teacher' ? '★ Teacher' : '● Student'}
          </span>
          <span style={{ fontWeight: 600, fontSize: '0.88rem' }}>{currentUser.name}</span>

          {import.meta.env.DEV && (
            <button
              type="button"
              className="btn btn-sm"
              onClick={onSwitchDemoRole}
              title="Dev helper: quickly switch between Teacher and Student view"
            >
              Switch to {currentUser.role === 'teacher' ? 'Student' : 'Teacher'}
            </button>
          )}

          <button type="button" className="btn btn-sm btn-black" onClick={onSignOut}>
            Sign Out
          </button>
        </div>
      </div>
    </header>
  );
}

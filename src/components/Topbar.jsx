import React from 'react';
import {
  MenuIcon,
  ChevronRightIcon,
  RefreshIcon,
  PlusIcon,
} from './Icons.jsx';

const PAGE_LABELS = {
  directory: 'Overview & Directory',
  subjects: 'Subjects & Enrollment',
  materials: 'Lecture Notes',
};

export default function Topbar({
  activePage,
  selectedSubject,
  currentUser,
  backendStatus,
  isSyncing,
  onOpenMobileMenu,
  onSyncApi,
  onOpenNewSubject,
  onNavigate,
}) {
  const sectionLabel = PAGE_LABELS[activePage] || 'Overview & Directory';

  return (
    <header className="admin-topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="topbar-menu-btn"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
        >
          <MenuIcon size={18} />
        </button>

        <nav className="topbar-breadcrumb" aria-label="Breadcrumb">
          <button
            type="button"
            className="breadcrumb-root"
            onClick={() => onNavigate('/directory')}
          >
            Faculty Console
          </button>
          <ChevronRightIcon size={14} className="breadcrumb-sep" />
          <span className="breadcrumb-current">{sectionLabel}</span>
          {activePage === 'materials' && selectedSubject && (
            <>
              <ChevronRightIcon size={14} className="breadcrumb-sep topbar-hide-sm" />
              <span className="breadcrumb-code topbar-hide-sm">
                {selectedSubject.code}
              </span>
            </>
          )}
        </nav>
      </div>

      <div className="topbar-right">
        <span className="topbar-semester-badge topbar-hide-sm">Fall 2026</span>

        <span
          className={`status-dot-pill ${
            backendStatus === 'connected' ? 'online' : 'demo'
          }`}
          title={
            backendStatus === 'connected'
              ? 'Connected to WARP_Project API'
              : 'Backend offline — running with local demo data'
          }
        >
          <span className="status-dot" />
          <span>{backendStatus === 'connected' ? 'API Live' : 'Demo Mode'}</span>
        </span>

        <button
          type="button"
          className="btn btn-sm topbar-sync-btn"
          onClick={onSyncApi}
          disabled={isSyncing}
          title="Synchronize data with WARP_Project API"
        >
          <RefreshIcon size={14} className={isSyncing ? 'icon-spin' : ''} />
          <span className="topbar-hide-xs">{isSyncing ? 'Syncing...' : 'Sync API'}</span>
        </button>

        {currentUser.role === 'teacher' && (
          <button
            type="button"
            className="btn btn-sm btn-red"
            onClick={onOpenNewSubject}
          >
            <PlusIcon size={14} />
            <span>New Subject</span>
          </button>
        )}
      </div>
    </header>
  );
}

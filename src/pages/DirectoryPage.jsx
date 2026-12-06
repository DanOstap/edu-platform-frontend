import React, { useState, useMemo, useEffect } from 'react';
import { studentsApi } from '../api/studentsApi.js';
import { teachersApi } from '../api/teachersApi.js';
import { getInitials } from '../utils/formatters.js';
import ConfirmModal from '../components/ConfirmModal.jsx';
import EditUserModal from '../components/EditUserModal.jsx';
import {
  ShieldIcon,
  GraduationCapIcon,
  BookOpenIcon,
  FileTextIcon,
  SearchIcon,
  TableIcon,
  GridIcon,
  EditIcon,
  TrashIcon,
  FileDownIcon,
  RefreshIcon,
} from '../components/Icons.jsx';

export default function DirectoryPage({
  users,
  subjects,
  currentUser,
  backendStatus,
  isLoading,
  loadError,
  onRetryLoad,
  onEditUser,
  onDeleteUser,
}) {
  const [roleFilter, setRoleFilter] = useState('all');
  const [viewMode, setViewMode] = useState('table'); // 'table' | 'cards'
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [apiSearchResults, setApiSearchResults] = useState(null);
  const [isSearching, setIsSearching] = useState(false);

  const [editingUser, setEditingUser] = useState(null);
  const [deletingUser, setDeletingUser] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Debounce search input by 350ms
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(searchQuery.trim()), 350);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Query backend /Students/search/{target} and /Teachers/search/{target} when API is live
  useEffect(() => {
    if (backendStatus !== 'connected' || !debouncedQuery) {
      setApiSearchResults(null);
      setIsSearching(false);
      return;
    }

    const controller = new AbortController();
    setIsSearching(true);

    Promise.all([
      teachersApi.search(debouncedQuery, controller.signal).catch(() => []),
      studentsApi.search(debouncedQuery, controller.signal).catch(() => []),
    ])
      .then(([teachers, students]) => {
        if (!controller.signal.aborted) {
          setApiSearchResults([...teachers, ...students]);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsSearching(false);
        }
      });

    return () => controller.abort();
  }, [debouncedQuery, backendStatus]);

  const teachersCount = useMemo(
    () => users.filter((u) => u.role === 'teacher').length,
    [users]
  );
  const studentsCount = useMemo(
    () => users.filter((u) => u.role === 'student').length,
    [users]
  );
  const totalNotesCount = useMemo(
    () => subjects.reduce((sum, s) => sum + (s.materials?.length || 0), 0),
    [subjects]
  );

  const studentsPerTeacher =
    teachersCount > 0 ? (studentsCount / teachersCount).toFixed(1) : '0.0';
  const notesPerTeacher =
    teachersCount > 0 ? (totalNotesCount / teachersCount).toFixed(1) : '0.0';

  const displayedUsers = useMemo(() => {
    const source = apiSearchResults !== null ? apiSearchResults : users;

    return source
      .filter((u) => {
        if (roleFilter !== 'all' && u.role !== roleFilter) return false;
        if (apiSearchResults !== null || !debouncedQuery) return true;
        const q = debouncedQuery.toLowerCase();
        return (
          u.name.toLowerCase().includes(q) ||
          (u.email && u.email.toLowerCase().includes(q)) ||
          (u.code && u.code.toLowerCase().includes(q)) ||
          (u.department && u.department.toLowerCase().includes(q)) ||
          (u.title && u.title.toLowerCase().includes(q)) ||
          (u.group && u.group.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        if (a.role === b.role) return 0;
        return a.role === 'teacher' ? -1 : 1;
      });
  }, [users, apiSearchResults, roleFilter, debouncedQuery]);

  const handleConfirmDelete = async () => {
    if (!deletingUser || isDeleting) return;
    setIsDeleting(true);
    try {
      await onDeleteUser(deletingUser);
      setDeletingUser(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const getPersonSubjects = (person) => {
    const isTeacher = person.role === 'teacher';
    return subjects.filter((s) =>
      isTeacher
        ? s.leadTeacherId === person.id || s.coTeacherIds.includes(person.id)
        : s.studentIds.includes(person.id)
    );
  };

  return (
    <section className="admin-page">
      {/* Page Header */}
      <div className="page-header-row">
        <div>
          <h1 className="page-title">Overview &amp; Directory</h1>
          <p className="page-subtitle">
            Manage faculty instructors, student cohorts, and active course assignments.
          </p>
        </div>

        <div className="page-header-actions">
          <a
            href="/api/Reports/faculty-pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-sm"
            title="Generate QuestPDF Faculty Report"
          >
            <FileDownIcon size={14} />
            <span>Export PDF</span>
          </a>
          <button
            type="button"
            className="btn btn-sm"
            onClick={onRetryLoad}
            disabled={isLoading}
          >
            <RefreshIcon size={14} className={isLoading ? 'icon-spin' : ''} />
            <span>{isLoading ? 'Syncing...' : 'Sync API'}</span>
          </button>
        </div>
      </div>

      {/* 4-Column KPI Metrics Strip */}
      <div className="kpi-grid">
        <div className="kpi-card kpi-teacher">
          <div className="kpi-card-head">
            <span className="kpi-label">Teachers</span>
            <span className="kpi-icon-box kpi-icon-teacher">
              <ShieldIcon size={15} />
            </span>
          </div>
          <div className="kpi-value">{teachersCount}</div>
          <div className="kpi-sub">Active faculty</div>
        </div>

        <div className="kpi-card kpi-student">
          <div className="kpi-card-head">
            <span className="kpi-label">Students</span>
            <span className="kpi-icon-box kpi-icon-student">
              <GraduationCapIcon size={15} />
            </span>
          </div>
          <div className="kpi-value">{studentsCount}</div>
          <div className="kpi-sub">Avg {studentsPerTeacher} / teacher</div>
        </div>

        <div className="kpi-card kpi-subjects">
          <div className="kpi-card-head">
            <span className="kpi-label">Subjects</span>
            <span className="kpi-icon-box kpi-icon-neutral">
              <BookOpenIcon size={15} />
            </span>
          </div>
          <div className="kpi-value">{subjects.length}</div>
          <div className="kpi-sub">Active courses</div>
        </div>

        <div className="kpi-card kpi-notes">
          <div className="kpi-card-head">
            <span className="kpi-label">Lecture Notes</span>
            <span className="kpi-icon-box kpi-icon-slate">
              <FileTextIcon size={15} />
            </span>
          </div>
          <div className="kpi-value">{totalNotesCount}</div>
          <div className="kpi-sub">Avg {notesPerTeacher} / teacher</div>
        </div>
      </div>

      {/* Non-intrusive API Offline Notice */}
      {loadError && (
        <div className="alert-banner alert-info">
          <div className="alert-text">
            <span className="status-dot alert-dot-amber" />
            <span>{loadError}</span>
          </div>
          <button type="button" className="btn btn-sm" onClick={onRetryLoad}>
            Retry API
          </button>
        </div>
      )}

      {/* Main Directory Admin Panel */}
      <div className="admin-panel">
        <div className="panel-toolbar">
          <div className="segmented-tabs" role="tablist" aria-label="Filter directory by role">
            <button
              type="button"
              role="tab"
              aria-selected={roleFilter === 'all'}
              className={`segmented-tab ${roleFilter === 'all' ? 'active-black' : ''}`}
              onClick={() => setRoleFilter('all')}
            >
              <span>All Members</span>
              <span className="tab-count">{users.length}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={roleFilter === 'teacher'}
              className={`segmented-tab ${roleFilter === 'teacher' ? 'active-red' : ''}`}
              onClick={() => setRoleFilter('teacher')}
            >
              <span>Teachers</span>
              <span className="tab-count">{teachersCount}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={roleFilter === 'student'}
              className={`segmented-tab ${roleFilter === 'student' ? 'active-green' : ''}`}
              onClick={() => setRoleFilter('student')}
            >
              <span>Students</span>
              <span className="tab-count">{studentsCount}</span>
            </button>
          </div>

          <div className="panel-toolbar-right">
            <div className="search-input-wrap">
              <SearchIcon size={15} className="search-input-icon" />
              <input
                type="search"
                className="form-control search-input"
                placeholder="Search name, code, group..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search directory members"
              />
            </div>

            <div className="view-toggle" role="group" aria-label="Directory layout mode">
              <button
                type="button"
                className={`view-toggle-btn ${viewMode === 'table' ? 'active' : ''}`}
                onClick={() => setViewMode('table')}
                title="Data table view"
              >
                <TableIcon size={14} />
                <span>Table</span>
              </button>
              <button
                type="button"
                className={`view-toggle-btn ${viewMode === 'cards' ? 'active' : ''}`}
                onClick={() => setViewMode('cards')}
                title="Profile cards view"
              >
                <GridIcon size={14} />
                <span>Cards</span>
              </button>
            </div>
          </div>
        </div>

        {/* Loading / Empty / Data Views */}
        {isLoading || isSearching ? (
          <div className="panel-state-box">
            <div className="panel-state-title">
              {isSearching ? 'Searching directory...' : 'Loading directory from API...'}
            </div>
            <p className="panel-state-desc">
              Fetching faculty and student records from the server.
            </p>
          </div>
        ) : displayedUsers.length === 0 ? (
          <div className="panel-state-box">
            <div className="panel-state-title">No matching members found</div>
            <p className="panel-state-desc">
              Try clearing your search query or switching the role filter.
            </p>
            {(searchQuery || roleFilter !== 'all') && (
              <button
                type="button"
                className="btn btn-sm"
                style={{ marginTop: '0.85rem' }}
                onClick={() => {
                  setSearchQuery('');
                  setRoleFilter('all');
                }}
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : viewMode === 'table' ? (
          <>
            <div className="table-scroll-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Member</th>
                    <th>Role</th>
                    <th>Code</th>
                    <th>Department / Group</th>
                    <th>Courses</th>
                    <th className="col-actions">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {displayedUsers.map((person) => {
                    const isTeacher = person.role === 'teacher';
                    const personSubjects = getPersonSubjects(person);
                    const canManage =
                      currentUser.role === 'teacher' || person.id === currentUser.id;
                    const canDelete =
                      currentUser.role === 'teacher' && person.id !== currentUser.id;
                    const isSelf = person.id === currentUser.id;

                    return (
                      <tr
                        key={person.id}
                        className={isTeacher ? 'row-teacher' : 'row-student'}
                      >
                        <td className="cell-member">
                          <div className="table-member">
                            <div
                              className={`avatar-circle avatar-sm ${
                                isTeacher ? 'teacher' : 'student'
                              }`}
                            >
                              {getInitials(person.name)}
                            </div>
                            <div className="table-member-info">
                              <div className="table-member-name">
                                <span>{person.name}</span>
                                {isSelf && <span className="self-badge">You</span>}
                              </div>
                              <div className="table-member-email">{person.email}</div>
                            </div>
                          </div>
                        </td>

                        <td>
                          <span className={`role-pill ${isTeacher ? 'teacher' : 'student'}`}>
                            <span className="role-pill-dot" />
                            {isTeacher ? 'Teacher' : 'Student'}
                          </span>
                        </td>

                        <td>
                          <span className="code-badge">{person.code || '—'}</span>
                        </td>

                        <td className="cell-dept">
                          <div className="table-dept-primary">
                            {isTeacher ? person.title || 'Faculty Member' : person.group || 'Student'}
                          </div>
                          {person.department && (
                            <div className="table-dept-secondary">{person.department}</div>
                          )}
                        </td>

                        <td className="cell-courses">
                          <div className="table-courses-list">
                            {personSubjects.length === 0 ? (
                              <span className="muted-dash">Unassigned</span>
                            ) : (
                              <>
                                {personSubjects.slice(0, 3).map((s) => (
                                  <span
                                    key={s.id}
                                    className={`course-chip ${
                                      isTeacher ? 'is-teacher' : 'is-student'
                                    }`}
                                    title={`${s.code}: ${s.title}`}
                                  >
                                    {s.code}
                                  </span>
                                ))}
                                {personSubjects.length > 3 && (
                                  <span className="course-chip is-overflow">
                                    +{personSubjects.length - 3}
                                  </span>
                                )}
                              </>
                            )}
                          </div>
                        </td>

                        <td className="col-actions">
                          {canManage ? (
                            <div className="row-actions">
                              <button
                                type="button"
                                className="btn btn-xs"
                                onClick={() => setEditingUser(person)}
                                title={`Edit ${person.name}`}
                              >
                                <EditIcon size={13} />
                                <span>Edit</span>
                              </button>
                              {canDelete && (
                                <button
                                  type="button"
                                  className="btn btn-xs btn-outline-red"
                                  onClick={() => setDeletingUser(person)}
                                  title={`Delete ${person.name}`}
                                >
                                  <TrashIcon size={13} />
                                  <span>Delete</span>
                                </button>
                              )}
                            </div>
                          ) : (
                            <span className="muted-dash">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="panel-footer">
              <span>
                Showing <strong>{displayedUsers.length}</strong> of{' '}
                <strong>{users.length}</strong> directory records
              </span>
              <span className="panel-footer-meta">
                {teachersCount} Teachers &middot; {studentsCount} Students
              </span>
            </div>
          </>
        ) : (
          <div className="cards-view-container">
            <div className="people-grid">
              {displayedUsers.map((person) => {
                const isTeacher = person.role === 'teacher';
                const personSubjects = getPersonSubjects(person);
                const canManage =
                  currentUser.role === 'teacher' || person.id === currentUser.id;
                const canDelete =
                  currentUser.role === 'teacher' && person.id !== currentUser.id;

                return (
                  <article
                    key={person.id}
                    className={`person-card ${isTeacher ? 'is-teacher' : ''}`}
                  >
                    <div>
                      <div className="person-card-top">
                        <span className={`role-pill ${isTeacher ? 'teacher' : 'student'}`}>
                          <span className="role-pill-dot" />
                          {isTeacher ? 'Faculty Teacher' : 'Student'}
                        </span>
                        <span className="code-badge">
                          {person.code}
                          {person.id === currentUser.id ? ' · You' : ''}
                        </span>
                      </div>

                      <div className="person-card-body">
                        <div className="person-identity">
                          <div
                            className={`avatar-circle ${isTeacher ? 'teacher' : 'student'}`}
                          >
                            {getInitials(person.name)}
                          </div>
                          <div style={{ minWidth: 0 }}>
                            <div className="person-name">{person.name}</div>
                            <div className="person-meta">
                              {isTeacher ? person.title : person.group}
                            </div>
                          </div>
                        </div>

                        <div className="person-detail-line">{person.email}</div>
                        <div className="person-detail-line">{person.department}</div>

                        {isTeacher && person.bio && (
                          <p className="person-bio-box">{person.bio}</p>
                        )}

                        <div className="person-courses-label">
                          {isTeacher
                            ? `Teaching (${personSubjects.length})`
                            : `Enrolled Courses (${personSubjects.length})`}
                        </div>

                        <div className="subject-tags">
                          {personSubjects.length === 0 ? (
                            <span className="subject-tag">No courses yet</span>
                          ) : (
                            personSubjects.map((s) => (
                              <span
                                key={s.id}
                                className={`subject-tag ${
                                  isTeacher ? 'teacher-tag' : 'student-tag'
                                }`}
                              >
                                {s.code} · {s.title}
                              </span>
                            ))
                          )}
                        </div>
                      </div>
                    </div>

                    {canManage && (
                      <div className="card-footer-actions">
                        <button
                          type="button"
                          className="btn btn-xs"
                          onClick={() => setEditingUser(person)}
                        >
                          <EditIcon size={13} />
                          <span>Edit Profile</span>
                        </button>
                        {canDelete && (
                          <button
                            type="button"
                            className="btn btn-xs btn-outline-red"
                            onClick={() => setDeletingUser(person)}
                          >
                            <TrashIcon size={13} />
                            <span>Delete</span>
                          </button>
                        )}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <EditUserModal
        user={editingUser}
        onClose={() => setEditingUser(null)}
        onSave={onEditUser}
      />

      <ConfirmModal
        open={Boolean(deletingUser)}
        title="Delete Member?"
        description={
          deletingUser
            ? `Are you sure you want to remove ${deletingUser.name} (${deletingUser.email}) from the directory?`
            : ''
        }
        confirmLabel="Delete Member"
        isBusy={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingUser(null)}
      />
    </section>
  );
}

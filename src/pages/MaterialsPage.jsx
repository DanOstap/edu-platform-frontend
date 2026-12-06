import React, { useState, useEffect, useMemo, useRef } from 'react';
import { notesApi } from '../api/notesApi.js';
import { reportsApi } from '../api/reportsApi.js';
import NoteComposer from '../components/NoteComposer.jsx';
import NoteCard from '../components/NoteCard.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import { CalendarIcon, PlusIcon, CloseIcon } from '../components/Icons.jsx';

export default function MaterialsPage({
  subjects,
  selectedSubject,
  users,
  currentUser,
  backendStatus,
  onSelectSubject,
  onAddMaterial,
  onDeleteMaterial,
  onAddComment,
  onDeleteComment,
  onSwitchToStudent,
}) {
  const [showNoteForm, setShowNoteForm] = useState(false);
  const [filterDate, setFilterDate] = useState('');
  const [apiFilteredNotes, setApiFilteredNotes] = useState(null);
  const [isFilteringByDate, setIsFilteringByDate] = useState(false);

  const [deletingMaterial, setDeletingMaterial] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const recordedViewsRef = useRef(new Set());

  useEffect(() => {
    if (!filterDate || backendStatus !== 'connected') {
      setApiFilteredNotes(null);
      setIsFilteringByDate(false);
      return;
    }

    const controller = new AbortController();
    setIsFilteringByDate(true);

    notesApi
      .getByDate(filterDate, controller.signal)
      .then((notes) => {
        if (!controller.signal.aborted) {
          setApiFilteredNotes(notes);
        }
      })
      .catch(() => {
        // Fallback to local filter when NoteController is not yet deployed
        if (!controller.signal.aborted) {
          setApiFilteredNotes(null);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsFilteringByDate(false);
        }
      });

    return () => controller.abort();
  }, [filterDate, backendStatus]);

  const visibleMaterials = useMemo(() => {
    if (!selectedSubject) return [];
    if (apiFilteredNotes !== null) {
      return apiFilteredNotes.filter(
        (n) => !n.subjectId || n.subjectId === selectedSubject.id
      );
    }
    if (!filterDate) return selectedSubject.materials;
    return selectedSubject.materials.filter((mat) => mat.isoDate === filterDate);
  }, [selectedSubject, apiFilteredNotes, filterDate]);

  // Record article views in WARP_Project Reports when a student opens lecture notes
  useEffect(() => {
    if (backendStatus !== 'connected' || currentUser?.role !== 'student' || currentUser?.apiId == null) {
      return;
    }

    for (const mat of visibleMaterials) {
      if (mat.apiId == null) continue;
      const key = `${currentUser.apiId}:${mat.apiId}`;
      if (recordedViewsRef.current.has(key)) continue;
      recordedViewsRef.current.add(key);
      reportsApi.recordArticleView(mat.apiId, currentUser.apiId).catch(() => {
        recordedViewsRef.current.delete(key);
      });
    }
  }, [visibleMaterials, backendStatus, currentUser]);

  if (!selectedSubject) {
    return (
      <div className="empty-state">
        <div className="empty-state-title">Select a subject to view lecture notes</div>
      </div>
    );
  }

  const leadTeacher = users.find((u) => u.id === selectedSubject.leadTeacherId);

  const handleConfirmDelete = async () => {
    if (!deletingMaterial || isDeleting) return;
    setIsDeleting(true);
    try {
      await onDeleteMaterial(selectedSubject.id, deletingMaterial);
      setDeletingMaterial(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <section className="admin-page">
      {/* Page Header */}
      <div className="page-header-row">
        <div>
          <div className="materials-title-row">
            <span className="subject-code">{selectedSubject.code}</span>
            <h1 className="page-title">{selectedSubject.title}</h1>
          </div>
          <p className="page-subtitle">
            {selectedSubject.semester} &middot; {selectedSubject.materials.length}{' '}
            published {selectedSubject.materials.length === 1 ? 'note' : 'notes'}
          </p>
        </div>

        <div className="page-header-actions">
          <div className="date-filter-box">
            <CalendarIcon size={14} className="date-filter-icon" />
            <label htmlFor="notes-date-filter" className="date-filter-label">
              Date
            </label>
            <input
              id="notes-date-filter"
              type="date"
              className="form-control date-filter-input"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
            />
            {filterDate && (
              <button
                type="button"
                className="btn btn-xs"
                onClick={() => setFilterDate('')}
              >
                Clear
              </button>
            )}
          </div>

          {currentUser.role === 'teacher' ? (
            <button
              type="button"
              className={`btn btn-sm ${showNoteForm ? '' : 'btn-red'}`}
              onClick={() => setShowNoteForm((prev) => !prev)}
            >
              {showNoteForm ? (
                <>
                  <CloseIcon size={14} />
                  <span>Hide Composer</span>
                </>
              ) : (
                <>
                  <PlusIcon size={14} />
                  <span>New Lecture Note</span>
                </>
              )}
            </button>
          ) : (
            <span className="role-pill student">
              <span className="role-pill-dot" />
              Student Discussion Mode
            </span>
          )}
        </div>
      </div>

      {/* Master-Detail Split Layout */}
      <div className="materials-layout">
        <aside className="materials-sidebar">
          <div className="subject-sidebar">
            <div className="subject-sidebar-head">
              <span>Subjects</span>
              <span className="code-badge">{subjects.length}</span>
            </div>
            <div className="subject-sidebar-list">
              {subjects.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className={`sidebar-item ${s.id === selectedSubject.id ? 'active' : ''}`}
                  onClick={() => onSelectSubject(s.id)}
                >
                  <div className="sidebar-item-top">
                    <span className="sidebar-item-code">{s.code}</span>
                    <span className="sidebar-item-count">{s.materials.length}</span>
                  </div>
                  <div className="sidebar-item-title">{s.title}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="roster-card">
            <div className="roster-card-head">Course Roster</div>

            <div className="teacher-box" style={{ margin: '0 0 0.9rem' }}>
              <div className="teacher-box-label">Lead Instructor</div>
              <div className="teacher-box-name">
                {leadTeacher ? leadTeacher.name : 'Instructor'}
              </div>
            </div>

            <div className="roster-bar-head" style={{ marginBottom: '0.5rem' }}>
              <span className="roster-label">Enrolled Students</span>
              <span className="roster-count-mono">{selectedSubject.studentIds.length}</span>
            </div>

            <div className="subject-tags">
              {selectedSubject.studentIds.length === 0 ? (
                <span className="muted-dash">No students enrolled yet</span>
              ) : (
                selectedSubject.studentIds.map((id) => {
                  const st = users.find((u) => u.id === id);
                  return st ? (
                    <span key={id} className="subject-tag student-tag">
                      {st.name}
                    </span>
                  ) : null;
                })
              )}
            </div>
          </div>
        </aside>

        <div className="materials-feed">
          {currentUser.role === 'teacher' && showNoteForm && (
            <NoteComposer
              selectedSubject={selectedSubject}
              currentUser={currentUser}
              onPublish={async (payload) => {
                await onAddMaterial(selectedSubject.id, payload);
                setShowNoteForm(false);
              }}
            />
          )}

          {isFilteringByDate ? (
            <div className="empty-state">
              <div className="empty-state-title">Filtering notes for {filterDate}...</div>
            </div>
          ) : visibleMaterials.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-title">
                {filterDate
                  ? `No lecture notes published on ${filterDate}`
                  : 'No lecture notes in this subject yet'}
              </div>
              <p className="empty-state-desc">
                {filterDate
                  ? 'Clear the date filter to view all notes for this subject.'
                  : 'Teachers can publish structured notes, proofs, and code snippets here.'}
              </p>
              {filterDate ? (
                <button
                  type="button"
                  className="btn btn-sm"
                  style={{ marginTop: '0.9rem' }}
                  onClick={() => setFilterDate('')}
                >
                  Clear Date Filter
                </button>
              ) : (
                currentUser.role === 'teacher' &&
                !showNoteForm && (
                  <button
                    type="button"
                    className="btn btn-sm btn-red"
                    style={{ marginTop: '0.9rem' }}
                    onClick={() => setShowNoteForm(true)}
                  >
                    <PlusIcon size={14} />
                    <span>Create First Lecture Note</span>
                  </button>
                )
              )}
            </div>
          ) : (
            visibleMaterials.map((mat) => (
              <NoteCard
                key={mat.id}
                material={mat}
                author={users.find((u) => u.id === mat.authorId)}
                currentUser={currentUser}
                onRequestDelete={setDeletingMaterial}
                onAddComment={(material, text) =>
                  onAddComment(selectedSubject.id, material, text)
                }
                onDeleteComment={(material, commentId) =>
                  onDeleteComment(selectedSubject.id, material, commentId)
                }
                onSwitchToStudent={onSwitchToStudent}
              />
            ))
          )}
        </div>
      </div>

      <ConfirmModal
        open={Boolean(deletingMaterial)}
        title="Delete Lecture Note?"
        description={
          deletingMaterial
            ? `Are you sure you want to permanently delete "${deletingMaterial.title}"?`
            : ''
        }
        confirmLabel="Delete Note"
        isBusy={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingMaterial(null)}
      />
    </section>
  );
}

import React, { useState, useMemo } from 'react';
import ConfirmModal from '../components/ConfirmModal.jsx';
import {
  BookOpenIcon,
  FileTextIcon,
  GraduationCapIcon,
  ShieldIcon,
  PlusIcon,
  ArrowRightIcon,
  CheckIcon,
} from '../components/Icons.jsx';

export default function SubjectsPage({
  subjects,
  users,
  currentUser,
  onToggleMembership,
  onOpenNewSubjectModal,
  onOpenNotes,
}) {
  const [confirmLeaveSubject, setConfirmLeaveSubject] = useState(null);

  const isTeacher = currentUser.role === 'teacher';

  const myActiveCount = useMemo(() => {
    if (isTeacher) {
      return subjects.filter(
        (s) => s.leadTeacherId === currentUser.id || s.coTeacherIds.includes(currentUser.id)
      ).length;
    }
    return subjects.filter((s) => s.studentIds.includes(currentUser.id)).length;
  }, [subjects, currentUser, isTeacher]);

  const totalNotesCount = useMemo(
    () => subjects.reduce((sum, s) => sum + (s.materials?.length || 0), 0),
    [subjects]
  );

  const totalStudentsCount = useMemo(
    () => Math.max(users.filter((u) => u.role === 'student').length, 1),
    [users]
  );

  const handleMembershipClick = (sub, isLeaving) => {
    if (isLeaving) {
      setConfirmLeaveSubject(sub);
    } else {
      onToggleMembership(sub.id);
    }
  };

  return (
    <section className="admin-page">
      {/* Page Header */}
      <div className="page-header-row">
        <div>
          <h1 className="page-title">Subjects &amp; Enrollment</h1>
          <p className="page-subtitle">
            Academic course catalog, instructor rosters, and student enrollment status.
          </p>
        </div>

        <div className="page-header-actions">
          {isTeacher ? (
            <button type="button" className="btn btn-red" onClick={onOpenNewSubjectModal}>
              <PlusIcon size={15} />
              <span>Create New Subject</span>
            </button>
          ) : (
            <span className="role-pill student">
              <span className="role-pill-dot" />
              Click &quot;Join as Student&quot; to enroll
            </span>
          )}
        </div>
      </div>

      {/* Compact 3-Column Stats Bar */}
      <div className="kpi-grid kpi-grid-3">
        <div className="kpi-card kpi-subjects">
          <div className="kpi-card-head">
            <span className="kpi-label">Total Courses</span>
            <span className="kpi-icon-box kpi-icon-neutral">
              <BookOpenIcon size={15} />
            </span>
          </div>
          <div className="kpi-value">{subjects.length}</div>
          <div className="kpi-sub">Fall 2026 catalog</div>
        </div>

        <div className={`kpi-card ${isTeacher ? 'kpi-teacher' : 'kpi-student'}`}>
          <div className="kpi-card-head">
            <span className="kpi-label">
              {isTeacher ? 'Teaching Load' : 'Enrolled Courses'}
            </span>
            <span
              className={`kpi-icon-box ${
                isTeacher ? 'kpi-icon-teacher' : 'kpi-icon-student'
              }`}
            >
              {isTeacher ? <ShieldIcon size={15} /> : <GraduationCapIcon size={15} />}
            </span>
          </div>
          <div className="kpi-value">{myActiveCount}</div>
          <div className="kpi-sub">
            {isTeacher
              ? `Assigned to ${currentUser.name}`
              : `of ${subjects.length} available courses`}
          </div>
        </div>

        <div className="kpi-card kpi-notes">
          <div className="kpi-card-head">
            <span className="kpi-label">Published Notes</span>
            <span className="kpi-icon-box kpi-icon-slate">
              <FileTextIcon size={15} />
            </span>
          </div>
          <div className="kpi-value">{totalNotesCount}</div>
          <div className="kpi-sub">Across all subjects</div>
        </div>
      </div>

      {/* Course Grid */}
      {subjects.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-title">No subjects available yet</div>
          <p className="empty-state-desc">
            Teachers can create a new subject to publish lecture notes.
          </p>
          {isTeacher && (
            <button
              type="button"
              className="btn btn-red btn-sm"
              style={{ marginTop: '1rem' }}
              onClick={onOpenNewSubjectModal}
            >
              <PlusIcon size={14} />
              <span>Create First Subject</span>
            </button>
          )}
        </div>
      ) : (
        <div className="subjects-grid">
          {subjects.map((sub) => {
            const leadTeacher = users.find((u) => u.id === sub.leadTeacherId);
            const coTeachers = users.filter((u) => sub.coTeacherIds.includes(u.id));
            const enrolledStudents = users.filter((u) => sub.studentIds.includes(u.id));

            const isStudentEnrolled = sub.studentIds.includes(currentUser.id);
            const isLeadTeacher = sub.leadTeacherId === currentUser.id;
            const isCoTeacher = sub.coTeacherIds.includes(currentUser.id);

            const enrollmentRatio = Math.min(
              100,
              Math.round((enrolledStudents.length / totalStudentsCount) * 100)
            );

            return (
              <article
                key={sub.id}
                className={`subject-card ${
                  isStudentEnrolled
                    ? 'enrolled'
                    : isLeadTeacher || isCoTeacher
                    ? 'teaching'
                    : ''
                }`}
              >
                <div className="subject-card-main">
                  <div className="subject-header-row">
                    <div className="subject-code-group">
                      <span className="subject-code">{sub.code}</span>
                      {sub.credits && (
                        <span className="subject-credits">{sub.credits}</span>
                      )}
                    </div>

                    {isLeadTeacher && (
                      <span className="role-pill teacher">
                        <span className="role-pill-dot" />
                        Lead Instructor
                      </span>
                    )}
                    {!isLeadTeacher && isCoTeacher && (
                      <span className="role-pill teacher">
                        <span className="role-pill-dot" />
                        Co-Instructor
                      </span>
                    )}
                    {isStudentEnrolled && (
                      <span className="role-pill student">
                        <span className="role-pill-dot" />
                        Enrolled
                      </span>
                    )}
                  </div>

                  <h2 className="subject-title">{sub.title}</h2>
                  <div className="subject-semester">{sub.semester}</div>
                  <p className="subject-desc">{sub.description}</p>

                  {/* Instructor Block */}
                  <div className="teacher-box">
                    <div className="teacher-box-label">Course Instructor</div>
                    <div className="teacher-box-name">
                      {leadTeacher ? leadTeacher.name : 'Faculty Instructor'}
                    </div>
                    {coTeachers.length > 0 && (
                      <div className="teacher-box-co">
                        Co-Instructors: {coTeachers.map((t) => t.name).join(', ')}
                      </div>
                    )}
                  </div>

                  {/* Enrollment Progress & Roster */}
                  <div className="roster-preview">
                    <div className="roster-bar-head">
                      <span className="roster-label">Enrolled Students</span>
                      <span className="roster-count-mono">
                        {enrolledStudents.length} / {totalStudentsCount}
                      </span>
                    </div>
                    <div className="progress-track" aria-hidden="true">
                      <div
                        className="progress-fill"
                        style={{ width: `${enrollmentRatio}%` }}
                      />
                    </div>
                    <div className="subject-tags">
                      {enrolledStudents.length === 0 ? (
                        <span className="muted-dash">No students enrolled yet</span>
                      ) : (
                        enrolledStudents.map((st) => (
                          <span
                            key={st.id}
                            className={`subject-tag ${
                              st.id === currentUser.id ? 'student-tag' : ''
                            }`}
                          >
                            {st.name}
                            {st.id === currentUser.id ? ' (You)' : ''}
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                </div>

                <div className="subject-actions">
                  {currentUser.role === 'student' ? (
                    <button
                      type="button"
                      className={`btn btn-sm ${
                        isStudentEnrolled ? 'btn-outline-red' : 'btn-green'
                      }`}
                      onClick={() => handleMembershipClick(sub, isStudentEnrolled)}
                    >
                      {isStudentEnrolled ? (
                        <>
                          <CheckIcon size={14} />
                          <span>Enrolled (Leave)</span>
                        </>
                      ) : (
                        <>
                          <PlusIcon size={14} />
                          <span>Join as Student</span>
                        </>
                      )}
                    </button>
                  ) : isLeadTeacher ? (
                    <span className="subject-owner-note">Assigned Lead Course</span>
                  ) : (
                    <button
                      type="button"
                      className={`btn btn-sm ${
                        isCoTeacher ? 'btn-outline-red' : 'btn-red'
                      }`}
                      onClick={() => handleMembershipClick(sub, isCoTeacher)}
                    >
                      {isCoTeacher ? (
                        <>
                          <CheckIcon size={14} />
                          <span>Co-Instructor (Leave)</span>
                        </>
                      ) : (
                        <>
                          <PlusIcon size={14} />
                          <span>Join as Teacher</span>
                        </>
                      )}
                    </button>
                  )}

                  <button
                    type="button"
                    className="btn btn-sm btn-black"
                    onClick={() => onOpenNotes(sub.id)}
                  >
                    <span>Lecture Notes ({sub.materials.length})</span>
                    <ArrowRightIcon size={13} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ConfirmModal
        open={Boolean(confirmLeaveSubject)}
        title="Leave Course?"
        description={
          confirmLeaveSubject
            ? `Are you sure you want to leave "${confirmLeaveSubject.code}: ${confirmLeaveSubject.title}"?`
            : ''
        }
        confirmLabel="Leave Course"
        onConfirm={() => {
          if (confirmLeaveSubject) {
            onToggleMembership(confirmLeaveSubject.id);
          }
          setConfirmLeaveSubject(null);
        }}
        onCancel={() => setConfirmLeaveSubject(null)}
      />
    </section>
  );
}

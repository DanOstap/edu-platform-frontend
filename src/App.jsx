import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { INITIAL_USERS, INITIAL_SUBJECTS } from './data/initialData.js';
import { studentsApi } from './api/studentsApi.js';
import { teachersApi } from './api/teachersApi.js';
import { notesApi } from './api/notesApi.js';
import { subjectsApi } from './api/subjectsApi.js';
import { commentsApi } from './api/commentsApi.js';
import { ToastProvider, useToast } from './context/ToastContext.jsx';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { useRouter } from './utils/router.js';
import { formatDisplayDate } from './utils/formatters.js';

import Sidebar from './components/Sidebar.jsx';
import Topbar from './components/Topbar.jsx';
import NewSubjectModal from './components/NewSubjectModal.jsx';
import ToastContainer from './components/ToastContainer.jsx';
import AuthPage from './pages/AuthPage.jsx';
import DirectoryPage from './pages/DirectoryPage.jsx';
import SubjectsPage from './pages/SubjectsPage.jsx';
import MaterialsPage from './pages/MaterialsPage.jsx';

function WorkspaceApp({
  users,
  setUsers,
  subjects,
  setSubjects,
  backendStatus,
  isDirectoryLoading,
  directoryError,
  onSyncDirectory,
}) {
  const { currentUser, demoLogin, logout } = useAuth();
  const { showToast } = useToast();
  const { route, navigate } = useRouter();

  const [selectedSubjectId, setSelectedSubjectId] = useState(
    () => subjects[0]?.id || null
  );
  const [showNewSubjectModal, setShowNewSubjectModal] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const totalNotesCount = useMemo(
    () => subjects.reduce((sum, s) => sum + (s.materials?.length || 0), 0),
    [subjects]
  );

  // Sync URL subjectId into selectedSubjectId
  useEffect(() => {
    if (route.page === 'materials' && route.subjectId) {
      setSelectedSubjectId(route.subjectId);
    }
  }, [route.page, route.subjectId]);

  // Route guard: redirect unauthenticated to /login and root to /directory
  useEffect(() => {
    if (!currentUser && route.page !== 'login') {
      navigate('/login', { replace: true });
    } else if (currentUser && (route.page === 'login' || route.page === 'root')) {
      navigate('/directory', { replace: true });
    }
  }, [currentUser, route.page, navigate]);

  const selectedSubject = useMemo(
    () => subjects.find((s) => s.id === selectedSubjectId) || subjects[0] || null,
    [subjects, selectedSubjectId]
  );

  // Update user profile (PUT /Students/{id} or /Teachers/{id} + local state)
  const handleEditUser = async (user, { firstName, surname, email, meta }) => {
    const fullName = [firstName, surname].filter(Boolean).join(' ') || user.name;

    if (backendStatus === 'connected' && user.apiId != null) {
      try {
        const updated =
          user.role === 'teacher'
            ? await teachersApi.update(user.apiId, {
                firstName,
                surname,
                subjectName: meta,
                email,
              })
            : await studentsApi.update(user.apiId, {
                firstName,
                surname,
                group: meta,
                email,
              });
        setUsers((prev) => prev.map((u) => (u.id === user.id ? updated : u)));
        showToast(`Updated ${updated.name} on server.`, 'success');
        return;
      } catch (err) {
        if (err?.status >= 400 && err?.status < 500 && err?.status !== 404 && err?.status !== 405) {
          showToast(err.message || 'Failed to update profile.', 'error');
          throw err;
        }
      }
    }

    setUsers((prev) =>
      prev.map((u) => {
        if (u.id !== user.id) return u;
        return u.role === 'teacher'
          ? { ...u, firstName, surname, name: fullName, email, title: meta, subjectName: meta }
          : { ...u, firstName, surname, name: fullName, email, group: meta };
      })
    );
    showToast(`Updated ${fullName}.`, 'success');
  };

  // Delete user (DELETE /Students/{id} or /Teachers/{id} + local state)
  const handleDeleteUser = async (user) => {
    if (backendStatus === 'connected' && user.apiId != null) {
      try {
        if (user.role === 'teacher') {
          await teachersApi.remove(user.apiId);
        } else {
          await studentsApi.remove(user.apiId);
        }
        setUsers((prev) => prev.filter((u) => u.id !== user.id));
        showToast(`Removed ${user.name} from server.`, 'success');
        return;
      } catch (err) {
        if (err?.status && err.status !== 404) {
          showToast(err.message || 'Failed to delete user.', 'error');
          return;
        }
      }
    }

    setUsers((prev) => prev.filter((u) => u.id !== user.id));
    showToast(`Removed ${user.name}.`, 'info');
  };

  // Toggle enrollment or co-teaching
  const handleToggleSubjectMembership = async (subjectId) => {
    if (!currentUser) return;
    const target = subjects.find((s) => s.id === subjectId);
    if (!target) return;

    if (backendStatus === 'connected' && target.apiId != null) {
      try {
        await subjectsApi.toggleEnrollment(target.apiId);
      } catch {
        // Backend enrollment endpoint not implemented yet — update locally
      }
    }

    let actionMessage = '';
    setSubjects((prev) =>
      prev.map((sub) => {
        if (sub.id !== subjectId) return sub;

        if (currentUser.role === 'student') {
          const isEnrolled = sub.studentIds.includes(currentUser.id);
          actionMessage = isEnrolled
            ? `Left ${sub.code}: ${sub.title}`
            : `Enrolled in ${sub.code}: ${sub.title}`;
          return {
            ...sub,
            studentIds: isEnrolled
              ? sub.studentIds.filter((id) => id !== currentUser.id)
              : [...sub.studentIds, currentUser.id],
          };
        }

        if (sub.leadTeacherId === currentUser.id) return sub;
        const isCoTeacher = sub.coTeacherIds.includes(currentUser.id);
        actionMessage = isCoTeacher
          ? `Left co-teaching ${sub.code}`
          : `Joined ${sub.code} as Co-Instructor`;
        return {
          ...sub,
          coTeacherIds: isCoTeacher
            ? sub.coTeacherIds.filter((id) => id !== currentUser.id)
            : [...sub.coTeacherIds, currentUser.id],
        };
      })
    );

    if (actionMessage) {
      showToast(actionMessage, 'success');
    }
  };

  // Create subject (POST /Subjects when available, fallback to local state)
  const handleCreateSubject = async ({ code, title, semester, description }) => {
    if (!currentUser) return;

    if (backendStatus === 'connected' && currentUser.apiId != null) {
      try {
        const created = await subjectsApi.create({
          title,
          teacherApiId: currentUser.apiId,
          code,
          semester,
          description,
        });
        setSubjects((prev) => [created, ...prev]);
        setSelectedSubjectId(created.id);
        showToast(`Subject "${created.title}" created on server.`, 'success');
        return;
      } catch {
        // Backend SubjectController not ready yet — fall back to local creation
      }
    }

    const created = {
      id: `sub-${Date.now()}`,
      code: code || `CS-${400 + subjects.length}`,
      title,
      department: currentUser.department || 'Faculty of Computer Science',
      semester: semester || 'Fall Semester',
      credits: '5 ECTS',
      leadTeacherId: currentUser.id,
      coTeacherIds: [],
      studentIds: [],
      description:
        description ||
        'University course featuring lectures, seminars, and hands-on lab assignments.',
      materials: [],
    };

    setSubjects((prev) => [created, ...prev]);
    setSelectedSubjectId(created.id);
    showToast(`Created subject "${created.title}".`, 'success');
  };

  // Publish lecture note (POST /Notes when available, fallback to local state)
  const handleAddMaterial = async (subjectId, payload) => {
    if (!currentUser || currentUser.role !== 'teacher') return;
    const subject = subjects.find((s) => s.id === subjectId);
    if (!subject) return;

    let createdNote = null;
    if (backendStatus === 'connected') {
      try {
        const apiNote = await notesApi.create({
          title: payload.title,
          content: payload.content,
          isoDate: payload.isoDate,
          teacherApiId: currentUser.apiId ?? 1,
          subjectApiId: subject.apiId ?? null,
        });
        createdNote = {
          ...apiNote,
          category: payload.category,
          readTime: payload.readTime,
          summary: payload.summary || apiNote.summary,
          codeSnippet: payload.codeSnippet,
          authorId: currentUser.id,
        };
      } catch {
        // Fallback when NoteController is not yet implemented on backend
      }
    }

    if (!createdNote) {
      createdNote = {
        id: `mat-${Date.now()}`,
        category: payload.category,
        code: `NOTE-0${subject.materials.length + 1}`,
        title: payload.title,
        authorId: currentUser.id,
        isoDate: payload.isoDate,
        date: formatDisplayDate(payload.isoDate),
        readTime: payload.readTime,
        verified: true,
        summary: payload.summary || 'Key summary of the lecture note.',
        content: payload.content,
        codeSnippet: payload.codeSnippet,
        comments: [],
      };
    }

    setSubjects((prev) =>
      prev.map((sub) =>
        sub.id === subjectId
          ? { ...sub, materials: [createdNote, ...sub.materials] }
          : sub
      )
    );
    showToast(`Published "${createdNote.title}".`, 'success');
  };

  // Delete lecture note (DELETE /Notes/{id} when available, fallback to local)
  const handleDeleteMaterial = async (subjectId, material) => {
    if (backendStatus === 'connected' && material.apiId != null) {
      try {
        await notesApi.remove(material.apiId);
      } catch {
        // Fallback to local removal
      }
    }

    setSubjects((prev) =>
      prev.map((sub) =>
        sub.id === subjectId
          ? { ...sub, materials: sub.materials.filter((m) => m.id !== material.id) }
          : sub
      )
    );
    showToast(`Deleted "${material.title}".`, 'info');
  };

  // Student-only comment creation (POST /Comments on WARP_Project)
  const handleAddComment = async (subjectId, material, text) => {
    if (!currentUser || currentUser.role !== 'student') return;

    const subject = subjects.find((s) => s.id === subjectId);
    const leadTeacher = subject ? users.find((u) => u.id === subject.leadTeacherId) : null;
    const teacherApiId = material.teacherApiId ?? leadTeacher?.apiId ?? 1;
    const studentApiId = currentUser.apiId ?? 1;

    let createdComment = null;
    if (backendStatus === 'connected') {
      try {
        const apiComment = await commentsApi.create({
          text,
          teacherApiId,
          studentApiId,
        });
        createdComment = {
          ...apiComment,
          authorId: currentUser.id,
          authorName: currentUser.name,
          group: currentUser.group || apiComment.group || 'Student',
        };
      } catch {
        // Fallback locally if backend is unreachable
      }
    }

    const newComment = createdComment || {
      id: `c-${Date.now()}`,
      authorId: currentUser.id,
      authorName: currentUser.name,
      group: currentUser.group || 'Student',
      createdAt: 'Just now',
      text,
    };

    setSubjects((prev) =>
      prev.map((sub) => {
        if (sub.id !== subjectId) return sub;
        return {
          ...sub,
          materials: sub.materials.map((mat) =>
            mat.id === material.id
              ? { ...mat, comments: [...(mat.comments || []), newComment] }
              : mat
          ),
        };
      })
    );
    showToast(createdComment ? 'Comment saved to server.' : 'Comment posted.', 'success');
  };

  const handleDeleteComment = async (subjectId, material, commentId) => {
    setSubjects((prev) =>
      prev.map((sub) => {
        if (sub.id !== subjectId) return sub;
        return {
          ...sub,
          materials: sub.materials.map((mat) =>
            mat.id === material.id
              ? { ...mat, comments: (mat.comments || []).filter((c) => c.id !== commentId) }
              : mat
          ),
        };
      })
    );
    showToast('Comment removed from view.', 'info');
  };

  if (!currentUser) {
    return (
      <>
        <AuthPage onAuthenticated={() => navigate('/directory')} />
        <ToastContainer />
      </>
    );
  }

  const activePage = route.page === 'root' ? 'directory' : route.page;

  return (
    <div className="admin-shell">
      <Sidebar
        currentUser={currentUser}
        activePage={activePage}
        usersCount={users.length}
        subjectsCount={subjects.length}
        totalNotesCount={totalNotesCount}
        selectedSubject={selectedSubject}
        backendStatus={backendStatus}
        isSyncing={isDirectoryLoading}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        onNavigate={(path) => navigate(path)}
        onSyncApi={onSyncDirectory}
        onSwitchDemoRole={() => {
          const nextRole = currentUser.role === 'teacher' ? 'student' : 'teacher';
          demoLogin(nextRole);
          showToast(`Switched view to ${nextRole}.`, 'info');
        }}
        onSignOut={() => {
          setIsSidebarOpen(false);
          logout();
          navigate('/login', { replace: true });
          showToast('Signed out.', 'info');
        }}
      />

      <div className="admin-main">
        <Topbar
          activePage={activePage}
          selectedSubject={selectedSubject}
          currentUser={currentUser}
          backendStatus={backendStatus}
          isSyncing={isDirectoryLoading}
          onOpenMobileMenu={() => setIsSidebarOpen(true)}
          onSyncApi={onSyncDirectory}
          onOpenNewSubject={() => setShowNewSubjectModal(true)}
          onNavigate={(path) => navigate(path)}
        />

        <main className="main-container">
          {(route.page === 'directory' || route.page === 'root') && (
            <DirectoryPage
              users={users}
              subjects={subjects}
              currentUser={currentUser}
              backendStatus={backendStatus}
              isLoading={isDirectoryLoading}
              loadError={directoryError}
              onRetryLoad={onSyncDirectory}
              onEditUser={handleEditUser}
              onDeleteUser={handleDeleteUser}
            />
          )}

          {route.page === 'subjects' && (
            <SubjectsPage
              subjects={subjects}
              users={users}
              currentUser={currentUser}
              onToggleMembership={handleToggleSubjectMembership}
              onOpenNewSubjectModal={() => setShowNewSubjectModal(true)}
              onOpenNotes={(subjectId) => {
                setSelectedSubjectId(subjectId);
                navigate(`/subjects/${encodeURIComponent(subjectId)}/notes`);
              }}
            />
          )}

          {route.page === 'materials' && (
            <MaterialsPage
              subjects={subjects}
              selectedSubject={selectedSubject}
              users={users}
              currentUser={currentUser}
              backendStatus={backendStatus}
              onSelectSubject={(subjectId) => {
                setSelectedSubjectId(subjectId);
                navigate(`/subjects/${encodeURIComponent(subjectId)}/notes`);
              }}
              onAddMaterial={handleAddMaterial}
              onDeleteMaterial={handleDeleteMaterial}
              onAddComment={handleAddComment}
              onDeleteComment={handleDeleteComment}
              onSwitchToStudent={() => {
                demoLogin('student');
                showToast('Switched view to student.', 'info');
              }}
            />
          )}
        </main>
      </div>

      <NewSubjectModal
        open={showNewSubjectModal}
        onClose={() => setShowNewSubjectModal(false)}
        onCreate={handleCreateSubject}
      />

      <ToastContainer />
    </div>
  );
}

export default function App() {
  const [users, setUsers] = useState(INITIAL_USERS);
  const [subjects, setSubjects] = useState(INITIAL_SUBJECTS);
  const [backendStatus, setBackendStatus] = useState('demo'); // 'connected' | 'demo'
  const [isDirectoryLoading, setIsDirectoryLoading] = useState(false);
  const [directoryError, setDirectoryError] = useState('');

  const syncWithBackend = useCallback(async (signal) => {
    setIsDirectoryLoading(true);
    setDirectoryError('');
    try {
      const [teachers, students] = await Promise.all([
        teachersApi.getAll(signal),
        studentsApi.getAll(signal),
      ]);
      if (signal?.aborted) return;

      const combined = [...teachers, ...students];
      if (combined.length > 0) {
        setUsers(combined);
      }
      setBackendStatus('connected');

      // Hydrate notes, comments, and optional subjects from backend
      const [apiSubjects, apiNotes, apiComments] = await Promise.all([
        subjectsApi.getAll(signal).catch(() => null),
        notesApi.getAll(signal).catch(() => null),
        commentsApi.getAll(signal).catch(() => null),
      ]);
      if (signal?.aborted) return;

      const teacherIds = teachers.map((t) => t.id);
      const studentIds = students.map((s) => s.id);
      const mapDemoTeacherId = (legacyId) => {
        const match = /^u-t(\d+)$/.exec(legacyId || '');
        if (match) {
          const candidate = `teacher-${match[1]}`;
          if (teacherIds.includes(candidate)) return candidate;
        }
        return teacherIds.includes(legacyId) ? legacyId : teacherIds[0] || legacyId;
      };
      const mapDemoStudentIds = (legacyList = []) =>
        legacyList
          .map((legacyId) => {
            const match = /^u-s(\d+)$/.exec(legacyId || '');
            return match ? `student-${match[1]}` : legacyId;
          })
          .filter((id) => studentIds.includes(id));

      const commentsList = Array.isArray(apiComments) ? apiComments : [];
      const enrichedNotes = Array.isArray(apiNotes)
        ? apiNotes.map((note) => ({
            ...note,
            comments: commentsList.filter(
              (c) => note.teacherApiId != null && c.teacherApiId === note.teacherApiId
            ),
          }))
        : null;

      if (Array.isArray(apiSubjects) && apiSubjects.length > 0) {
        setSubjects(
          apiSubjects.map((sub, idx) => ({
            ...sub,
            materials: enrichedNotes
              ? enrichedNotes.filter((n) => n.subjectId === sub.id || (!n.subjectId && idx === 0))
              : sub.materials,
          }))
        );
      } else {
        const baseSubjects = INITIAL_SUBJECTS.map((sub, idx) => ({
          ...sub,
          apiId: idx + 1,
          leadTeacherId: mapDemoTeacherId(sub.leadTeacherId),
          coTeacherIds: sub.coTeacherIds
            .map(mapDemoTeacherId)
            .filter((id) => id && id !== mapDemoTeacherId(sub.leadTeacherId)),
          studentIds: mapDemoStudentIds(sub.studentIds),
          materials: enrichedNotes
            ? enrichedNotes.filter((n) => n.subjectId === sub.id || (!n.subjectId && idx === 0))
            : sub.materials,
        }));

        if (enrichedNotes) {
          const knownSubIds = new Set(baseSubjects.map((s) => s.id));
          const extraSubjectIds = [
            ...new Set(enrichedNotes.map((n) => n.subjectId).filter((id) => id && !knownSubIds.has(id))),
          ];
          for (const extraId of extraSubjectIds) {
            const subNotes = enrichedNotes.filter((n) => n.subjectId === extraId);
            const numericId = Number(extraId.replace('sub-', '')) || null;
            const leadTeacher = teachers.find((t) => t.apiId === subNotes[0]?.teacherApiId);
            baseSubjects.push({
              id: extraId,
              apiId: numericId,
              code: `CS-${400 + (numericId || baseSubjects.length)}`,
              title: leadTeacher?.subjectName || `Academic Course #${numericId ?? baseSubjects.length + 1}`,
              department: leadTeacher?.department || 'Faculty of Computer Science',
              semester: 'Fall Semester 2026',
              credits: '5 ECTS',
              leadTeacherId: leadTeacher?.id || teacherIds[0] || null,
              coTeacherIds: [],
              studentIds: studentIds.slice(0, 4),
              description: 'Course synchronized from WARP_Project lecture notes.',
              materials: subNotes,
            });
          }
        }

        setSubjects(baseSubjects);
      }
    } catch {
      if (signal?.aborted) return;
      setBackendStatus('demo');
      setDirectoryError(
        'WARP_Project backend is not reachable at /api — showing local demo data.'
      );
    } finally {
      if (!signal?.aborted) {
        setIsDirectoryLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    syncWithBackend(controller.signal);
    return () => controller.abort();
  }, [syncWithBackend]);

  const handleUserRegistered = useCallback((newUser) => {
    setUsers((prev) => {
      if (prev.some((u) => u.id === newUser.id)) {
        return prev.map((u) => (u.id === newUser.id ? newUser : u));
      }
      return [newUser, ...prev];
    });
  }, []);

  return (
    <ToastProvider>
      <AuthProvider users={users} onUserRegistered={handleUserRegistered}>
        <WorkspaceApp
          users={users}
          setUsers={setUsers}
          subjects={subjects}
          setSubjects={setSubjects}
          backendStatus={backendStatus}
          isDirectoryLoading={isDirectoryLoading}
          directoryError={directoryError}
          onSyncDirectory={() => syncWithBackend()}
        />
      </AuthProvider>
    </ToastProvider>
  );
}

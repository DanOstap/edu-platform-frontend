import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { ArrowRightIcon, ShieldIcon, GraduationCapIcon } from '../components/Icons.jsx';

export default function AuthPage({ onAuthenticated }) {
  const { login, register, demoLogin } = useAuth();
  const { showToast } = useToast();

  const [authMode, setAuthMode] = useState('login');
  const [authError, setAuthError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Login fields
  const [loginEmail, setLoginEmail] = useState('a.volkov@faculty.edu');
  const [loginPassword, setLoginPassword] = useState('');

  // Registration fields
  const [regRole, setRegRole] = useState('student');
  const [regFirstName, setRegFirstName] = useState('');
  const [regSurname, setRegSurname] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [regMeta, setRegMeta] = useState('');

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setAuthError('');
    setIsSubmitting(true);

    try {
      const result = await login({ email: loginEmail, password: loginPassword });
      showToast(
        result.source === 'api'
          ? `Signed in via API as ${result.user.name}`
          : `Signed in (demo mode) as ${result.user.name}`,
        'success'
      );
      onAuthenticated();
    } catch (err) {
      setAuthError(err.message || 'Sign in failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setAuthError('');

    if (regPassword.length < 6) {
      setAuthError('Password must be at least 6 characters long.');
      return;
    }
    if (regPassword !== regConfirmPassword) {
      setAuthError('Passwords do not match.');
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await register({
        role: regRole,
        firstName: regFirstName,
        surname: regSurname,
        email: regEmail,
        password: regPassword,
        meta: regMeta,
      });
      showToast(
        result.source === 'api'
          ? `Account created on server for ${result.user.name}`
          : `Account created locally (demo mode) for ${result.user.name}`,
        'success'
      );
      onAuthenticated();
    } catch (err) {
      setAuthError(err.message || 'Registration failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDemo = (role) => {
    const user = demoLogin(role);
    if (user) {
      showToast(`Signed in as demo ${role}: ${user.name}`, 'info');
      onAuthenticated();
    }
  };

  return (
    <div className="auth-wrapper">
      <aside className="auth-manifesto">
        <div>
          <div className="brand-row">
            <div className="brand-mark" aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
            </div>
            <div>
              <div className="brand-title">Faculty</div>
              <div className="auth-console-badge">FACULTY ACADEMIC PORTAL</div>
            </div>
          </div>

          <div className="manifesto-hero">
            <div className="manifesto-eyebrow">ACADEMIC OPERATIONS &amp; DIRECTORY</div>
            <h1>Structured control for faculty rosters, courses &amp; lecture notes.</h1>
            <p>
              Manage departmental instructors and student cohorts, publish structured
              course materials, generate PDF reports, and oversee student discussion
              from one unified console.
            </p>
          </div>
        </div>

        <div>
          <div className="legend-grid">
            <div className="legend-card is-teacher">
              <div className="legend-card-top">
                <span className="legend-badge red">
                  <ShieldIcon size={12} />
                  Teacher Role
                </span>
              </div>
              <div className="legend-card-title">Course &amp; Note Authoring</div>
              <div className="legend-card-desc">
                Manages directory profiles, creates subjects, and publishes structured
                lecture notes with code blocks.
              </div>
            </div>

            <div className="legend-card is-student">
              <div className="legend-card-top">
                <span className="legend-badge green">
                  <GraduationCapIcon size={12} />
                  Student Role
                </span>
              </div>
              <div className="legend-card-title">Enrollment &amp; Discussions</div>
              <div className="legend-card-desc">
                Enrolls in catalog courses in one click and posts questions directly
                under published lecture notes.
              </div>
            </div>
          </div>

          <div className="auth-manifesto-footer">
            <span>Semester: Fall 2026</span>
            <span>&middot;</span>
            <span>Role-Based Access Control</span>
          </div>
        </div>
      </aside>

      <main className="auth-panel-wrap">
        <div className="auth-panel">
          <div className="auth-panel-head">
            <h2 className="auth-panel-title">
              {authMode === 'login' ? 'Sign in to Console' : 'Create Account'}
            </h2>
            <p className="auth-panel-sub">
              {authMode === 'login'
                ? 'Authenticate with your university credentials or use demo access.'
                : 'Register a new Teacher or Student operator account.'}
            </p>
          </div>

          {import.meta.env.DEV && (
            <div className="demo-box">
              <div className="demo-box-title">DEV QUICK ACCESS (1-CLICK SIGN IN)</div>
              <div className="demo-buttons">
                <button
                  type="button"
                  className="btn btn-sm btn-red"
                  onClick={() => handleDemo('teacher')}
                >
                  <ShieldIcon size={14} />
                  <span>Teacher Demo</span>
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-green"
                  onClick={() => handleDemo('student')}
                >
                  <GraduationCapIcon size={14} />
                  <span>Student Demo</span>
                </button>
              </div>
            </div>
          )}

          <div className="tab-switcher">
            <button
              type="button"
              className={authMode === 'login' ? 'active' : ''}
              onClick={() => {
                setAuthMode('login');
                setAuthError('');
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              className={authMode === 'register' ? 'active' : ''}
              onClick={() => {
                setAuthMode('register');
                setAuthError('');
              }}
            >
              Create Account
            </button>
          </div>

          {authError && (
            <div className="alert-banner alert-error" role="alert">
              {authError}
            </div>
          )}

          {authMode === 'login' ? (
            <form onSubmit={handleLoginSubmit}>
              <div className="form-group">
                <label>University Email</label>
                <input
                  type="email"
                  className="form-control"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="a.volkov@faculty.edu or a.smirnov@student.faculty.edu"
                  required
                />
              </div>
              <div className="form-group">
                <label>Password</label>
                <input
                  type="password"
                  className="form-control"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                />
              </div>
              <button
                type="submit"
                className="btn btn-black"
                style={{ width: '100%', marginTop: '0.5rem' }}
                disabled={isSubmitting}
              >
                <span>{isSubmitting ? 'Signing in...' : 'Continue to Console'}</span>
                {!isSubmitting && <ArrowRightIcon size={15} />}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit}>
              <div className="form-group">
                <label>Choose Your Role</label>
                <div className="role-selector">
                  <button
                    type="button"
                    className={`role-option ${regRole === 'student' ? 'selected-student' : ''}`}
                    onClick={() => setRegRole('student')}
                  >
                    <span className="role-pill student" style={{ marginBottom: '0.45rem' }}>
                      <span className="role-pill-dot" />
                      Student
                    </span>
                    <div className="role-option-title">Student</div>
                    <div className="role-option-desc">Join subjects &amp; comment on notes</div>
                  </button>
                  <button
                    type="button"
                    className={`role-option ${regRole === 'teacher' ? 'selected-teacher' : ''}`}
                    onClick={() => setRegRole('teacher')}
                  >
                    <span className="role-pill teacher" style={{ marginBottom: '0.45rem' }}>
                      <span className="role-pill-dot" />
                      Teacher
                    </span>
                    <div className="role-option-title">Teacher</div>
                    <div className="role-option-desc">Create courses &amp; write notes</div>
                  </button>
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label>First Name</label>
                  <input
                    type="text"
                    className="form-control"
                    value={regFirstName}
                    onChange={(e) => setRegFirstName(e.target.value)}
                    placeholder="e.g. Thomas"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Surname</label>
                  <input
                    type="text"
                    className="form-control"
                    value={regSurname}
                    onChange={(e) => setRegSurname(e.target.value)}
                    placeholder="e.g. Reed"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  className="form-control"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="user@faculty.edu"
                  required
                />
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label>Password</label>
                  <input
                    type="password"
                    className="form-control"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Min. 6 characters"
                    minLength={6}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Confirm Password</label>
                  <input
                    type="password"
                    className="form-control"
                    value={regConfirmPassword}
                    onChange={(e) => setRegConfirmPassword(e.target.value)}
                    placeholder="Repeat password"
                    minLength={6}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>
                  {regRole === 'teacher' ? 'Subject / Academic Title' : 'Student Group'}
                </label>
                <input
                  type="text"
                  className="form-control"
                  value={regMeta}
                  onChange={(e) => setRegMeta(e.target.value)}
                  placeholder={
                    regRole === 'teacher' ? 'Algorithms / Associate Professor' : 'CS-231'
                  }
                />
              </div>

              <button
                type="submit"
                className={`btn ${regRole === 'teacher' ? 'btn-red' : 'btn-green'}`}
                style={{ width: '100%', marginTop: '0.5rem' }}
                disabled={isSubmitting}
              >
                <span>{isSubmitting ? 'Creating account...' : 'Create Account & Enter'}</span>
                {!isSubmitting && <ArrowRightIcon size={15} />}
              </button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}

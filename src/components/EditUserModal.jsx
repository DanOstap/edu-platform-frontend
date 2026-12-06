import React, { useState, useEffect } from 'react';
import { CloseIcon } from './Icons.jsx';

export default function EditUserModal({ user, onClose, onSave }) {
  const [firstName, setFirstName] = useState('');
  const [surname, setSurname] = useState('');
  const [email, setEmail] = useState('');
  const [meta, setMeta] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!user) return;
    const parts = (user.name || '').replace(/^(Prof\.|Dr\.)\s+/i, '').trim().split(/\s+/);
    setFirstName(user.firstName || parts[0] || '');
    setSurname(user.surname || parts.slice(1).join(' ') || '');
    setEmail(user.email || '');
    setMeta(user.role === 'teacher' ? user.subjectName || user.title || '' : user.group || '');
  }, [user]);

  useEffect(() => {
    if (!user) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !isSubmitting) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [user, isSubmitting, onClose]);

  if (!user) return null;

  const isTeacher = user.role === 'teacher';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      await onSave(user, {
        firstName: firstName.trim(),
        surname: surname.trim(),
        email: email.trim(),
        meta: meta.trim(),
      });
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) onClose();
      }}
    >
      <div className="modal-card" role="dialog" aria-modal="true" aria-labelledby="edit-user-title">
        <div className="modal-header">
          <div>
            <span className={`role-pill ${isTeacher ? 'teacher' : 'student'}`} style={{ marginBottom: '0.4rem' }}>
              <span className="role-pill-dot" />
              {isTeacher ? 'Teacher Profile' : 'Student Profile'}
            </span>
            <h3 id="edit-user-title" className="modal-title">
              Update {user.name}
            </h3>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close modal"
          >
            <CloseIcon size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-grid-2">
              <div className="form-group">
                <label>First Name</label>
                <input
                  type="text"
                  className="form-control"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>Surname</label>
                <input
                  type="text"
                  className="form-control"
                  value={surname}
                  onChange={(e) => setSurname(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                className="form-control"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>{isTeacher ? 'Subject / Academic Title' : 'Student Group'}</label>
              <input
                type="text"
                className="form-control"
                value={meta}
                onChange={(e) => setMeta(e.target.value)}
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-sm" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </button>
            <button
              type="submit"
              className={`btn btn-sm ${isTeacher ? 'btn-red' : 'btn-green'}`}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

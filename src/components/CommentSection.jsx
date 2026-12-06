import React, { useState } from 'react';
import { getInitials } from '../utils/formatters.js';
import { MessageSquareIcon, SwitchRoleIcon } from './Icons.jsx';

export default function CommentSection({
  material,
  currentUser,
  onAddComment,
  onDeleteComment,
  onSwitchToStudent,
}) {
  const [draft, setDraft] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const comments = material.comments || [];

  const handleSubmit = async (e) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || isSubmitting || currentUser.role !== 'student') return;
    setIsSubmitting(true);
    try {
      await onAddComment(material, text);
      setDraft('');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="comments-section">
      <div className="comments-header">
        <div className="comments-title">
          <MessageSquareIcon size={15} />
          <span>Student Discussion</span>
          <span className="code-badge">{comments.length}</span>
          <span className="role-pill student" style={{ fontSize: '0.68rem' }}>
            <span className="role-pill-dot" />
            Students Only
          </span>
        </div>
      </div>

      {comments.length === 0 ? (
        <div className="comments-empty">No student comments yet.</div>
      ) : (
        <div className="comment-list">
          {comments.map((c) => {
            const isOwner = c.authorId === currentUser.id;
            return (
              <div key={c.id} className="comment-item">
                <div className="comment-meta">
                  <div className="comment-author">
                    <span className="comment-avatar">{getInitials(c.authorName)}</span>
                    <span>{c.authorName}</span>
                    <span className="comment-group">&middot; {c.group}</span>
                  </div>
                  <div className="comment-meta-right">
                    <span className="comment-time">{c.createdAt}</span>
                    {isOwner && onDeleteComment && (
                      <button
                        type="button"
                        className="btn-link-danger"
                        onClick={() => onDeleteComment(material, c.id)}
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>
                <div className="comment-body">{c.text}</div>
              </div>
            );
          })}
        </div>
      )}

      {currentUser.role === 'student' ? (
        <form className="comment-form" onSubmit={handleSubmit}>
          <label className="comment-form-label">
            Commenting as Student ({currentUser.name})
          </label>
          <div className="comment-form-row">
            <input
              type="text"
              className="form-control"
              style={{ flex: 1, minWidth: '220px' }}
              placeholder="Write a comment or question about this lecture note..."
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              disabled={isSubmitting}
              required
            />
            <button type="submit" className="btn btn-sm btn-green" disabled={isSubmitting}>
              {isSubmitting ? 'Posting...' : 'Post Comment'}
            </button>
          </div>
        </form>
      ) : (
        <div className="teacher-comment-notice">
          <span>
            Commenting is restricted to <strong>Students only</strong>. You are viewing
            as Teacher ({currentUser.name}).
          </span>
          {import.meta.env.DEV && onSwitchToStudent && (
            <button
              type="button"
              className="btn btn-xs btn-green"
              onClick={onSwitchToStudent}
            >
              <SwitchRoleIcon size={13} />
              <span>Switch to Student</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}

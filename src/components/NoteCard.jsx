import React from 'react';
import CommentSection from './CommentSection.jsx';
import { TrashIcon, ShieldIcon } from './Icons.jsx';

export default function NoteCard({
  material,
  author,
  currentUser,
  onRequestDelete,
  onAddComment,
  onDeleteComment,
  onSwitchToStudent,
}) {
  const canDelete =
    currentUser.role === 'teacher' &&
    (!material.authorId || material.authorId === currentUser.id);

  return (
    <article className="material-card">
      <div className="material-card-top">
        <div className="material-badges">
          <span className="subject-code">{material.code}</span>
          <span className="role-pill student">{material.category}</span>
        </div>

        <div className="material-meta-right">
          <span className="material-date-mono">
            {material.date} &middot; {material.readTime} read
          </span>
          {canDelete && (
            <button
              type="button"
              className="btn btn-xs btn-outline-red"
              onClick={() => onRequestDelete(material)}
            >
              <TrashIcon size={13} />
              <span>Delete</span>
            </button>
          )}
        </div>
      </div>

      <h3 className="material-title">{material.title}</h3>

      {author && (
        <div className="material-author-row">
          <ShieldIcon size={13} />
          <span>Published by {author.name}</span>
        </div>
      )}

      {material.summary && <p className="material-summary">{material.summary}</p>}

      <div className="material-content">{material.content}</div>

      {material.codeSnippet && (
        <pre className="material-pre">
          <code>{material.codeSnippet}</code>
        </pre>
      )}

      <CommentSection
        material={material}
        currentUser={currentUser}
        onAddComment={onAddComment}
        onDeleteComment={onDeleteComment}
        onSwitchToStudent={onSwitchToStudent}
      />
    </article>
  );
}

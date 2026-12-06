import React, { useState } from 'react';
import { getTodayISO } from '../utils/formatters.js';
import { ShieldIcon, ArrowRightIcon } from './Icons.jsx';

export default function NoteComposer({ selectedSubject, currentUser, onPublish }) {
  const [category, setCategory] = useState('Lecture Note');
  const [readTime, setReadTime] = useState('15 min');
  const [isoDate, setIsoDate] = useState(() => getTodayISO());
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [content, setContent] = useState('');
  const [codeSnippet, setCodeSnippet] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleClear = () => {
    setTitle('');
    setSummary('');
    setContent('');
    setCodeSnippet('');
    setIsoDate(getTodayISO());
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await onPublish({
        category,
        readTime: readTime.trim() || '15 min',
        isoDate: isoDate || getTodayISO(),
        title: title.trim(),
        summary: summary.trim(),
        content: content.trim(),
        codeSnippet: codeSnippet.trim(),
      });
      handleClear();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="note-composer-card">
      <div className="note-composer-head">
        <div>
          <span className="role-pill teacher" style={{ marginBottom: '0.4rem' }}>
            <ShieldIcon size={12} />
            Teacher Authoring Panel
          </span>
          <h3 className="note-composer-title">
            Publish Lecture Note for {selectedSubject.code}
          </h3>
        </div>
        <span className="note-composer-author">
          Author: <strong>{currentUser.name}</strong>
        </span>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="form-grid-3">
          <div className="form-group">
            <label>Note Type</label>
            <select
              className="form-control"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="Lecture Note">Lecture Note</option>
              <option value="Lab Note">Lab Note</option>
              <option value="Study Note / Code">Study Note / Code</option>
            </select>
          </div>

          <div className="form-group">
            <label>Date (Note_Create_Date)</label>
            <input
              type="date"
              className="form-control"
              value={isoDate}
              onChange={(e) => setIsoDate(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Estimated Reading Time</label>
            <input
              type="text"
              className="form-control"
              value={readTime}
              onChange={(e) => setReadTime(e.target.value)}
              placeholder="e.g. 15 min"
            />
          </div>
        </div>

        <div className="form-group">
          <label>Lecture Note Title</label>
          <input
            type="text"
            className="form-control"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Lecture 04: Red-Black Trees & Rotations"
            required
          />
        </div>

        <div className="form-group">
          <label>Key Summary / Abstract</label>
          <input
            type="text"
            className="form-control"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Brief 1-2 sentence overview of what students will learn..."
          />
        </div>

        <div className="form-group">
          <label>Full Lecture Note Content</label>
          <textarea
            className="form-control"
            rows={5}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write structured definitions, theorems, proofs, or step-by-step explanations..."
            required
          />
        </div>

        <div className="form-group">
          <label>Code Example / Formula Block (Optional)</label>
          <textarea
            className="form-control"
            rows={3}
            style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem' }}
            value={codeSnippet}
            onChange={(e) => setCodeSnippet(e.target.value)}
            placeholder="// Paste optional code snippet or terminal commands"
          />
        </div>

        <div className="note-composer-actions">
          <button
            type="button"
            className="btn btn-sm"
            onClick={handleClear}
            disabled={isSubmitting}
          >
            Clear Fields
          </button>
          <button type="submit" className="btn btn-sm btn-red" disabled={isSubmitting}>
            <span>{isSubmitting ? 'Publishing...' : 'Publish Lecture Note'}</span>
            {!isSubmitting && <ArrowRightIcon size={13} />}
          </button>
        </div>
      </form>
    </div>
  );
}

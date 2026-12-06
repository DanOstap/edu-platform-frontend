import { formatDisplayDate, getTodayISO } from './formatters.js';

function pick(obj, ...keys) {
  if (!obj) return undefined;
  for (const key of keys) {
    if (obj[key] !== undefined && obj[key] !== null) {
      return obj[key];
    }
  }
  return undefined;
}

export function mapStudentFromApi(dto) {
  const apiId = pick(dto, 'student_Id', 'Student_Id', 'id', 'Id');
  const firstName = (pick(dto, 'student_Name', 'Student_Name') || '').trim();
  const surname = (pick(dto, 'student_Surname', 'Student_Surname') || '').trim();
  const email = pick(dto, 'student_Email', 'Student_Email') || '';
  const group = pick(dto, 'student_Group_Id', 'Student_Group_Id') || 'Unassigned Group';
  const fullName = [firstName, surname].filter(Boolean).join(' ') || email.split('@')[0] || `Student #${apiId}`;

  return {
    id: `student-${apiId}`,
    apiId,
    role: 'student',
    firstName,
    surname,
    name: fullName,
    email,
    group,
    department: 'Applied Mathematics & Computer Science',
    code: `STD-${String(apiId ?? 0).padStart(3, '0')}`,
    source: 'api',
  };
}

export function mapTeacherFromApi(dto) {
  const apiId = pick(dto, 'teacher_Id', 'Teacher_Id', 'id', 'Id');
  const firstName = (pick(dto, 'teacher_Name', 'Teacher_Name') || '').trim();
  const surname = (pick(dto, 'teacher_Surname', 'Teacher_Surname') || '').trim();
  const email = pick(dto, 'teacher_Email', 'Teacher_Email') || '';
  const subjectName = pick(dto, 'teacher_Subject_Name', 'Teacher_Subject_Name') || '';
  const fullName = [firstName, surname].filter(Boolean).join(' ') || email.split('@')[0] || `Teacher #${apiId}`;

  return {
    id: `teacher-${apiId}`,
    apiId,
    role: 'teacher',
    firstName,
    surname,
    name: fullName,
    email,
    title: subjectName ? `Lecturer • ${subjectName}` : 'Faculty Lecturer',
    subjectName,
    department: subjectName || 'Faculty of Computer Science',
    bio: '',
    code: `TCH-${String(apiId ?? 0).padStart(2, '0')}`,
    source: 'api',
  };
}

export function mapNoteFromApi(dto, fallbackSubjectId = null) {
  const apiId = pick(dto, 'id', 'Id');
  const title = pick(dto, 'note_Title', 'Note_Title', 'title') || 'Untitled Note';
  const content = pick(dto, 'note_Content', 'Note_Content', 'content') || '';
  const isoDate = pick(dto, 'note_Create_Date', 'Note_Create_Date', 'isoDate') || getTodayISO();
  const teacherApiId = pick(dto, 'teacher_Id', 'Teacher_Id', 'authorId');
  const subjectApiId = pick(dto, 'subject_Id', 'Subject_Id');

  return {
    id: `note-${apiId}`,
    apiId,
    subjectId: subjectApiId != null ? `sub-${subjectApiId}` : fallbackSubjectId,
    category: pick(dto, 'category', 'Category') || 'Lecture Note',
    code: `NOTE-${String(apiId ?? 0).padStart(2, '0')}`,
    title,
    authorId: teacherApiId != null ? `teacher-${teacherApiId}` : null,
    teacherApiId,
    isoDate,
    date: formatDisplayDate(isoDate),
    readTime: pick(dto, 'readTime', 'ReadTime') || `${Math.max(1, Math.ceil(content.split(/\s+/).length / 180))} min`,
    verified: true,
    summary: pick(dto, 'summary', 'Summary') || content.slice(0, 140),
    content,
    codeSnippet: pick(dto, 'codeSnippet', 'CodeSnippet') || '',
    comments: Array.isArray(dto?.comments) ? dto.comments : [],
    source: 'api',
  };
}

export function mapSubjectFromApi(dto) {
  const apiId = pick(dto, 'id', 'Id');
  const title = pick(dto, 'subject_Name', 'Subject_Name', 'title') || 'Untitled Subject';
  const teacherApiId = pick(dto, 'teacher_Id', 'Teacher_Id');

  return {
    id: `sub-${apiId}`,
    apiId,
    code: pick(dto, 'code', 'Code') || `SUB-${apiId}`,
    title,
    department: pick(dto, 'department', 'Department') || 'Faculty of Computer Science',
    semester: pick(dto, 'semester', 'Semester') || 'Current Semester',
    credits: pick(dto, 'credits', 'Credits') || '5 ECTS',
    leadTeacherId: teacherApiId != null ? `teacher-${teacherApiId}` : null,
    coTeacherIds: Array.isArray(dto?.coTeacherIds) ? dto.coTeacherIds : [],
    studentIds: Array.isArray(dto?.studentIds) ? dto.studentIds : [],
    description:
      pick(dto, 'description', 'Description') ||
      'University course featuring lectures, seminars, and lab assignments.',
    materials: Array.isArray(dto?.materials)
      ? dto.materials.map((m) => mapNoteFromApi(m, `sub-${apiId}`))
      : [],
    source: 'api',
  };
}

export function mapCommentFromApi(dto) {
  const apiId = pick(dto, 'comments_Id', 'Comments_Id', 'id', 'Id');
  const text = pick(dto, 'comments_Context', 'Comments_Context', 'text', 'Text') || '';
  const rawDate = pick(dto, 'comment_Date_Create', 'Comment_Date_Create', 'createdAt');
  const teacherApiId = pick(dto, 'teacher_Id', 'Teacher_Id');
  const studentApiId = pick(dto, 'student_Id', 'Student_Id');
  const studentDto = pick(dto, 'student', 'Student');

  let authorName = `Student #${studentApiId ?? '?'}`;
  let group = 'Student';
  if (studentDto) {
    const mapped = mapStudentFromApi(studentDto);
    authorName = mapped.name;
    group = mapped.group || 'Student';
  }

  let createdAt = 'Just now';
  if (rawDate) {
    const parsed = new Date(rawDate);
    if (!Number.isNaN(parsed.getTime())) {
      createdAt = parsed.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      });
    } else {
      createdAt = String(rawDate);
    }
  }

  return {
    id: `comment-${apiId ?? Date.now()}`,
    apiId,
    authorId: studentApiId != null ? `student-${studentApiId}` : null,
    studentApiId,
    teacherApiId,
    authorName,
    group,
    createdAt,
    text,
    source: 'api',
  };
}

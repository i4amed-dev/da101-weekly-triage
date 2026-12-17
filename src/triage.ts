import type source from '../data/course.json'

export type Snapshot = typeof source
type Student = Snapshot['students'][number]
type Group = Snapshot['course']['groups'][number]
type Item = Snapshot['items'][number]
type Attempt = Snapshot['submissions'][number]

export const reviewDays = 14
export const midtermThreshold = 50
export type State = 'before enrollment' | 'excused' | 'pending' | 'graded'
  | 'extension' | 'not yet due' | 'missing' | 'no record'

export interface Evidence {
  item: Item
  row?: Attempt
  state: State
  due: string
  extended: boolean
  timing?: 'on time' | 'late'
  inWindow: boolean
  makeUp?: string
}

export interface Case {
  student: Student
  group: Group
  work: Evidence[]
  recent: Evidence[]
  missing: Evidence[]
  pending: Evidence[]
  midterm: Evidence
  lowMidterm?: number
  priority: 'High' | 'Review' | null
}

// Use UTC only for calendar arithmetic. The export has wall-clock minutes,
// no offsets. Comparing normalized ISO strings preserves course-local order.
export function windowStart(asOf: string) {
  const date = new Date(asOf + 'Z')
  date.setUTCDate(date.getUTCDate() - reviewDays)
  return date.toISOString().slice(0, 16)
}

function deadline(value: string) {
  return value.length === 10 ? value + 'T23:59' : value
}

function itemEvidence(student: Student, item: Item, attempts: Attempt[], asOf: string, start: string): Evidence {
  const rows = attempts.filter(r => r.item_id === item.id && (!r.submitted_at || r.submitted_at <= asOf))
  const due = rows.reduce((latest, r) => {
    const until = deadline(r.extension_until ?? item.due_at)
    return until > latest ? until : latest
  }, item.due_at)
  const eligible = due.slice(0, 10) >= student.enrolled_on
  const overdue = due < asOf
  const extended = due > item.due_at
  const excused = rows.find(r => r.status === 'excused')
  const graded = rows.filter(r => r.status === 'graded' && r.score != null && (!r.graded_at || r.graded_at <= asOf))
    .sort((a, b) => b.score! - a.score! || a.attempt - b.attempt)[0]
  const pending = rows.find(r => r.status === 'submitted' ||
    (r.status === 'graded' && r.submitted_at && (r.score == null || (r.graded_at && r.graded_at > asOf))))
  const missing = rows.find(r => r.status === 'missing' && !r.submitted_at && r.score == null)

  // A blank join is unknown. An explicit missing attempt cannot override work received.
  const row = excused ?? graded ?? pending ?? missing
  let state: State
  if (!eligible) state = 'before enrollment'
  else if (excused) state = 'excused'
  else if (graded) state = 'graded'
  else if (pending) state = 'pending'
  else if (!overdue) state = extended ? 'extension' : 'not yet due'
  else state = missing ? 'missing' : 'no record'
  return {
    item, row, due, state, extended,
    inWindow: eligible && overdue && due >= start && item.counts_toward_grade,
    timing: row?.submitted_at ? (row.submitted_at <= due ? 'on time' : 'late') : undefined,
    makeUp: excused?.note.match(/make-up exam on (\d{4}-\d{2}-\d{2})/i)?.[1],
  }
}

function compare(a: Case, b: Case) {
  const rank = (c: Case) => c.priority === 'High' ? 0 : c.priority === 'Review' ? 1 : 2
  const missingExam = (c: Case) => Number(c.missing.includes(c.midterm))
  return rank(a) - rank(b)
    || missingExam(b) - missingExam(a)
    || b.missing.length - a.missing.length
    || (a.lowMidterm ?? midtermThreshold) - (b.lowMidterm ?? midtermThreshold)
    || (b.missing[0]?.due ?? '').localeCompare(a.missing[0]?.due ?? '')
    || a.student.id.localeCompare(b.student.id)
}

export function triage(data: Snapshot) {
  const start = windowStart(data.as_of)
  const active = data.students.filter(s => s.status === 'active' && s.enrolled_on <= data.as_of.slice(0, 10))
  const roster = active.map((student): Case => {
    const group = data.course.groups.find(g => g.id === student.group_id)!
    const attempts = data.submissions.filter(r => r.student_id === student.id)
    const work = data.items.map(item => itemEvidence(student, item, attempts, data.as_of, start))
      .sort((a, b) => b.due.localeCompare(a.due) || a.item.id.localeCompare(b.item.id))
    const recent = work.filter(e => e.inWindow)
    const missing = recent.filter(e => e.state === 'missing')
    const pending = work.filter(e => e.state === 'pending' && e.item.counts_toward_grade)
    const midterm = work.find(e => e.item.id === 'M1')!
    const percent = midterm.inWindow && midterm.state === 'graded'
      ? midterm.row!.score! * 100 / midterm.item.max_points : undefined
    const lowMidterm = percent != null && percent < midtermThreshold ? percent : undefined
    const high = missing.includes(midterm) || missing.length >= 2 || (lowMidterm != null && missing.length > 0)
    const review = missing.length > 0 || lowMidterm != null
    return { student, group, work, recent, missing, pending, midterm, lowMidterm,
      priority: high ? 'High' : review ? 'Review' : null }
  }).sort(compare)
  const followUp = roster.filter(c => c.priority)
  const grading = roster.flatMap(c => c.pending.map(e => ({ person: c, evidence: e })))
    .sort((a, b) => a.evidence.due.localeCompare(b.evidence.due)
      || a.evidence.row!.submitted_at!.localeCompare(b.evidence.row!.submitted_at!)
      || a.person.student.id.localeCompare(b.person.student.id))
  return { start, roster, followUp, grading }
}

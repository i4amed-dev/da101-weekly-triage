import { midtermThreshold, type Case, type Evidence } from './triage.ts'

export const byDeadline = (person:Case) => [...person.recent].reverse()

function resultText(e:Evidence) {
  if (e.state === 'graded') {
    return e.item.category === 'exam'
      ? (e.row!.score! * 100 / e.item.max_points) + '%'
      : e.row!.score + '/' + e.row!.max_points
  }
  if (e.state === 'pending') return 'Needs grading'
  return e.state.charAt(0).toUpperCase() + e.state.slice(1)
}

// Keep the record, the details dialog and the roster consistent. Only
// results used by the current outreach rule get the accent color.
export function CourseResult({evidence: e}:{evidence: Evidence}) {
  const low = e.inWindow && e.item.id === 'M1' && e.state === 'graded' &&
    e.row!.score! * 100 / e.item.max_points < midtermThreshold
  const attention = low || (e.inWindow && e.state === 'missing')
  return <span className="state" data-status={low ? 'low' : e.state} data-attention={attention || undefined}>
    {e.state === 'graded' && <span className="sr-only">Graded </span>}
    {low && 'Low · '}{resultText(e)}
  </span>
}

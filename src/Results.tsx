import { Check, Clock3, Minus, AlertCircle, CircleDashed } from 'lucide-react'
import { midtermThreshold, type Case, type Evidence } from './triage.ts'

export function stateOf(e:Evidence) {
  if (e.item.id === 'M1' && e.state === 'graded' && e.row!.score! * 100 / e.item.max_points < midtermThreshold) return 'low'
  return e.state
}

export function workStatus(e:Evidence) {
  if (e.state === 'graded') {
    return e.item.category === 'exam'
      ? (e.row!.score! * 100 / e.item.max_points) + '%'
      : e.row!.score + '/' + e.row!.max_points
  }
  if (e.state === 'pending') return 'Needs grading'
  return e.state.charAt(0).toUpperCase() + e.state.slice(1)
}

export const byDeadline = (person:Case) => [...person.recent].reverse()

export function StatusMark({state}:{state:ReturnType<typeof stateOf>}) {
  const Symbol = state === 'missing' ? Minus : state === 'graded' ? Check
    : state === 'low' ? AlertCircle : state === 'pending' ? Clock3 : CircleDashed
  return <span className="status-mark" data-status={state} aria-hidden><Symbol/></span>
}

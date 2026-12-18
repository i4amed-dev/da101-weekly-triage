import { Check, Clock3, Minus, AlertCircle, CircleDashed } from 'lucide-react'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { midtermThreshold, type Case, type Evidence } from './triage.ts'
import { date } from './workspace.ts'
import { shortTitle } from './followUp.ts'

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

// Use the same sequence for the student list, the preview and the record.
export const byDeadline = (person:Case) => [...person.recent].reverse()

export function StatusMark({state}:{state:ReturnType<typeof stateOf>}) {
  const Symbol = state === 'missing' ? Minus : state === 'graded' ? Check
    : state === 'low' ? AlertCircle : state === 'pending' ? Clock3 : CircleDashed
  return <span className="status-mark" data-status={state} aria-hidden><Symbol/></span>
}

export function Results({person}:{person:Case}) {
  const items = byDeadline(person)
  const label = items.map(e => shortTitle(e.item.title) + ' ' +
    (stateOf(e) === 'low' ? 'low ' : '') + workStatus(e)).join(', ')
  return <Tooltip delayDuration={300}>
    <TooltipTrigger asChild>
      <span className="results" role="img" aria-label={label}>
        {items.map(e => <StatusMark key={e.item.id} state={stateOf(e)}/>)}
      </span>
    </TooltipTrigger>
    <TooltipContent side="right" sideOffset={18} collisionPadding={8} className="result-preview">
      <strong className="preview-name">{person.student.name}</strong>
      {items.map(e => <span className="preview-line" key={e.item.id}>
        <StatusMark state={stateOf(e)}/>
        <strong>{shortTitle(e.item.title)}</strong>
        <time>{date(e.due)}</time>
        <span>{stateOf(e) === 'low' && 'Low · '}{workStatus(e)}</span>
      </span>)}
    </TooltipContent>
  </Tooltip>
}

import { ChevronDown, CircleHelp, Command, RotateCcw, CalendarDays, Check, Files } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { Wordmark } from './Institution.tsx'
import { asOf, date, course, modes, queueLabel, week, type Mode } from './workspace.ts'
import type { Overlay } from './Dialogs.tsx'
import { filters, type DemoStore } from './storage.ts'

type Open = (value:Overlay) => void
type Navigation = { group:string, mode:Mode, navigate:(mode:Mode, group:string) => void }
const mac = /Mac|iPhone|iPad/.test(navigator.platform)
const statusLabels = {
  local: 'Saved locally',
  temporary: 'Storage unavailable. Changes last until refresh.',
  invalid: 'Saved data unreadable. Reset demo to resume saving.',
  'reset-failed': 'Reset this tab only. Browser storage blocked.',
}

export function CourseHeader({group, mode, navigate, counts, editCount, show, status}: Navigation & {
  show:Open, status:DemoStore['status'], counts:number[], editCount:number
}) {
  return <header className="masthead">
    <Wordmark/><span className="sr-only">Faculty portal</span>
    <nav aria-label="Queues">
      {modes.map((m,i) => <button key={m} aria-pressed={m === mode}
        onClick={() => navigate(m,group)}>
        {queueLabel[m]} <span>{counts[i]}</span>
      </button>)}
      <button onClick={() => show('edits')} aria-label={'Edited Drafts ' + editCount}>
        Drafts <span className={editCount === 0 ? 'zero' : ''}>{editCount}</span>
      </button>
    </nav>
    <div className="utilities">
      <span className={status === 'local' ? 'sr-only' : 'storage-warning'} role="status">{statusLabels[status]}</span>
      {([
        ['actions', 'Quick actions', Command],
        ['rules', 'How priority works', CircleHelp],
        ['reset', 'Reset demo', RotateCcw],
      ] as const).map(([action, label, Icon]) =>
        <Button key={action} size="icon-sm" variant="ghost" aria-label={label} onClick={() => show(action)}
          data-tip={label + (action === 'actions' ? (mac ? '  ⌘ K' : '  Ctrl K') : '')}
          aria-keyshortcuts={action === 'actions' ? 'Meta+k Control+k' : undefined}><Icon/></Button>)}
      <span className="lecturer" title={course.teacher.name}>{course.teacher.name.split(' ').map(part => part[0]).join('')}</span>
    </div>
  </header>
}

export function GroupPicker({group, mode, navigate}:Navigation) {
  return <div className="groups" role="group" aria-label="Filter by group">
    <button aria-pressed={!group} onClick={() => navigate(mode,'')}>All groups</button>
    {course.groups.map(g => <Tooltip key={g.id}>
      <TooltipTrigger asChild>
        <button aria-pressed={g.id === group} onClick={() => navigate(mode, g.id)}>
          {g.name}<span className="sr-only"> {g.lab.slice(0,3)} {g.lab.slice(-5)}</span>
        </button>
      </TooltipTrigger>
      <TooltipContent>{g.lab} · {g.ta}</TooltipContent>
    </Tooltip>)}
  </div>
}

export function Dateline({show}:{show:Open}) {
  return <div className="dateline">
    <button className="course" aria-haspopup="dialog" onClick={() => show('schedule')}>
      <span className="sr-only">Open course schedule </span>
      <CalendarDays/>{course.code} <span className="week">Week {week}</span><ChevronDown/>
      <span className="sr-only"> of {course.weeks_in_term}, {course.title}</span>
    </button>
    <time dateTime={asOf}>{date(asOf,true)} · {asOf.slice(11)}<span> course time</span></time>
  </div>
}

export function Progress({completed, total, filter, searching, toggle}: {
  completed:number, total:number, filter:string, searching:boolean, toggle:() => void
}) {
  const remaining = total - completed
  const limited = filter === 'Unreviewed'
  const shortcut = !searching && (limited || (filter === filters[0] && completed > 0 && remaining > 0))
  return <div className="progress" aria-live="polite" aria-atomic="true">
    {completed === total ? <Check aria-hidden/> : <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" aria-hidden>
      <circle cx="10" cy="10" r="8" stroke="var(--track)" strokeWidth="2.5"/>
      <circle cx="10" cy="10" r="8" pathLength="100" strokeWidth="2.5" strokeDasharray="100" strokeDashoffset={100 - 100 * completed / total} transform="rotate(-90 10 10)"/>
    </svg>}
    <span className={shortcut ? 'sr-only' : undefined}>{completed} of {total} reviewed</span>
    {shortcut && <button type="button" aria-controls="student-queue" onClick={toggle}>
      {limited ? `Show all ${total}` : `Show ${remaining} remaining`}
    </button>}
  </div>
}

export function BriefButton({show}:{show:Open}) {
  return <Button variant="ghost" size="sm" onClick={() => show('brief')} aria-label="Create TA brief"><Files/>TA brief</Button>
}

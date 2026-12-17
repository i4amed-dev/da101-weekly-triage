import { useLayoutEffect, useRef } from 'react'
import { CalendarDays, Check, ChevronDown, CircleHelp, Files, RotateCcw, HardDrive, PencilLine } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Kbd } from '@/components/ui/kbd'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { Initials } from './Initials.tsx'
import { Wordmark } from './Institution.tsx'
import { asOf, date, course, modes, week, type Mode } from './workspace.ts'
import type { Overlay } from './Dialogs.tsx'
import type { DemoStore } from './storage.ts'

type Open = (value:Overlay) => void
const mac = /Mac|iPhone|iPad/.test(navigator.platform)

export function CourseHeader({show, status}: {show:Open, status:DemoStore['status']}) {
  const labels = {
    local: 'Saved locally',
    temporary: 'Storage unavailable. Changes last until refresh.',
    invalid: 'Saved data unreadable. Reset demo to resume saving.',
    'reset-failed': 'Reset this tab only. Browser storage blocked.',
  }
  return <header className="masthead">
    <div className="wrap">
      <Wordmark/>
      <span className="sr-only">Faculty portal</span>
      <span className="slash" aria-hidden="true"/>
      <button className="course" aria-haspopup="dialog" onClick={() => show('schedule')}>
        <span className="sr-only">Open course schedule</span>
        <span>{course.code}</span>{course.title}<ChevronDown aria-hidden/>
      </button>
      <div className="utilities">
        <span className="save-state" role="status" data-local={status === 'local'}>
          {status === 'local' ? <Check/> : <HardDrive/>}{labels[status]}
        </span>
        <Button variant="ghost" onClick={() => show('actions')} aria-keyshortcuts="Meta+k Control+k">
          Quick actions<Kbd>{mac ? '⌘ K' : 'Ctrl K'}</Kbd>
        </Button>
        <Button variant="ghost" className="reset-shortcut" onClick={() => show('reset')} aria-label="Reset demo" title="Reset demo"><RotateCcw/><span>Reset demo</span></Button>
        <Button size="icon-sm" variant="ghost" aria-label="How priority works"
          title="How priority works" onClick={() => show('rules')}>
          <CircleHelp/>
        </Button>
        <div className="teacher">
          <Initials name={course.teacher.name}/>
          <span>{course.teacher.name}<small>{course.teacher.role.split(',')[0]}</small></span>
        </div>
      </div>
    </div>
  </header>
}

export function ReviewHeader({group, mode, counts, navigate, show, editCount}: {
  group:string, mode:Mode, counts:number[], navigate:(mode:Mode, group:string) => void,
  show:Open, editCount:number
}) {
  return <div className="review-header">
    <div className="title-bar">
      <div className="wrap">
        <h1>Weekly Triage</h1>
        <div className="when">
          <button onClick={() => show('schedule')} aria-haspopup="dialog">
            <CalendarDays/>Week {week} of {course.weeks_in_term}<ChevronDown/>
          </button>
          <time dateTime={asOf}>{date(asOf,true)} · {asOf.slice(11)} course time</time>
        </div>
      </div>
    </div>
    <div className="view-bar">
      <div className="wrap">
        <nav aria-label="Queues">
          <SelectionBar selected={mode}/>
          {modes.map((m,i) => <Button key={m} variant="ghost" aria-pressed={m === mode}
            onClick={() => navigate(m,group)}>{m} <span className="count">{counts[i]}</span></Button>)}
          <Button variant="ghost" onClick={() => show('edits')}>
            <PencilLine/><span><span className="sr-only">Edited </span>Drafts</span>{editCount > 0 && <span className="count">{editCount}</span>}
            {editCount === 0 && <span className="sr-only">0</span>}
          </Button>
        </nav>
        <div className="groups" role="group" aria-label="Filter by group">
          <SelectionBar selected={group}/>
          <Button variant="ghost" aria-pressed={!group} onClick={() => navigate(mode,'')}>All groups</Button>
          {course.groups.map(g => <Tooltip key={g.id}>
            <TooltipTrigger asChild>
              <Button variant="ghost" aria-pressed={g.id === group} onClick={() => navigate(mode, g.id)}>
                {g.name}<span className="sr-only"> {g.lab.slice(0,3)} {g.lab.slice(-5)}</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>{g.lab} · {g.ta}</TooltipContent>
          </Tooltip>)}
        </div>
        <Button className="create" variant="outline" onClick={() => show('brief')}><Files/><span><span className="sr-only">Create </span>TA brief</span></Button>
      </div>
    </div>
  </div>
}

// Track the actual button bounds, including count and font changes.
function SelectionBar({selected}:{selected:string}) {
  const bar = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    const el = bar.current!
    const parent = el.parentElement!
    const active = parent.querySelector<HTMLElement>('[aria-pressed="true"]')!
    function position() {
      el.style.width = active.offsetWidth + 'px'
      el.style.transform = 'translateX(' + active.offsetLeft + 'px)'
    }
    position()
    const observer = new ResizeObserver(position)
    observer.observe(parent)
    parent.querySelectorAll('button').forEach(button => observer.observe(button))
    return () => observer.disconnect()
  }, [selected])
  return <span ref={bar} className="selection-bar" aria-hidden/>
}

export function Progress({completed, total}: {completed:number, total:number}) {
  return <div className="progress" aria-live="polite" aria-atomic="true" data-complete={completed === total}>
    <div className="track" aria-hidden>
      {Array.from({length:total}, (_,i) => <i key={i} data-done={i < completed}/>)}
    </div>
    {completed === total && <Check aria-hidden/>}
    <span>{completed} of {total} reviewed</span>
  </div>
}

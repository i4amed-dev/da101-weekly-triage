import { StrictMode, useEffect, useRef, useState, type RefObject } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowDown, ArrowUp, CalendarDays, ChevronRight, HardDrive, RotateCcw, NotebookPen, Check, CircleHelp, ClipboardPenLine, FileStack, ClipboardCheck, Inbox, ListFilter, Search, Users, UsersRound, X, Command } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Initials } from './Initials.tsx'
import { Wordmark } from './Institution.tsx'
import { Kbd } from '@/components/ui/kbd'
import { TooltipProvider } from '@/components/ui/tooltip'
import { Select, SelectContent, SelectTrigger, SelectItem } from '@/components/ui/select'
import { Actions, Brief, Criteria, EditedDrafts, ResetDemo, Schedule, type Overlay } from './Dialogs.tsx'
import { Priority, RecordPanel } from './Record.tsx'
import { asOf, course, date, followUp, grading, keyOf, modes, roster, week, type Entry, type Mode } from './workspace.ts'
import { reason, shortTitle } from './followUp.ts'
import type { Case } from './triage.ts'
import { filters, useDemo, type DemoStore } from './storage.ts'
import './style.css'

const symbols = [ClipboardCheck, ClipboardPenLine, UsersRound]

const normalize = (text: string) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
const mac = /Mac|iPhone|iPad/.test(navigator.platform)
function Sidebar({ group, mode, counts, navigate, show, editCount }: {
  group: string, mode: Mode, counts: number[], navigate: (mode: Mode, group: string) => void, show: (overlay: Overlay) => void, editCount: number
}) {
  return <aside className="sidebar">
    <Wordmark/>
    <button className="course" onClick={() => show('schedule')} aria-haspopup="dialog">
      <span className="sr-only">Open course schedule</span>
      <span className="course-id">{course.code} · {course.term}</span>
      <strong>{course.title}</strong>
      <span className="course-track" aria-hidden="true">
        {Array.from({length:course.weeks_in_term}, (_,i) =>
          <i key={i} data-elapsed={i < week}/>)}
      </span>
      <span className="week-link"><CalendarDays/>Week {week} of {course.weeks_in_term}<ChevronRight/></span>
    </button>
    <nav aria-label="Queues">
      <h2>Faculty portal</h2>
      {modes.map((m,i) => {
        const Symbol = symbols[i]
        return <Button key={m} variant="ghost" aria-pressed={m === mode} onClick={() => navigate(m, group)}>
          <Symbol/>{m} <span className="count">{counts[i]}</span>
        </Button>
      })}
      <Button variant="ghost" onClick={() => show('edits')}><NotebookPen/>Edited drafts <span className="count">{editCount}</span></Button>
    </nav>
    <div role="group" className="groups" aria-label="Filter by group">
      <h2>Lab groups</h2>
      {[{id: '', name: 'All groups'}, ...course.groups].map(g => <Button key={g.id} variant="ghost"
        aria-pressed={group === g.id} onClick={() => navigate(mode, g.id)}>
        {g.id ? <span className={'group-dot ' + g.id}/> : <Users/>}{g.name}
        {'lab' in g && <span className="lab-time">{g.lab.slice(0,3)} {g.lab.slice(-5)}</span>}
        {!g.id && g.id === group && <Check className="ml-auto"/>}
      </Button>)}
    </div>
    <div className="utilities">
      <Button variant="ghost" onClick={() => show('rules')}><CircleHelp/>How priority works</Button>
      <Button variant="ghost" onClick={() => show('reset')}><RotateCcw/>Reset demo</Button>
    </div>
    <div className="teacher">
      <Initials name={course.teacher.name}/>
      <div>{course.teacher.name}<span>{course.teacher.role.split(',')[0]}</span></div>
    </div>
  </aside>
}

function Topbar({ open, status }: { open: (overlay: Overlay) => void, status: DemoStore['status'] }) {
  const labels = {
    local: 'Saved locally',
    temporary: 'Storage unavailable. Changes last until refresh.',
    invalid: 'Saved data unreadable. Reset demo to resume saving.',
    'reset-failed': 'Reset this tab only. Browser storage blocked.',
  }
  return <header className="topbar">
    <div><h1>Weekly Triage</h1>
      <time dateTime={asOf}><CalendarDays aria-hidden/>{date(asOf, true)} · {asOf.slice(11)} course time</time>
    </div>
    <span className="save-state" role="status" data-local={status === 'local'}>
      <HardDrive/>{labels[status]}
    </span>
    <Button variant="outline" onClick={() => open('actions')} aria-keyshortcuts="Meta+k Control+k">
      <Command/>Quick actions<Kbd>{mac ? '⌘ K' : 'Ctrl K'}</Kbd>
    </Button>
    <Button className="create" onClick={() => open('brief')}><FileStack/>Create TA brief</Button>
  </header>
}

function Queue({ entries, current, choose, reviewed, list, showID }: {
  entries: Entry[], current?: Entry, showID: boolean, choose: (key: string) => void,
  reviewed: Set<string>, list: RefObject<HTMLOListElement | null>
}) {
  const index = current ? entries.indexOf(current) : -1
  useEffect(() => {
    list.current?.querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'nearest' })
  }, [index, list, current?.person, current?.evidence])
  return <ol ref={list} aria-label="Students" aria-describedby="queue-help">
    {entries.map((entry, i) => {
      const { person, evidence } = entry
      const done = !evidence && reviewed.has(person.student.id)
      return <li key={keyOf(entry)}>
        <button className="student" aria-pressed={current === entry} tabIndex={current === entry ? 0 : -1}
          onClick={() => choose(keyOf(entry))}
          onKeyDown={event => {
            const key = event.key
            if (!['ArrowDown','ArrowUp','Home','End'].includes(key)) return
            event.preventDefault()
            const next = key === 'Home' ? 0 : key === 'End' ? entries.length - 1
              : Math.max(0, Math.min(entries.length - 1, i + (key === 'ArrowDown' ? 1 : -1)))
            choose(keyOf(entries[next]))
            list.current!.querySelectorAll('button')[next].focus()
          }}>
          <span className="student-image" aria-hidden>
            <Initials name={person.student.name}/>{done && <i><Check/></i>}
          </span>
          <span className="student-copy">
            <span className="identity"><strong>{person.student.name}</strong><span>{person.group.name}</span></span>
            <span className="reason">{evidence
              ? shortTitle(evidence.item.title) + ' · Submitted ' + date(evidence.row!.submitted_at!)
              : reason(person)}{showID && <> · {person.student.id}</>}</span>
          </span>
          {done && <span className="sr-only">Reviewed</span>}
          {evidence ? <span className="due">{evidence.due > asOf ? 'Early' : 'Pending'}</span> : <Priority person={person}/>}
        </button>
      </li>
    })}
  </ol>
}

function App() {
  const demo = useDemo()
  return <Workspace key={demo.generation} demo={demo}/>
}

function Workspace({demo}: { demo: DemoStore }) {
  const { location: {group, mode, selection, filter, recipient}, edits, save, update } = demo
  const reviewed = new Set(demo.reviewed)
  const [briefKey, setBriefKey] = useState('')
  const [resetNotice, setResetNotice] = useState(demo.generation > 0)
  const editCount = Object.keys(edits).length
  const choose = (id: string, type='student') => update({}, {selection:id, recipient:type})
  useEffect(() => {
    if (!demo.generation) return
    requestAnimationFrame(focusCurrent)
    const timer = window.setTimeout(() => setResetNotice(false), 3200)
    return () => window.clearTimeout(timer)
  }, [demo.generation])
  const [overlay, setOverlay] = useState<Overlay>(null)
  const activeDialog = useRef<Overlay>(null)
  const focusOrigin = useRef<HTMLElement | null>(null)
  const focusResult = useRef(false)

  function show(value: Overlay) {
    if (value && !activeDialog.current) focusOrigin.current = document.activeElement as HTMLElement
    if (value !== 'brief') setBriefKey('')
    activeDialog.current = value
    setOverlay(value)
  }

  function restore(event: Event) {
    event.preventDefault()
    if (activeDialog.current) return
    if (focusResult.current || !focusOrigin.current?.isConnected || focusOrigin.current === document.body) {
      focusCurrent()
    } else {
      focusOrigin.current.focus({ preventScroll: true })
    }
    focusResult.current = false
  }

  const [query, setQuery] = useState('')
  const [last, setLast] = useState<Case>()
  const list = useRef<HTMLOListElement>(null)
  const match = (c: Case) => !group || c.group.id === group
  const queues: Record<Mode, Entry[]> = {
    'Follow-up': followUp.filter(match).map(person => ({ person })),
    'Needs grading': grading.filter(e => match(e.person)),
    'All students': roster.filter(match).map(person => ({ person })),
  }
  const entries = queues[mode].filter(({person}) =>
    normalize(person.student.name + ' ' + person.student.id).includes(normalize(query.trim())) &&
    (filter === filters[0] || person.priority === filter ||
      (filter === 'Unreviewed' && !reviewed.has(person.student.id))))
  const current = entries.find(e => keyOf(e) === selection) ?? entries[0]
  const visible = queues['Follow-up']
  const completed = visible.filter(e => reviewed.has(e.person.student.id)).length
  const drafts = { edits, save }

  function clear() {
    setQuery('')
    update({}, {filter:filters[0], recipient:'student'})
  }
  function navigate(m: Mode, g: string, target = current?.person, type = 'student') {
    setQuery('')
    setLast(undefined)
    const keep = target && (!g || target.group.id === g)
    const key = keep && m === 'Needs grading' ? grading.find(e => e.person === target) : undefined
    update({}, {
      mode:m, group:g, filter:filters[0], recipient:type,
      selection:key ? keyOf(key) : keep ? target.student.id : '',
    })
  }
  function openDraft(id: string) {
    if (id.startsWith('brief-')) {
      setBriefKey(id)
      show('brief')
      return
    }
    const [student, type] = id.split('-')
    navigate('Follow-up', '', followUp.find(c => c.student.id === student), type)
    focusResult.current = true
    show(null)
  }
  function focusCurrent() {
    const target = list.current?.querySelector<HTMLButtonElement>('[aria-pressed=true]')
      ?? document.querySelector<HTMLButtonElement>('.empty button')
    target?.focus({ preventScroll: true })
  }
  function toggle(c: Case) {
    const updated = new Set(reviewed)
    let selected = c.student.id
    if (updated.has(c.student.id)) {
      updated.delete(c.student.id)
      setLast(undefined)
    } else {
      updated.add(c.student.id)
      setLast(c)
      const index = entries.findIndex(e => e.person === c)
      const next = [...entries.slice(index+1), ...entries.slice(0,index)].find(e => !updated.has(e.person.student.id))
      if (next) selected = keyOf(next)
    }
    update({ reviewed:[...updated] }, {selection:selected, recipient:'student'})
    requestAnimationFrame(focusCurrent)
  }

  useEffect(() => {
    function keydown(event: KeyboardEvent) {
      document.documentElement.dataset.input = 'keyboard'
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        if (document.querySelector('.assistant-dialog')) return
        show(activeDialog.current === 'actions' ? null : activeDialog.current || 'actions')
      }
    }
    function pointer() { document.documentElement.dataset.input = 'pointer' }
    document.addEventListener('keydown', keydown, true)
    document.addEventListener('pointerdown', pointer, true)
    return () => {
      document.removeEventListener('keydown', keydown, true)
      document.removeEventListener('pointerdown', pointer, true)
    }
  }, [])

  return <TooltipProvider delayDuration={400}>
    <div className="desk">
      <Sidebar {...{group, mode, navigate, show, editCount}} counts={modes.map(m => queues[m].length)}/>
      <Topbar open={show} status={demo.status}/>
      <main className="workspace">
        <section className="queue" aria-label="Student queue">
          <div className="queue-top">
            <div className="section-head">
              <h2>{mode} <span className="count">{entries.length}</span></h2>
              {mode === 'Follow-up' && <Select value={filter} onValueChange={f => { update({}, {filter:f, recipient:'student'}); setLast(undefined) }}>
                <SelectTrigger size="sm" className="filter" aria-label="Filter by priority or review status">
                  <ListFilter/>{filter}
                </SelectTrigger>
                <SelectContent position="popper" align="end">{filters.map(f => <SelectItem key={f} value={f}>{f}</SelectItem>)}</SelectContent>
              </Select>}
            </div>
            <div className="search">
              <Search aria-hidden/>
              <Input value={query} aria-label="Search students" placeholder="Search by name or student ID…"
                onChange={e => { setQuery(e.target.value); setLast(undefined) }}
                onKeyDown={e => {
                  if (e.key === 'Escape') setQuery('')
                  if (e.key === 'Enter') list.current?.querySelector<HTMLButtonElement>('[aria-pressed=true]')?.focus()
                }}/>
              {query && <Button aria-label="Clear search" variant="ghost" size="icon-xs" onClick={() => setQuery('')}><X/></Button>}
            </div>
          </div>
          <Queue showID={mode === 'All students'} key={mode + group + filter} {...{entries, current, reviewed, list}} choose={choose}/>
          <footer id="queue-help">
            {mode === 'Follow-up' && <div className="progress">
              <div className="track"><i style={{ transform: `scaleX(${completed / (visible.length || 1)})` }}/></div>
              <span>{completed} of {visible.length} reviewed</span>
            </div>}
            {resetNotice && !last && demo.status !== 'reset-failed' ? <div className="undo" role="status">Demo reset</div> : last && reviewed.has(last.student.id) ? <div className="undo" role="status">
              <Check/> {last.student.name} reviewed
              <Button variant="link" size="sm" onClick={() => toggle(last)}>Undo</Button>
            </div> : <div className="hint"><Kbd><ArrowUp/></Kbd><Kbd><ArrowDown/></Kbd> Move through queue</div>}
          </footer>
        </section>
        <span role="status" className="sr-only">{entries.length} results. {current?.person.student.name}</span>
        {current ? <RecordPanel key={mode + keyOf(current)} entry={current} recipient={recipient} setRecipient={type => choose(keyOf(current), type)}
          {...{mode, reviewed, toggle, ...drafts}}/>
          : <div className="empty"><Inbox/><h2>{filter === 'Unreviewed' && !query ? 'All caught up' : 'No matching students'}</h2>
            <Button variant="outline" onClick={clear}>Clear filters</Button></div>}
      </main>
    </div>
    <Schedule open={overlay === 'schedule'} change={show} restore={restore} openGroup={id => {
      focusResult.current = true
      navigate('Follow-up', id)
      show(null)
    }}/>
    <ResetDemo open={overlay === 'reset'} change={show} restore={restore} count={editCount} reviews={reviewed.size} reset={demo.reset}/>
    {/* Remove the outgoing focus trap immediately when a dialog opens another. */}
    {(!overlay || overlay === 'edits') && <EditedDrafts open={overlay === 'edits'} change={show} restore={restore} edits={edits} go={openDraft}/>}
    <Criteria open={overlay === 'rules'} change={show} restore={restore}/>
    <Brief open={overlay === 'brief'} change={show} restore={restore} briefScope={briefKey.split('-')[2] || 'all'}
      initialGroup={briefKey.split('-')[1] || group || current?.person.group.id || course.groups[0].id} {...drafts}/>
    {(!overlay || overlay === 'actions') && <Actions open={overlay === 'actions'} change={show} restore={restore}
      navigate={(m,g) => { focusResult.current = true; navigate(m,g) }}
      jump={c => { focusResult.current = true; navigate(c.priority ? 'Follow-up' : 'All students', '', c) }}
      review={mode === 'Follow-up' && current && !reviewed.has(current.person.student.id)
        ? () => { focusResult.current = true; toggle(current.person) } : undefined}/>}
  </TooltipProvider>
}

createRoot(document.getElementById('root')!).render(<StrictMode><App/></StrictMode>)

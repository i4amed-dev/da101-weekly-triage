import { StrictMode, useEffect, useRef, useState, type RefObject } from 'react'
import { createRoot } from 'react-dom/client'
import { Check, Inbox, ListFilter, Search, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { CourseHeader, GroupPicker, Dateline, BriefButton, Progress } from './CourseHeader.tsx'
import { TooltipProvider } from '@/components/ui/tooltip'
import { Select, SelectContent, SelectTrigger, SelectItem } from '@/components/ui/select'
import { Actions, Brief, Criteria, EditedDrafts, ResetDemo, Schedule, type Overlay } from './Dialogs.tsx'
import { RecordPanel } from './Record.tsx'
import { asOf, course, date, followUp, grading, keyOf, modes, roster, type Entry, type Mode } from './workspace.ts'
import { firstName, reason, shortTitle } from './followUp.ts'
import type { Case } from './triage.ts'
import { filters, useDemo, type DemoStore } from './storage.ts'
import { SplitView } from './SplitView.tsx'
import './style.css'

const normalize = (text: string) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

function Queue({ entries, current, choose, reviewed, list, mode, allGroups }: {
  entries: Entry[], current?: Entry, mode: Mode, allGroups: boolean, choose: (key: string) => void,
  reviewed: Set<string>, list: RefObject<HTMLOListElement | null>
}) {
  const grouped = mode !== 'Needs grading'
  const rosterView = mode === 'All students'
  const index = current ? entries.indexOf(current) : -1
  useEffect(() => {
    list.current?.querySelector('[aria-pressed=true]')?.parentElement?.scrollIntoView({ block: 'nearest' })
  }, [index, list, current?.person, current?.evidence])
  return <ol className={grouped ? "grouped" : undefined} data-roster={rosterView} ref={list} aria-label="Students" aria-describedby="queue-help">
    {entries.map((entry, i) => {
      const { person, evidence } = entry
      const done = !evidence && reviewed.has(person.student.id)
      const heading = grouped && person.priority !== entries[i-1]?.person.priority
      const tier = person.priority === 'High' ? 'High priority' : person.priority ?? 'Other students'
      return <li key={keyOf(entry)}>
        {heading && <div className="tier" data-priority={person.priority} aria-hidden>{tier}</div>}
        <button className="student" data-reviewed={done} aria-pressed={current === entry} tabIndex={current === entry ? 0 : -1}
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
          <span className="student-copy">
            <span className="identity">
              <strong>{person.student.name}</strong>
              {evidence && <span className="due" data-early={evidence.due > asOf}>{evidence.due > asOf ? 'Early' : 'Pending'}</span>}
              {done && <Check className="reviewed" aria-hidden/>}
            </span>
            <span className="reason">
              {mode === 'Follow-up' && allGroups && <><abbr aria-label={person.group.name}>{person.group.id}</abbr> · </>}
              {evidence
                ? shortTitle(evidence.item.title) + ' · ' + date(evidence.row!.submitted_at!) + ' · ' + person.group.id
                : rosterView ? person.student.id + (allGroups ? ' · ' + person.group.name : '') : reason(person)}
            </span>
          </span>
          {done && <span className="sr-only">Reviewed</span>}
          {grouped && <span className="sr-only">{tier}</span>}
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

  const [searching, setSearching] = useState(false)
  const startSearch = useRef<HTMLButtonElement>(null)
  function finishSearch() {
    setQuery('')
    setSearching(false)
    requestAnimationFrame(() => startSearch.current?.focus())
  }
  const [query, setQuery] = useState('')
  const [last, setLast] = useState<Case>()
  const list = useRef<HTMLOListElement>(null)
  const search = useRef<HTMLInputElement>(null)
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
  const hasNext = entries.some(e => e !== current && !reviewed.has(e.person.student.id))
  const drafts = { edits, save }

  function changeFilter(value: string) {
    update({}, {filter:value, recipient:'student'})
    setLast(undefined)
  }
  function toggleRemaining() {
    const limit = filter !== 'Unreviewed'
    const target = limit && current && reviewed.has(current.person.student.id)
      ? visible.find(e => !reviewed.has(e.person.student.id)) : current
    update({}, {filter:limit ? 'Unreviewed' : filters[0], selection:target ? keyOf(target) : '',
      recipient:target === current ? recipient : 'student'})
    setLast(undefined)
    requestAnimationFrame(focusCurrent)
  }
  function clear() {
    finishSearch()
    update({}, {filter:filters[0], recipient:'student'})
  }
  function navigate(m: Mode, g: string, target = current?.person, type = 'student') {
    setSearching(false)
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
    show('message')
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
      if (event.key === '/' && !event.altKey && !event.ctrlKey && !event.metaKey &&
          !activeDialog.current && !document.querySelector('[role="dialog"],[role="listbox"]') &&
          !(event.target instanceof Element && event.target.closest('input,textarea,[contenteditable]'))) {
        event.preventDefault()
        setSearching(true)
        search.current?.select()
        return
      }
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        if (document.querySelector('.coursework-dialog')) return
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
      <CourseHeader {...{group, mode, navigate, show, editCount}} status={demo.status} counts={modes.map(m => queues[m].length)}/>
      <SplitView preferred={demo.listWidth} saveWidth={listWidth => update({ listWidth })}>
        <section id="student-queue" className="queue" aria-label="Student queue">
          <div className="queue-head">
            <div className="queue-top">
              <h1 className={searching || filter !== filters[0] ? 'sr-only' : undefined}>Weekly Triage</h1>
              {!searching && filter !== filters[0] && <Button variant="ghost" size="sm" onClick={clear} aria-label={'Clear ' + filter + ' filter'}>{filter}<X/></Button>}
              {searching ? <div className="search">
                <Search aria-hidden/>
                <Input ref={search} autoFocus aria-keyshortcuts="/" value={query} aria-label="Search students" placeholder="Name or student ID"
                  onChange={e => { setQuery(e.target.value); setLast(undefined) }}
                  onKeyDown={e => {
                    if (e.key === 'Escape') finishSearch()
                    if (e.key === 'Enter') list.current?.querySelector<HTMLButtonElement>('[aria-pressed=true]')?.focus()
                  }}/>
                <Button aria-label="Clear search" variant="ghost" size="icon-xs" onClick={finishSearch}><X/></Button>
              </div> : <Button ref={startSearch} variant="ghost" size="icon-sm" aria-label="Find a student" title="Search students (/)"
                aria-keyshortcuts="/" onClick={() => setSearching(true)}><Search/></Button>}
              {mode === 'Follow-up' && <Select value={filter} onValueChange={changeFilter}>
                <SelectTrigger size="sm" className="priority-filter" data-active={filter !== filters[0]} title={filter === filters[0] ? 'Filter by priority or review status' : filter} aria-label="Filter by priority or review status">
                  <ListFilter/><span className="sr-only">{filter}</span>
                </SelectTrigger>
                <SelectContent position="popper" align="end">{filters.map(f => <SelectItem key={f} value={f}>{f}</SelectItem>)}</SelectContent>
              </Select>}
            </div>
            <GroupPicker {...{group,mode,navigate}}/>
          </div>
          <Queue allGroups={!group} mode={mode} key={mode + group + filter} {...{entries, current, reviewed, list}} choose={choose}/>
          <footer id="queue-help">
            <span className="sr-only">Use the up and down arrows to move between students.</span>
            {mode === 'Follow-up' ? <Progress completed={completed} total={visible.length}
              filter={filter} searching={!!query.trim()} toggle={toggleRemaining}/> :
              <span>{entries.length} {mode === 'Needs grading' ? 'to grade' : entries.length === 1 ? 'student' : 'students'}</span>}
            {resetNotice && !last && demo.status !== 'reset-failed' ? <span role="status">Demo reset</span>
              : last && reviewed.has(last.student.id) ? <div className="undo" role="status">
                <span className="sr-only">{firstName(last.student.name)} reviewed</span>
                <Button variant="link" size="sm" onClick={() => toggle(last)}>Undo</Button>
              </div> : null}
            <BriefButton show={show}/>
          </footer>
        </section>
        <div className="sheet">
          <Dateline show={show}/>
          <span role="status" className="sr-only">{entries.length} results. {current?.person.student.name}</span>
          {current ? <RecordPanel explain={() => show('rules')} hasNext={hasNext} key={mode + keyOf(current)} entry={current} recipient={recipient} setRecipient={type => choose(keyOf(current), type)}
            open={overlay === 'message'} {...{mode, reviewed, toggle, restore, show, ...drafts}}/>
            : <div className="empty"><Inbox/><h2>{filter === 'Unreviewed' && !query ? 'All caught up' : 'No matching students'}</h2>
              <Button variant="outline" onClick={clear}>Clear filters</Button></div>}
        </div>
      </SplitView>
    </div>
    <Schedule open={overlay === 'schedule'} change={show} restore={restore} openGroup={id => {
      focusResult.current = true
      navigate('Follow-up', id)
      show(null)
    }}/>
    <ResetDemo open={overlay === 'reset'} change={show} restore={restore} count={editCount} reviews={reviewed.size} reset={demo.reset}/>
    {/* Remove the outgoing focus trap immediately when a dialog opens another. */}
    {(!overlay || overlay === 'edits') && <EditedDrafts open={overlay === 'edits'} change={show} restore={restore} edits={edits} go={openDraft}/>}
    <Criteria person={current?.person} open={overlay === 'rules'} change={show} restore={restore}/>
    <Brief open={overlay === 'brief'} change={show} restore={restore} briefScope={briefKey.split('-')[2] || 'all'}
      initialGroup={briefKey.split('-')[1] || group || current?.person.group.id || course.groups[0].id} {...drafts}/>
    {(!overlay || overlay === 'actions') && <Actions open={overlay === 'actions'} change={show} restore={restore}
      navigate={(m,g) => { focusResult.current = true; navigate(m,g) }}
      jump={c => { focusResult.current = true; navigate(c.priority ? 'Follow-up' : 'All students', '', c) }}
      hasNext={hasNext} review={mode === 'Follow-up' && current && !reviewed.has(current.person.student.id)
        ? () => { focusResult.current = true; toggle(current.person) } : undefined}/>}
  </TooltipProvider>
}

// The four font subsets are bundled in the stylesheet. Decode them before
// measuring the first screen so fallback glyph widths never move the controls.
const root = createRoot(document.getElementById('root')!)
void Promise.allSettled(['Geist', 'Newsreader'].map(font =>
  document.fonts.load('16px ' + font, 'Kestrel Simić')
)).then(() => root.render(<StrictMode><App/></StrictMode>))

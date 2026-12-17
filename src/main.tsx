import { StrictMode, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import data from '../data/course.json'
import { triage, midtermThreshold, reviewDays, type Case, type Evidence } from './triage.ts'
import { reason, shortTitle, suggestion, firstName } from './followUp.ts'
import { Icon, Kestrel } from './Icons.tsx'
import './style.css'

const { course, as_of: asOf } = data
const { roster, followUp, grading, start } = triage(data)
const modes = ['Follow-up', 'Needs grading', 'All students'] as const
type Mode = typeof modes[number]
interface Entry { person: Case, evidence?: Evidence }
function keyOf({ person, evidence }: Entry) {
  return person.student.id + (evidence?.item.id ?? '')
}

function date(value: string, long = false) {
  const options: Intl.DateTimeFormatOptions = { timeZone: 'UTC', month: 'short', day: 'numeric' }
  if (long) Object.assign(options, { weekday: 'short', year: 'numeric' })
  return new Date(value.slice(0, 10) + 'T00:00Z').toLocaleDateString('en-US', options)
}
function stamp(value: string) {
  return date(value) + ' at ' + value.slice(11, 16)
}
function initials(name: string) {
  const words = name.split(' ')
  return words[0][0] + words.at(-1)![0]
}

function Avatar({ person }: { person: Case }) {
  return <span aria-hidden="true" className={'avatar color-' + (Number(person.student.id.slice(1)) % 7)}>
    {initials(person.student.name)}
  </span>
}

function Priority({ person }: { person: Case }) {
  const level = person.priority
  if (!level) return null
  return <span className={'badge ' + level}>
    <Icon name={level === 'High' ? 'high' : 'review'} size={14}/>{level}
  </span>
}

function Criteria() {
  const dialog = useRef<HTMLDialogElement>(null)
  return <>
    <button className="link" onClick={() => dialog.current!.showModal()}>
      <Icon name="info" size={17}/>How priority works
    </button>
    <dialog ref={dialog} aria-labelledby="criteria-title"
      onClick={event => { if (event.target === dialog.current) dialog.current.close() }}>
      <div className="rules">
        <header><h2 id="criteria-title">How priority works</h2>
          <button aria-label="Close" onClick={() => dialog.current!.close()}><Icon name="close"/></button>
        </header>
        <p>We check deadlines over the past {reviewDays} days, from {stamp(start)} up to {stamp(asOf)} in course time. We use each student’s extended deadline when available.</p>
        <h3>High</h3>
        <p>A missing midterm, two or more items marked missing, or a midterm below {midtermThreshold}% alongside a missing item.</p>
        <h3>Review</h3>
        <p>One other missing item or a midterm below {midtermThreshold}% alone. We use {midtermThreshold}% as a triage threshold. The course pass mark applies only to the overall grade.</p>
        <h3>Order within a priority</h3>
        <p>Missing midterm first, then more missing items, lower midterm results below {midtermThreshold}%, more recent gaps and finally student ID.</p>
        <h3>What stays out</h3>
        <p>We checked {roster.length} active students out of {data.students.length}. We skip withdrawals, practice, pre-enrollment deadlines and excused work. Only explicit missing marks count. A missing mark doesn’t tell us why.</p>
        <p>Work awaiting a grade goes to Needs grading. Each quiz shows its best graded attempt. The lowest quiz drops only in the course grade. Activity is context only. Week {data.current_week} is still in progress.</p>
      </div>
    </dialog>
  </>
}

function CourseHeader({ group, changeGroup }: { group: string, changeGroup: (value: string) => void }) {
  return <>
    <header className="masthead">
      <div className="wrap brand-bar">
        <div className="brand"><Kestrel/>Kestrel Polytechnic</div>
        <div className="course"><strong>{course.code}</strong> · {course.title}</div>
        <div className="teacher"><span className="avatar" aria-hidden="true">{initials(course.teacher.name)}</span>
          {course.teacher.name}</div>
      </div>
    </header>
    <div className="wrap titlebar">
      <div>
        <div className="title"><h1>Weekly Triage</h1><span>Week {data.current_week} of {course.weeks_in_term}</span></div>
        <div className="snapshot"><Icon name="calendar" size={16}/>
          <time dateTime={asOf}>{date(asOf, true)} · {asOf.slice(11)} course time</time>
        </div>
      </div>
      <div className="controls">
        <Criteria/>
        <label className="group-filter">
          <Icon name="users" size={19}/>
          <select aria-label="Filter by group" value={group} onChange={e => changeGroup(e.target.value)}>
            <option value="">All groups</option>
            {course.groups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
          </select>
          <Icon name="down" size={16}/>
        </label>
      </div>
    </div>
  </>
}

function QueueRow({ entry, current, choose, move }: {
  entry: Entry, current: boolean, choose: () => void, move: (key: string) => void
}) {
  const ref = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (current) ref.current?.scrollIntoView({ block: 'nearest' })
  }, [current, entry.person, entry.evidence])
  const { person, evidence } = entry
  return <li>
    <button className="student" ref={ref} aria-pressed={current} tabIndex={current ? 0 : -1}
      onClick={choose} onKeyDown={event => {
        if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
          event.preventDefault()
          move(event.key)
        }
      }}>
      <Avatar person={person}/>
      <span className="student-copy">
        <span className="identity"><strong>{person.student.name}</strong><span>{person.group.name}</span></span>
        <span className="reason">{evidence
          ? shortTitle(evidence.item.title) + ' · Submitted ' + date(evidence.row!.submitted_at!)
          : reason(person)}</span>
      </span>
      {evidence ? <span className="due">{evidence.due > asOf ? 'Early' : 'Pending'}</span> : <Priority person={person}/>}
      <Icon name="right" size={17}/>
    </button>
  </li>
}

function workStatus(e: Evidence) {
  if (e.state === 'graded') {
    return e.item.category === 'exam'
      ? (e.row!.score! * 100 / e.item.max_points) + '%'
      : e.row!.score + '/' + e.row!.max_points
  }
  if (e.state === 'pending') return 'Needs grading'
  return e.state.charAt(0).toUpperCase() + e.state.slice(1)
}

function WorkRow({ evidence: e, full = false }: { evidence: Evidence, full?: boolean }) {
  const category = e.item.category
  const graded = e.state === 'graded'
  const low = graded && e.item.id === 'M1' && e.row!.score! * 100 / e.item.max_points < midtermThreshold
  const detail = [
    e.extended && 'Extended to ' + stamp(e.due),
    e.extended && e.timing,
    e.makeUp && 'Make-up on ' + date(e.makeUp),
    graded && e.row!.score! > e.row!.max_points && e.row!.note,
    graded && e.row!.penalty_pct > 0 && e.row!.penalty_pct + '% late penalty included',
    full && category === 'quiz' && graded && 'Best graded attempt',
    !e.item.counts_toward_grade && 'Practice only',
  ].filter(Boolean).join(' · ')
  return <li className="work">
    <Icon name={category === 'quiz' || category === 'exam' ? category : 'assignment'} size={17}/>
    <div>{e.item.title.replace(' - ', ' · ')}{detail && <small>{detail}</small>}</div>
    <span className="work-date" title={stamp(e.due)}>Due {date(e.due)}</span>
    <span className={'state ' + (low ? 'low' : e.state)}>
      {graded && <span className="sr-only">Graded </span>}
      {low && 'Low · '}{workStatus(e)}
    </span>
  </li>
}

function FollowUp({ person, edits, save }: {
  person: Case, edits: Record<string, string>, save: (key: string, text: string) => void
}) {
  const [ta, setTA] = useState(false)
  const suggested = suggestion(person, ta)
  const key = person.student.id + (ta ? '-ta' : '')
  const message = edits[key] ?? suggested.draft
  return <section className="next">
    <div className="section-head">
      <h3><Icon name="draft" size={19}/>Suggested follow-up</h3>
      <label className="recipient">
        <select aria-label="Draft recipient" value={ta ? 'ta' : 'student'} onChange={e => setTA(e.target.value === 'ta')}>
          <option value="student">To {firstName(person.student.name)}</option>
          <option value="ta">To {firstName(person.group.ta)} (TA)</option>
        </select>
        <Icon name="down" size={15}/>
      </label>
    </div>
    <p>{suggested.action}</p>
    <Draft key={key} value={message} onChange={text => save(key, text)}/>
  </section>
}

function Draft({ value, onChange }: { value: string, onChange: (text: string) => void }) {
  const field = useRef<HTMLTextAreaElement>(null)
  const [status, setStatus] = useState<'idle' | 'copying' | 'copied' | 'failed'>('idle')
  const version = useRef(0)
  async function copy() {
    const request = ++version.current
    setStatus('copying')
    try {
      await navigator.clipboard.writeText(value)
      if (request === version.current) setStatus('copied')
    } catch {
      if (request !== version.current) return
      setStatus('failed')
      field.current?.focus()
      field.current?.select()
    }
  }
  return <div className="composer">
    <textarea ref={field} aria-label="Follow-up draft" spellCheck="false" value={value}
      onChange={e => { version.current++; setStatus('idle'); onChange(e.target.value) }}/>
    <div className="draft-actions">
      <span role="status">{status === 'failed' ? 'Copy failed. Select the text and use ⌘C or Ctrl+C.'
        : status === 'copied' ? 'Copied to clipboard. Nothing sent.' : 'Editable draft · Nothing sent'}</span>
      <button className="copy" onClick={copy} disabled={!value.trim() || status === 'copying'}>
        <Icon name={status === 'copied' ? 'check' : 'copy'} size={17}/>
        {status === 'copied' ? 'Copied' : status === 'copying' ? 'Copying…' : 'Copy draft'}
      </button>
    </div>
  </div>
}

function Detail({ entry, mode, edits, save }: {
  entry: Entry, mode: Mode, edits: Record<string, string>, save: (key: string, text: string) => void
}) {
  const { person: c, evidence } = entry
  const activeAt = c.student.last_active_at
  const pending = c.pending.map(e => shortTitle(e.item.title)).join(', ')
  return <article className="detail panel" aria-labelledby="student-name">
    <header className="profile">
      <Avatar person={c}/>
      <div>
        <div className="profile-name">
          <h2 id="student-name">{c.student.name}</h2>{!evidence && <Priority person={c}/>}
        </div>
        <div className="meta"><span>{c.group.name}</span><span>TA {c.group.ta}</span><span>Lab {c.group.lab}</span></div>
      </div>
    </header>
    <div className="detail-body" tabIndex={mode === 'All students' ? 0 : undefined}
      role="region" aria-label="Student record">
      {evidence && <section className="grading-note">
        <h3>Grade {shortTitle(evidence.item.title)}</h3>
        <p>Submitted {stamp(evidence.row!.submitted_at!)}. {evidence.due > asOf
          ? 'This came in early. Prioritize work that’s already due.' : 'Return feedback this week before the next assignment.'}</p>
        <p>{c.priority ? 'There’s a separate follow-up for ' + reason(c).toLowerCase() + '.' : 'No outreach needed for this submission.'}</p>
      </section>}
      <section className="evidence">
        <div className="section-head">
          <h3>{evidence ? 'Submission' : 'Recent coursework'}</h3>
          {!evidence && <span>{date(start)} – {date(asOf)}</span>}
        </div>
        <ul>{(evidence ? [evidence] : c.recent).map(e => <WorkRow key={e.item.id} evidence={e}/>)}</ul>
        {!evidence && <div className="context">
          <Icon name="clock" size={16}/>
          <span>Last active {stamp(activeAt)}. {pending ? pending + ' awaits grading.'
            : c.missing.length ? 'No reason is recorded for the missing work.' : ''}</span>
        </div>}
      </section>
      {c.priority && !evidence && <FollowUp person={c} edits={edits} save={save}/>}
      {mode === 'All students' && <section className="record">
        <h3>Other coursework</h3>
        <p>Quiz scores show the best graded attempt per quiz. The lowest quiz is dropped only in the course grade.</p>
        <ul>{c.work.filter(e => !e.inWindow).map(e => <WorkRow key={e.item.id} evidence={e} full/>)}</ul>
      </section>}
    </div>
  </article>
}

function App() {
  const [group, setGroup] = useState('')
  const [mode, setMode] = useState<Mode>('Follow-up')
  const [selection, setSelection] = useState('')
  const [edits, setEdits] = useState<Record<string, string>>({})
  const queue = useRef<HTMLOListElement>(null)
  const match = (c: Case) => !group || c.group.id === group
  const queues: Record<Mode, Entry[]> = {
    'Follow-up': followUp.filter(match).map(person => ({ person })),
    'Needs grading': grading.filter(e => match(e.person)),
    'All students': roster.filter(match).map(person => ({ person })),
  }
  const entries = queues[mode]
  const current = entries.find(e => keyOf(e) === selection) ?? entries[0]
  const choose = (index: number) => setSelection(keyOf(entries[index]))
  function move(index: number, key: string) {
    const next = key === 'Home' ? 0 : key === 'End' ? entries.length - 1
      : Math.max(0, Math.min(entries.length - 1, index + (key === 'ArrowDown' ? 1 : -1)))
    choose(next)
    queue.current!.querySelectorAll('button')[next].focus()
  }
  function filter(value: string) {
    setSelection(current && (!value || current.person.group.id === value) ? keyOf(current) : '')
    setGroup(value)
  }
  return <>
    <CourseHeader group={group} changeGroup={filter}/>
    <main className="workspace wrap">
      <section className="panel queue" aria-label="Student queue">
        <div className="modes" role="group" aria-label="Queue view">
          {modes.map(m => <button key={m} aria-pressed={mode === m} onClick={() => {
            if (mode === m) return
            const same = queues[m].find(e => e.person === current?.person)
            setSelection(same ? keyOf(same) : '')
            setMode(m)
          }}>{m} <span>{queues[m].length}</span></button>)}
        </div>
        <ol ref={queue} aria-label={mode} aria-describedby="queue-help">
          {entries.map((entry, i) => <QueueRow key={keyOf(entry)} entry={entry}
            current={current === entry} choose={() => choose(i)} move={key => move(i, key)}/>)}
        </ol>
        <footer id="queue-help"><span><kbd>↑</kbd> <kbd>↓</kbd> Move through queue</span>
          <span>{queues['All students'].length} active students</span></footer>
      </section>
      <span role="status" className="sr-only">{entries.length} results. {current && current.person.student.name}</span>
      {current ? <Detail key={mode + keyOf(current)} entry={current} mode={mode}
        edits={edits} save={(key, text) => setEdits(prev => ({ ...prev, [key]: text }))}/>
        : <div className="panel empty">No entries in this group. Try All groups.</div>}
    </main>
  </>
}

createRoot(document.getElementById('root')!).render(<StrictMode><App/></StrictMode>)

import { useRef, useState } from 'react'
import { assess } from './draftCoach.ts'
import { ArrowRight, Check, PenLine, ArrowUpRight, CircleHelp, Clock3, Undo2, Flag, CircleDot, FileText, ListChecks, ScrollText } from 'lucide-react'
import type { Overlay } from './Dialogs.tsx'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Composer } from './Composer.tsx'
import { firstName, reason, shortTitle, suggestion } from './followUp.ts'
import { StatusMark, byDeadline, stateOf, workStatus } from './Results.tsx'
import { type Case, type Evidence } from './triage.ts'
import { asOf, date, stamp, start, type Entry, type Edits, type Review, type Mode } from './workspace.ts'

export function Priority({ person, explain }: { person: Case, explain?: () => void }) {
  const level = person.priority
  if (!level) return null
  if (explain) return <button className={'priority ' + level} onClick={explain}
    aria-haspopup="dialog" aria-label={level + ' priority. Why this student?'}>
    {level === 'High' ? 'High priority' : 'Review'} <CircleHelp aria-hidden/>
  </button>
  return <Badge className={'priority ' + level}>
    {level === 'High' ? <Flag aria-hidden fill="currentColor"/> : <CircleDot aria-hidden/>}{level}
  </Badge>
}

function NextStep({person, ta}: {person: Case, ta:boolean}) {
  const gap = person.missing[0]
  if (ta) return <>Ask {firstName(person.group.ta)} to check in privately {person.group.lab.startsWith('Thursdays') ? 'after Thursday’s lab' : 'this week'}.</>
  if (person.missing.includes(person.midterm)) return <>Check for a scheduled make-up exam.</>
  if (person.lowMidterm != null) return <>Offer a midterm review during office hours.</>
  return <>Confirm the {shortTitle(gap.item.title)} record before the next quiz.</>
}

type Recipient = { recipient: string, setRecipient: (value: string) => void }
type Writing = { open:boolean, show:(value:Overlay) => void, restore:(event:Event) => void }

function FollowUp({ person, recipient, setRecipient, open, show, restore, ...drafts }:
  { person: Case } & Edits & Recipient & Writing) {
  const toTA = recipient === 'ta'
  const [preview, setPreview] = useState(false)
  const text = drafts.edits[person.student.id + '-' + recipient] ?? suggestion(person, toTA).draft
  const insight = preview ? assess(text) : null

  function changePreview(enabled:boolean) {
    setPreview(enabled)
    if (!enabled) requestAnimationFrame(() => document.querySelector<HTMLButtonElement>('.message-dialog .assist')?.focus())
  }

  return <Dialog open={open} onOpenChange={value => {
    if (!value) setPreview(false)
    show(value ? 'message' : null)
  }}>
    <DialogTrigger asChild><Button className="compose-button"><PenLine/>Draft message</Button></DialogTrigger>
    <DialogContent className="message-dialog sm:max-w-[640px]" onCloseAutoFocus={restore}
      onEscapeKeyDown={event => {
        if (!preview) return
        event.preventDefault()
        changePreview(false)
      }}>
      <DialogHeader>
        <DialogTitle>Draft message</DialogTitle>
        <DialogDescription data-caution={insight?.caution} aria-live="polite">
          {insight?.tip ?? <NextStep person={person} ta={toTA}/>}
        </DialogDescription>
      </DialogHeader>
      <Tabs value={recipient} onValueChange={value => { setPreview(false); setRecipient(value) }} className="follow">
        <div className="to-line">
          <span>To <strong>{toTA ? person.group.ta : person.student.name}</strong></span>
          <TabsList aria-label="Draft recipient" data-recipient={recipient}>
            <TabsTrigger value="student">Student</TabsTrigger>
            <TabsTrigger value="ta">TA</TabsTrigger>
          </TabsList>
        </div>
        {['student', 'ta'].map(type => {
          const ta = type === 'ta'
          return <TabsContent key={type} value={type} tabIndex={-1}>
            <Composer coach={{ person, ta, preview, setPreview:changePreview }} id={person.student.id + '-' + type}
              original={suggestion(person, ta).draft} {...drafts}/>
          </TabsContent>
        })}
      </Tabs>
    </DialogContent>
  </Dialog>
}

function WorkRow({ evidence: e, full = false, selected = false }: {
  evidence: Evidence, full?: boolean, selected?: boolean
}) {
  const category = e.item.category
  const graded = e.state === 'graded'
  const low = stateOf(e) === 'low'
  const detail = [
    e.extended && 'Extended to ' + stamp(e.due),
    e.extended && e.timing,
    e.makeUp && 'Make-up on ' + date(e.makeUp),
    graded && e.row!.score! > e.row!.max_points && e.row!.note,
    graded && e.row!.penalty_pct > 0 && e.row!.penalty_pct + '% late penalty included',
    full && category === 'quiz' && graded && 'Best graded attempt',
    !e.item.counts_toward_grade && 'Practice only',
  ].filter(Boolean).join(' · ')
  const [title, subtitle] = e.item.title.split(' - ')
  return <li className="work" aria-current={selected || undefined}>
    <div>{title}{subtitle && <span> · {subtitle}</span>}{detail && <small>{detail}</small>}</div>
    <time className="work-date" dateTime={e.due} title={stamp(e.due)}>Due {date(e.due)}{selected && <small>{e.due.slice(11)}</small>}</time>
    <span className={'state ' + (low ? 'low' : e.state)}>
      {(low || e.state === 'missing' || e.state === 'pending') && <StatusMark state={stateOf(e)}/>}
      {graded && <span className="sr-only">Graded </span>}
      {low && 'Low · '}{workStatus(e)}
    </span>
  </li>
}

function Recent({ person }:{person:Case}) {
  const missing = person.missing.length
  const ordered = byDeadline(person)
  const [open, setOpen] = useState(false)
  const [cursor, setCursor] = useState(0)
  const [chosen, setChosen] = useState<string>()
  const trigger = useRef<HTMLButtonElement | null>(null)
  const rows = useRef<HTMLOListElement>(null)

  function inspect(button:HTMLButtonElement, id?:string) {
    trigger.current = button
    setChosen(id)
    setOpen(true)
  }
  return <section className="recent">
    <div className="section-head">
      <h3>Coursework <span className="sr-only">{date(start)} – {date(asOf)}</span></h3>
      <Dialog open={open} onOpenChange={setOpen}>
        <Button variant="ghost" size="sm" aria-label="Coursework details" aria-haspopup="dialog"
          onClick={event => inspect(event.currentTarget)}>Details<ArrowUpRight/></Button>
        <DialogContent className="coursework-dialog sm:max-w-[640px]" onCloseAutoFocus={event => {
          event.preventDefault()
          trigger.current?.focus({preventScroll:true})
        }}>
          <DialogHeader>
            <DialogTitle>{person.student.name}</DialogTitle>
            <DialogDescription>{person.student.id} · {person.group.name} · {person.group.lab} · TA {person.group.ta}</DialogDescription>
          </DialogHeader>
          <section className="evidence">
            <h3>Coursework from {date(start)} to {date(asOf)}</h3>
            <ul>{ordered.map(e => <WorkRow key={e.item.id} evidence={e} selected={e.item.id === chosen}/>)}</ul>
            <div className="context"><Clock3/>Last active {stamp(person.student.last_active_at)}. {missing > 0 && 'No reason is recorded for the missing work.'}</div>
          </section>
          <p>{suggestion(person,false).action}</p>
        </DialogContent>
      </Dialog>
    </div>
    <ol className="marksheet" ref={rows} aria-label="Items by due date">
      {ordered.map((e,i) => {
        const state = stateOf(e)
        const Icon = e.item.category === 'exam' ? ScrollText : e.item.category === 'quiz' ? ListChecks : FileText
        return <li key={e.item.id}>
          <button type="button" className="result-row" tabIndex={cursor === i ? 0 : -1}
            aria-haspopup="dialog" onFocus={() => setCursor(i)}
            onClick={event => inspect(event.currentTarget,e.item.id)}
            onKeyDown={event => {
              const last = ordered.length - 1
              const index = {ArrowDown:Math.min(i + 1,last), ArrowUp:Math.max(i - 1,0), Home:0, End:last}
              if (!Object.hasOwn(index,event.key)) return
              event.preventDefault()
              rows.current?.querySelectorAll('button')[index[event.key as keyof typeof index]].focus()
            }}>
            <span className="item-symbol"><Icon aria-hidden/></span>
            <strong>{shortTitle(e.item.title)}</strong>
            <time dateTime={e.due}><span className="sr-only">Due </span>{date(e.due)}</time>
            <span className={'state ' + state}>
              <StatusMark state={state}/>
              {state === 'graded' && <span className="sr-only">Graded </span>}
              {state === 'pending' ? <><span className="sr-only">{shortTitle(e.item.title)} awaits grading</span>Pending</>
                : <>{state === 'low' && 'Low · '}<span>{workStatus(e)}</span></>}
            </span>
          </button>
        </li>
      })}
    </ol>
  </section>
}

export function RecordPanel({ entry, mode, reviewed, toggle, edits, save, recipient, setRecipient, explain, hasNext, ...writing }: Review & Edits & Recipient & Writing & {
  entry: Entry, mode: Mode, explain: () => void, hasNext: boolean
}) {
  const { person: c, evidence } = entry
  const pending = c.pending.map(e => shortTitle(e.item.title)).join(', ')
  const done = reviewed.has(c.student.id)
  return <article className="detail" data-follow={mode === 'Follow-up'} aria-labelledby="student-name">
    <header className="profile">
      <div className="profile-name">
        <h2 id="student-name">{c.student.name}</h2>
        {!evidence && <Priority person={c} explain={explain}/>}
      </div>
      <div className="meta">
        <span className={mode === 'Follow-up' ? 'sr-only' : ''}>{c.student.id}</span>
        <span>{c.group.name}</span><span>TA {c.group.ta}</span>
        {mode !== 'Follow-up' && <span>Lab {c.group.lab.slice(0,3)} {c.group.lab.slice(-5)}</span>}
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
      {mode === 'Follow-up' ? <Recent person={c}/> : <section className="evidence">
        <div className="section-head">
          <h3>{evidence ? 'Submission' : 'Recent coursework'}</h3>
          {!evidence && <span>{date(start)} – {date(asOf)}</span>}
        </div>
        <ul>{(evidence ? [evidence] : c.recent).map(e => <WorkRow key={e.item.id} evidence={e}/>)}</ul>
        {!evidence && <div className="context">
          <Clock3 aria-hidden/>
          <span>Last active {stamp(c.student.last_active_at)}. {pending ? pending + ' awaits grading.'
            : c.missing.length ? 'No reason is recorded for the missing work.' : ''}</span>
        </div>}
      </section>}
      {c.priority && !evidence && <section className="next-step">
        <h3>Next step</h3>
        <p><NextStep person={c} ta={false}/></p>
        <div className="decisions">
          <FollowUp person={c} edits={edits} save={save} recipient={recipient} setRecipient={setRecipient} {...writing}/>
          {mode === 'Follow-up' && <Button variant="outline" className="review-button" data-done={done}
            onClick={() => toggle(c)}>{done ? <><Undo2/> Reopen</> : hasNext ? <>Review &amp; next <ArrowRight/></> : <><Check/>Mark reviewed</>}</Button>}
        </div>
      </section>}
      {mode === 'All students' && <section className="record">
        <h3>Other coursework</h3>
        <p>Quiz scores show the best graded attempt per quiz. The lowest quiz is dropped only in the course grade.</p>
        <ul>{c.work.filter(e => !e.inWindow).map(e => <WorkRow key={e.item.id} evidence={e} full/>)}</ul>
      </section>}
    </div>
  </article>
}

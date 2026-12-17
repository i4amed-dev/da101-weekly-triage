import { ArrowRight, Check, CircleHelp, CircleMinus, Clock3, GraduationCap, Undo2, UserRound, Flag, CircleDot } from 'lucide-react'
import { Initials } from './Initials.tsx'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Composer } from './Composer.tsx'
import { reason, shortTitle, suggestion } from './followUp.ts'
import { midtermThreshold, type Case, type Evidence } from './triage.ts'
import { asOf, date, stamp, start, type Entry, type Edits, type Review, type Mode } from './workspace.ts'

export function Priority({ person, explain }: { person: Case, explain?: () => void }) {
  const level = person.priority
  if (!level) return null
  if (explain) return <button className={'priority ' + level} onClick={explain}
    aria-haspopup="dialog" aria-label={level + ' priority. Why this student?'}>
    {level} <CircleHelp aria-hidden/>
  </button>
  return <Badge className={'priority ' + level}>
    {level === 'High' ? <Flag aria-hidden fill="currentColor"/> : <CircleDot aria-hidden/>}{level}
  </Badge>
}

type Recipient = { recipient: string, setRecipient: (value: string) => void }
function FollowUp({ person, recipient, setRecipient, ...drafts }: { person: Case } & Edits & Recipient) {
  return <Tabs value={recipient} onValueChange={setRecipient} className="follow">
    <div className="section-head">
      <h3>Suggested follow-up</h3>
      <TabsList aria-label="Draft recipient" data-recipient={recipient}>
        <TabsTrigger value="student"><UserRound/>Student</TabsTrigger>
        <TabsTrigger value="ta"><GraduationCap/>TA</TabsTrigger>
      </TabsList>
    </div>
    {['student', 'ta'].map(type => {
      const ta = type === 'ta'
      const suggested = suggestion(person, ta)
      const id = person.student.id + '-' + type
      return <TabsContent key={type} value={type} tabIndex={-1}>
        <p className="advice">{suggested.action}</p>
        <div className="letter">
          <div className="to-line">To <strong>{ta ? person.group.ta : person.student.name}</strong>
            {ta && <span>Teaching assistant</span>}
          </div>
          <Composer coach={{ person, ta }} id={id} original={suggested.draft} {...drafts}/>
        </div>
      </TabsContent>
    })}
  </Tabs>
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
  const [title, subtitle] = e.item.title.split(' - ')
  return <li className="work">
    <div>{title}{subtitle && <span> · {subtitle}</span>}{detail && <small>{detail}</small>}</div>
    <span className="work-date" title={stamp(e.due)}>Due {date(e.due)}</span>
    <span className={'state ' + (low ? 'low' : e.state)}>
      {e.state === 'missing' && <CircleMinus aria-hidden/>}
      {graded && <span className="sr-only">Graded </span>}
      {low && 'Low · '}{workStatus(e)}
    </span>
  </li>
}

export function RecordPanel({ entry, mode, reviewed, toggle, edits, save, recipient, setRecipient, explain, hasNext }: Review & Edits & Recipient & {
  entry: Entry, mode: Mode, explain: () => void, hasNext: boolean
}) {
  const { person: c, evidence } = entry
  const pending = c.pending.map(e => shortTitle(e.item.title)).join(', ')
  const done = reviewed.has(c.student.id)
  return <article className="detail" aria-labelledby="student-name">
    <header className="profile">
      <Initials name={c.student.name}/>
      <div>
        <div className="profile-name">
          <h2 id="student-name">{c.student.name}</h2>{!evidence && <Priority person={c} explain={explain}/>}
        </div>
        <div className="meta"><b>{c.student.id}</b><span>{c.group.name}</span><span>TA {c.group.ta}</span><span>Lab {c.group.lab.slice(0,3)} {c.group.lab.slice(-5)}</span></div>
      </div>
      {mode === 'Follow-up' && <Button variant="outline" className="review-button" data-done={done}
        onClick={() => toggle(c)}>{done ? <><Undo2/> Reopen</> : hasNext ? <>Review &amp; next <ArrowRight/></> : <><Check/>Mark reviewed</>}</Button>}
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
          <Clock3 aria-hidden/>
          <span>Last active {stamp(c.student.last_active_at)}. {pending ? pending + ' awaits grading.'
            : c.missing.length ? 'No reason is recorded for the missing work.' : ''}</span>
        </div>}
      </section>
      {c.priority && !evidence && <FollowUp person={c} edits={edits} save={save} recipient={recipient} setRecipient={setRecipient}/>}
      {mode === 'All students' && <section className="record">
        <h3>Other coursework</h3>
        <p>Quiz scores show the best graded attempt per quiz. The lowest quiz is dropped only in the course grade.</p>
        <ul>{c.work.filter(e => !e.inWindow).map(e => <WorkRow key={e.item.id} evidence={e} full/>)}</ul>
      </section>}
    </div>
  </article>
}

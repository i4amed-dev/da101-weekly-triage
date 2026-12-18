import { useState } from 'react'
import { ArrowUpRight, RotateCcw, NotebookPen } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CalendarDays, CheckCheck, ClipboardList, Info, Layers, UserRound, UsersRound } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Kbd } from '@/components/ui/kbd'
import { firstName, shortTitle } from './followUp.ts'
import { Timetable } from './Timetable.tsx'
import { Composer } from './Composer.tsx'
import { midtermThreshold, reviewDays, type Case } from './triage.ts'
import { asOf, briefFor, course, modes, queueLabel, roster, stamp, start, total, week, type Edits, type Mode } from './workspace.ts'

export type Overlay = 'actions' | 'rules' | 'brief' | 'reset' | 'edits' | 'schedule' | 'message' | null
type Change = (value: Overlay) => void
interface Modal { open: boolean, change: Change, restore: (event: Event) => void }

export function Schedule({ open, change, restore, openGroup }: Modal & {openGroup:(id:string) => void}) {
  return <Dialog open={open} onOpenChange={value => change(value ? 'schedule' : null)}>
    <DialogContent className="schedule-dialog sm:max-w-[550px]" onCloseAutoFocus={restore}>
      <DialogHeader>
        <DialogTitle>Course schedule</DialogTitle>
        <DialogDescription>{course.title} · {course.term} · Course time</DialogDescription>
      </DialogHeader>
      <Timetable openGroup={openGroup}/>
    </DialogContent>
  </Dialog>
}

function PriorityReason({person}: {person:Case}) {
  const { missing, lowMidterm, midterm, priority, student } = person
  const names = new Intl.ListFormat('en').format(missing.map(e => shortTitle(e.item.title)))
  const gap = missing.length ? names + (missing.length === 1 ? ' is' : ' are') + ' marked missing.' : ''
  const exam = lowMidterm == null ? '' : `The midterm score of ${lowMidterm}% is below the ${midtermThreshold}% review threshold.`
  const why = missing.includes(midterm)
    ? 'A missing midterm takes priority over other gaps.'
    : missing.length > 1 ? 'Two or more missing items qualify for High priority.'
    : priority === 'High' ? 'A low midterm score and missing work together make this a high priority.'
    : 'This calls for a check-in this week.'
  return <section className="priority-reason">
    <h3>Why {firstName(student.name)} {priority === 'High' ? 'is a high priority' : 'needs a review'}</h3>
    <p>{exam} {gap} {why}</p>
  </section>
}

export function Criteria({ open, change, restore, person }: Modal & {person?:Case}) {
  return <Dialog open={open} onOpenChange={show => change(show ? 'rules' : null)}>
    <DialogContent onCloseAutoFocus={restore} className="rules sm:max-w-[610px]">
      <DialogHeader>
        <DialogTitle>How priority works</DialogTitle>
        <DialogDescription>We check the last {reviewDays} days of deadlines, from {stamp(start)} up to {stamp(asOf)} in course time. Extensions replace the original deadline.</DialogDescription>
      </DialogHeader>
      {person?.priority && <PriorityReason person={person}/>}
      <div className="rule-pair">
        <section><h3>High</h3>
          <p>A missing midterm, two or more missing items, or a midterm below {midtermThreshold}% with one missing item.</p>
        </section>
        <section><h3>Review</h3>
          <p>One other missing item or a midterm below {midtermThreshold}% alone. This is a triage threshold. The pass mark applies to the overall grade.</p>
        </section>
      </div>
      <section><h3>Order within a priority</h3>
        <p>Missing midterm first, then more missing items, lower midterm results below {midtermThreshold}%, more recent gaps and finally student ID.</p></section>
      <section><h3>What stays out</h3>
        <p>We checked {roster.length} active students out of {total}. We skip withdrawals, practice, pre-enrollment deadlines and excused work. Only explicit missing marks count.</p>
        <p>Submitted work awaiting a grade appears in Grading. Each quiz shows its best graded attempt. The lowest quiz drops only in the course grade. Activity is context only. Week {week} is still in progress.</p>
      </section>
    </DialogContent>
  </Dialog>
}

export function Brief({ open, change, restore, initialGroup, briefScope, ...drafts }: Edits & Modal & {
  initialGroup: string, briefScope: string
}) {
  return <Dialog open={open} onOpenChange={show => change(show ? 'brief' : null)}>
    <DialogContent onCloseAutoFocus={restore} className="brief sm:max-w-xl">
      <DialogHeader>
        <DialogTitle>Create TA brief</DialogTitle>
        <DialogDescription>Draft a private note for one lab with student names and topics.</DialogDescription>
      </DialogHeader>
      <BriefForm initialGroup={initialGroup} briefScope={briefScope} {...drafts}/>
    </DialogContent>
  </Dialog>
}

function BriefForm({ initialGroup, briefScope, ...drafts }: Edits & { initialGroup: string, briefScope: string }) {
  const [groupId, setGroup] = useState(initialGroup)
  const [scope, setScope] = useState(briefScope)
  const { cases, group, text } = briefFor(groupId, scope === 'high')
  const id = `brief-${groupId}-${scope}`
  return <>
    <div className="flex gap-3">
      <Select value={groupId} onValueChange={setGroup}>
        <SelectTrigger className="flex-1" aria-label="Brief group"><UsersRound/><SelectValue/></SelectTrigger>
        <SelectContent position="popper">{course.groups.map(g => <SelectItem key={g.id} value={g.id}>{g.name} · {g.ta}</SelectItem>)}</SelectContent>
      </Select>
      <Select value={scope} onValueChange={setScope}>
        <SelectTrigger aria-label="Brief priority"><SelectValue/></SelectTrigger>
        <SelectContent position="popper">
          <SelectItem value="all">High and Review</SelectItem>
          <SelectItem value="high">High only</SelectItem>
        </SelectContent>
      </Select>
    </div>
    <p className="text-sm text-muted-foreground">{group.lab} · {cases.length} {cases.length === 1 ? 'student' : 'students'} · Includes reviewed cases</p>
    <Composer key={id} id={id} original={text} label="TA brief" brief {...drafts}/>
  </>
}

export function Actions({ open, change, restore, navigate, jump, review, hasNext }: Modal & {
  hasNext: boolean,
  navigate: (mode: Mode, group: string) => void,
  jump: (c: Case) => void, review?: () => void
}) {
  return <CommandDialog onCloseAutoFocus={restore} title="Quick actions" description="Search all active students, switch queues or prepare a brief."
    open={open} showCloseButton={false} onOpenChange={show => change(show ? 'actions' : null)}>
    <CommandInput placeholder="Find a student or action…" aria-label="Find a student or action"/>
    <CommandList>
      <CommandEmpty>No students or actions found.</CommandEmpty>
      <CommandGroup heading="Quick actions">
        <CommandItem onSelect={() => change('brief')}><ClipboardList/>Create TA brief</CommandItem>
        {review && <CommandItem onSelect={() => { change(null); review() }}><CheckCheck/>{hasNext ? 'Review and next' : 'Mark reviewed'}</CommandItem>}
        <CommandItem onSelect={() => change('edits')}><NotebookPen/>Edited drafts</CommandItem>
        <CommandItem onSelect={() => change('schedule')}><CalendarDays/>Course schedule</CommandItem>
        <CommandItem onSelect={() => change('reset')}><RotateCcw/>Reset demo</CommandItem>
        <CommandItem onSelect={() => change('rules')}><Info/>How priority works</CommandItem>
      </CommandGroup>
      <CommandGroup heading="Queues">
        {modes.map(m => <CommandItem key={m} keywords={[m]} onSelect={() => { change(null); navigate(m, '') }}>
          <Layers/>{queueLabel[m]}
        </CommandItem>)}
        {course.groups.map(g => <CommandItem key={g.id} onSelect={() => { change(null); navigate('Follow-up', g.id) }}>
          <UsersRound/>{g.name} follow-ups
        </CommandItem>)}
      </CommandGroup>
      <CommandGroup heading="All active students">
        {roster.map(c => <CommandItem key={c.student.id} value={c.student.name + ' ' + c.group.name + ' ' + c.student.id}
          onSelect={() => { change(null); jump(c) }}>
          <UserRound/>{c.student.name}<span className="ml-auto text-muted-foreground">{c.student.id} · {c.group.name}</span>
        </CommandItem>)}
      </CommandGroup>
    </CommandList>
    <div className="palette-help"><Kbd>↑</Kbd><Kbd>↓</Kbd> Navigate <Kbd>Enter</Kbd> Select <Kbd>Esc</Kbd> Close</div>
  </CommandDialog>
}

export function ResetDemo({open, change, restore, reset, count, reviews}: Modal & {
  reset: () => void, count: number, reviews: number
}) {
  return <Dialog open={open} onOpenChange={show => change(show ? 'reset' : null)}>
    <DialogContent className="reset-dialog sm:max-w-md" onCloseAutoFocus={restore}>
      <DialogHeader>
        <DialogTitle>Reset this demo?</DialogTitle>
        <DialogDescription>
          {count || reviews ? `Clear ${reviews} review ${reviews === 1 ? 'mark' : 'marks'} and ${count} edited ${count === 1 ? 'draft' : 'drafts'} from this browser, including open tabs. ` : ''}
          Return to the original queue, filters and suggested messages. The course data stays unchanged.
        </DialogDescription>
      </DialogHeader>
      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={() => change(null)}>Cancel</Button>
        <Button variant="destructive" onClick={reset}><RotateCcw/>Reset demo</Button>
      </div>
    </DialogContent>
  </Dialog>
}

export function EditedDrafts({open, change, restore, edits, go}: Modal & {
  edits: Record<string,string>, go: (key: string) => void
}) {
  return <Dialog open={open} onOpenChange={show => change(show ? 'edits' : null)}>
    <DialogContent className="edits-dialog" onCloseAutoFocus={restore}>
      <DialogHeader>
        <DialogTitle>Edited drafts</DialogTitle>
        <DialogDescription>Pick up an edit or restore its original wording in the editor. Nothing has been sent.</DialogDescription>
      </DialogHeader>
      {Object.keys(edits).length === 0
        ? <p className="text-sm py-4">Student messages, TA notes and lab briefs appear here as you edit them.</p>
        : <ul>{Object.entries(edits).map(([key,text]) => {
          const [id, kind, scope] = key.split('-')
          const person = roster.find(c => c.student.id === id)
          const group = course.groups.find(g => g.id === kind)
          const title = person ? person.student.name + (kind === 'ta' ? ' · TA note' : ' · Student')
            : group?.name + ' · TA brief · ' + (scope === 'high' ? 'High only' : 'High and Review')
          return <li key={key}><button onClick={() => go(key)}>
            <span><strong>{title}</strong><small>{text.trim() || 'Empty draft'}</small></span><ArrowUpRight/>
          </button></li>
        })}</ul>}
    </DialogContent>
  </Dialog>
}

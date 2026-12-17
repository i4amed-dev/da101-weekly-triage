import { useState } from 'react'
import { CheckCheck, ClipboardList, Info, Layers, UserRound, UsersRound } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Kbd } from '@/components/ui/kbd'
import { Composer } from './Composer.tsx'
import { midtermThreshold, reviewDays, type Case } from './triage.ts'
import { asOf, briefFor, course, modes, roster, stamp, start, total, week, type Edits, type Mode } from './workspace.ts'

export type Overlay = 'actions' | 'rules' | 'brief' | null
type Change = (value: Overlay) => void
interface Modal { open: boolean, change: Change, restore: (event: Event) => void }

export function Criteria({ open, change, restore }: Modal) {
  return <Dialog open={open} onOpenChange={show => change(show ? 'rules' : null)}>
    <DialogContent onCloseAutoFocus={restore} className="rules">
      <DialogHeader>
        <DialogTitle>How priority works</DialogTitle>
        <DialogDescription>We check the last {reviewDays} days of deadlines, from {stamp(start)} up to {stamp(asOf)} in course time. Extensions replace the original deadline.</DialogDescription>
      </DialogHeader>
      <section><h3>High</h3>
        <p>A missing midterm, two or more items marked missing, or a midterm below {midtermThreshold}% alongside a missing item.</p></section>
      <section><h3>Review</h3>
        <p>One other missing item or a midterm below {midtermThreshold}% alone. We use {midtermThreshold}% as a triage threshold. The course pass mark applies only to the overall grade.</p></section>
      <section><h3>Order within a priority</h3>
        <p>Missing midterm first, then more missing items, lower midterm results below {midtermThreshold}%, more recent gaps and finally student ID.</p></section>
      <section><h3>What stays out</h3>
        <p>We checked {roster.length} active students out of {total}. We skip withdrawals, practice, pre-enrollment deadlines and excused work. Only explicit missing marks count.</p>
        <p>Submitted work awaiting a grade goes to Needs grading. Each quiz shows its best graded attempt. The lowest quiz drops only in the course grade. Activity is context only. Week {week} is still in progress.</p>
      </section>
    </DialogContent>
  </Dialog>
}

export function Brief({ open, change, restore, initialGroup, ...drafts }: Edits & Modal & {
  initialGroup: string
}) {
  return <Dialog open={open} onOpenChange={show => change(show ? 'brief' : null)}>
    <DialogContent onCloseAutoFocus={restore} className="brief sm:max-w-xl">
      <DialogHeader>
        <DialogTitle>Create TA brief</DialogTitle>
        <DialogDescription>Prepare one private note for a single lab. The suggested brief includes names and topics only.</DialogDescription>
      </DialogHeader>
      <BriefForm initialGroup={initialGroup} {...drafts}/>
    </DialogContent>
  </Dialog>
}

function BriefForm({ initialGroup, ...drafts }: Edits & { initialGroup: string }) {
  const [groupId, setGroup] = useState(initialGroup)
  const [scope, setScope] = useState('all')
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

export function Actions({ open, change, restore, navigate, jump, review }: Modal & {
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
        {review && <CommandItem onSelect={() => { change(null); review() }}><CheckCheck/>Review and next</CommandItem>}
        <CommandItem onSelect={() => change('rules')}><Info/>How priority works</CommandItem>
      </CommandGroup>
      <CommandGroup heading="Queues">
        {modes.map(m => <CommandItem key={m} onSelect={() => { change(null); navigate(m, '') }}>
          <Layers/>{m}
        </CommandItem>)}
        {course.groups.map(g => <CommandItem key={g.id} onSelect={() => { change(null); navigate('Follow-up', g.id) }}>
          <UsersRound/>{g.name} follow-ups
        </CommandItem>)}
      </CommandGroup>
      <CommandGroup heading="All active students">
        {roster.map(c => <CommandItem key={c.student.id} value={c.student.name + ' ' + c.group.name}
          onSelect={() => { change(null); jump(c) }}>
          <UserRound/>{c.student.name}<span className="ml-auto text-muted-foreground">{c.group.name}</span>
        </CommandItem>)}
      </CommandGroup>
    </CommandList>
    <div className="palette-help"><Kbd>↑</Kbd><Kbd>↓</Kbd> Navigate <Kbd>Enter</Kbd> Select <Kbd>Esc</Kbd> Close</div>
  </CommandDialog>
}

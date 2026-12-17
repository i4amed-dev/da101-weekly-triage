import type { Case } from './triage.ts'

export const firstName = (name: string) => name.split(' ')[0]
export const shortTitle = (title: string) => title.split(' - ')[0]

export function reason(c: Case) {
  const count = c.missing.length
  if (c.missing.includes(c.midterm)) {
    return count === 1 ? 'Midterm marked missing' : `${count} missing, including the midterm`
  }
  const gap = count > 1 ? `${count} missing` : count ? `${shortTitle(c.missing[0].item.title)} missing` : ''
  return [c.lowMidterm != null ? `Midterm ${c.lowMidterm}%` : '', gap].filter(Boolean).join(' · ')
    || (c.pending.length ? 'Waiting for feedback' : c.midterm.state === 'excused' ? 'Midterm excused' : 'No priority flags')
}

export function suggestion(c: Case, ta: boolean) {
  const name = firstName(c.student.name)
  const examGap = c.missing.includes(c.midterm)
  const examLow = c.lowMidterm != null
  const item = c.missing[0] && shortTitle(c.missing[0].item.title)
  const topic = examGap || examLow ? 'the midterm' : item
  // The snapshot is Wednesday. Only Thursday's lab is still ahead this week.
  const meeting = c.group.lab.startsWith('Thursdays') ? 'after Thursday’s lab' : 'this week'
  if (ta) {
    return {
      action: `Ask ${firstName(c.group.ta)} to check in privately ${meeting} and suggest one next step.`,
      draft: `Hi ${firstName(c.group.ta)}, could you check in privately with ${c.student.name} ${meeting} about ${topic}? Please offer help with the next assignment and let me know if I can follow up. Thanks, Mila`,
    }
  }
  if (examGap) {
    return {
      action: 'Check for a make-up arrangement today. Offer to meet before Assignment 3 is due.',
      draft: `Hi ${name}, I can’t see a DA101 midterm submission. Does that match your record? Could we meet this week to plan for Assignment 3?\n\nMila`,
    }
  }
  if (examLow) {
    return {
      action: `Offer office hours to review the midterm${item ? ' and check the ' + item + ' record' : ''}.`,
      draft: `Hi ${name}, would you like to review the DA101 midterm in office hours this week?${item ? ' We can also check the record for ' + item + '.' : ''}\n\nMila`,
    }
  }
  return {
    action: `Check the ${item} record and offer a quick review of the topic before the next quiz.`,
    draft: `Hi ${name}, I can’t see ${item} on my side in DA101. Does that match your record? Would it help to review the topic together this week?\n\nMila`,
  }
}

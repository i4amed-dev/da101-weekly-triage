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
  const meeting = c.group.id === 'G2' ? 'after Thursday’s lab' : 'this week'
  if (ta) {
    return {
      action: `Ask ${firstName(c.group.ta)} to check in privately ${meeting} and suggest one next step.`,
      draft: `Hi ${firstName(c.group.ta)}, could you check in privately with ${c.student.name} ${meeting} about ${topic}? Please offer help with the next assignment and let me know if I can follow up. Thanks, Mila`,
    }
  }
  if (examGap) {
    return {
      action: 'Check the midterm record today, then offer a time to catch up this week.',
      draft: `Hi ${name}, I can’t see a DA101 midterm submission on my side. Could you let me know if I’m missing anything? I’d be happy to meet this week to plan the next steps.\n\nMila`,
    }
  }
  if (examLow) {
    return {
      action: `Offer office hours to review the midterm${item ? ' and check the ' + item + ' record' : ''}.`,
      draft: `Hi ${name}, would you like to go over the DA101 midterm together in office hours this week?${item ? ' We could also check what’s showing for ' + item + '.' : ''} Let me know what would help most.\n\nMila`,
    }
  }
  return {
    action: `Check the ${item} record and offer a quick review of the topic before the next quiz.`,
    draft: `Hi ${name}, could you check whether ${item} shows up for you in DA101? I can’t see it on my side. Would it help to go over the topic together this week?\n\nMila`,
  }
}

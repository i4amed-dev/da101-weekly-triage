import data from '../data/course.json'
import { triage, type Case, type Evidence } from './triage.ts'
import { firstName, shortTitle } from './followUp.ts'

export const { course, items, as_of: asOf, current_week: week } = data
export const total = data.students.length
export const { roster, followUp, grading, start } = triage(data)
export const modes = ['Follow-up', 'Needs grading', 'All students'] as const
export type Mode = typeof modes[number]
export const queueLabel: Record<Mode, string> = {
  'Follow-up': 'Follow-up',
  'Needs grading': 'Grading',
  'All students': 'Roster',
}
export interface Entry { person: Case, evidence?: Evidence }
export type Edits = { edits: Record<string, string>, save: (key: string, text: string) => void }
export type Review = { reviewed: Set<string>, toggle: (person: Case) => void }

export function keyOf({ person, evidence }: Entry) {
  return person.student.id + (evidence?.item.id ?? '')
}

export function date(value: string, long = false) {
  const options: Intl.DateTimeFormatOptions = { timeZone: 'UTC', month: 'short', day: 'numeric' }
  if (long) Object.assign(options, { weekday: 'short', year: 'numeric' })
  return new Date(value.slice(0, 10) + 'T00:00Z').toLocaleDateString('en-US', options)
}
export function stamp(value: string) {
  return date(value) + ' at ' + value.slice(11, 16)
}
export function briefFor(groupId: string, highOnly: boolean) {
  const group = course.groups.find(g => g.id === groupId)!
  const cases = followUp.filter(c => c.group.id === groupId && (!highOnly || c.priority === 'High'))
  const lines = cases.map(c => {
    const topic = c.missing.includes(c.midterm) || c.lowMidterm != null
      ? 'the midterm' : shortTitle(c.missing[0].item.title)
    return `• ${c.student.name} · ${topic}`
  })
  const who = cases.length === 1 ? 'this DA101 student' : 'these DA101 students'
  const greeting = `Hi ${firstName(group.ta)}, could you check in privately with ${who} this week?`
  const closing = 'Please offer help with the next steps and let me know who would like office hours.\n\nMila'
  return { cases, group, text: [greeting, lines.join('\n'), closing].join('\n\n') }
}

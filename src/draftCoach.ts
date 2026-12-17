import type { Case } from './triage.ts'
import { firstName, shortTitle } from './followUp.ts'

// Small local nearest-neighbor text classifier. Examples describe wording,
// never students. Features are word unigrams and bigrams weighted with IDF.
const examples = {
  blame: [
    'You failed to submit your work', 'Why did you miss the deadline', 'You keep ignoring my messages',
    'You are not trying', 'You are lazy', 'This is unacceptable', 'You missed another assignment',
    'You missed the deadline again', 'You have not done enough',
    'You should have done better', 'You have not been paying attention', 'You have no excuse',
    'You did not bother', 'You never do the work', 'You are falling behind', 'You did not submit',
    'Stop making excuses', 'You need to work harder', 'You must explain yourself',
    'You clearly do not care', 'I am disappointed in your effort', 'You are failing',
  ],
  invitation: [
    'Could we meet this week', 'Can we compare records', 'Would it help to review the topic',
    'Would you like to go over the midterm', 'What does your record show',
    'Please let me know what would help', 'Please offer help with the next steps',
    'Could you check in privately', 'Would you like to come to office hours',
    'What time works for you', 'Does that match your record', 'Could you check your record',
    'Is there anything I can help with', 'Let us make a plan together',
  ],
  observation: [
    'I cannot see a submission on my side', 'I wanted to check in about DA101',
    'The platform marks this item missing', 'I am writing about the assignment',
    'I do not see a midterm submission', 'The record may be incomplete',
    'I noticed a gap in the record', 'I have a question about your work',
    'Thanks for your time', 'The next assignment is due on Sunday',
  ],
}

type Label = keyof typeof examples
const terms = (text: string) => {
  const words = text.toLowerCase().replace(/[’']/g,"'").replace(/n't\b/g, ' not')
    .replace(/you're\b/g,'you are').match(/[a-z]+/g) ?? []
  return new Set([...words, ...words.slice(1).map((w,i) => words[i] + ' ' + w)])
}
const corpus = Object.entries(examples).flatMap(([label, lines]) =>
  lines.map(line => ({ label:label as Label, features:terms(line) })))
const frequency = new Map<string, number>()
for (const row of corpus) for (const t of row.features) frequency.set(t, (frequency.get(t) || 0) + 1)
function embed(input: Set<string>) {
  const vec = new Map<string, number>()
  for (const t of input) {
    const n = frequency.get(t)
    if (n) vec.set(t, 1 + Math.log((1 + corpus.length) / (1 + n)))
  }
  const norm = Math.hypot(...vec.values())
  for (const [t,v] of vec) vec.set(t, v / norm)
  return vec
}
const neighbors = corpus.map(row => ({ label:row.label, vector:embed(row.features) }))
function classify(line: string) {
  const query = embed(terms(line))
  let best = 0
  let label: Label | undefined
  for (const example of neighbors) {
    let similarity = 0
    let sharedPhrase = false
    for (const [term, weight] of query) {
      const component = example.vector.get(term)
      if (!component) continue
      similarity += weight * component
      if (term.includes(' ')) sharedPhrase = true
    }
    if (sharedPhrase && similarity > best) {
      best = similarity
      label = example.label
    }
  }
  return { label, similarity: best }
}

export const styles = ['Concise', 'Supportive', 'Next step'] as const
export type Style = typeof styles[number]
export function assess(text: string): { tip: string, style: Style, caution: boolean } {
  if (!text.trim()) return { tip:'Start with one specific offer of help.', style:'Next step', caution:false }
  if (/\d+(?:\.\d+)?\s*(?:%|percent\b|\/\s*(?:10|100)\b)|\bS\d{3}\b|[\w.+-]+@[\w.-]+|\b(?:medical|diagnosis|family reasons)\b/i.test(text)) {
    return {tip:'This may include a score, ID or private detail. Leave it out of the note.', style:'Concise', caution:true}
  }
  const lines = text.split(/[.?!;\n]+/).filter(Boolean).map(classify)
  if (lines.some(x => x.label === 'blame' && x.similarity >= 0.48)) {
    return { tip:'This wording may sound accusatory. Ask what the record shows and offer help.', style:'Supportive', caution:true }
  }
  if (text.split(/\s+/).length > 65) return { tip:'Make the request easier to spot by keeping it to one action.', style:'Concise', caution:false }
  if (lines.some(x => x.label === 'invitation' && x.similarity >= 0.36)) {
    return {tip:'This sounds like an invitation. Keep the request direct and easy to answer.', style:'Concise', caution:false}
  }
  return {tip:'Consider ending with a specific question or an invitation to meet.', style:'Next step', caution:false}
}

export function alternative(c: Case, ta: boolean, style: Style) {
  const name = firstName(c.student.name)
  const examGap = c.missing.includes(c.midterm)
  const topic = examGap || c.lowMidterm != null ? 'the midterm' : shortTitle(c.missing[0].item.title)
  const next = c.work.filter(e => e.state === 'not yet due' && e.item.counts_toward_grade)
    .sort((a,b) => a.due.localeCompare(b.due))[0]
  const before = next ? 'before ' + new Date(next.due + 'Z').toLocaleDateString('en-US', {
    timeZone:'UTC', month:'short', day:'numeric',
  }) : 'this week'
  const student = c.student.name
  const questions = {
    'Concise': examGap || c.lowMidterm == null
      ? `could we check the record for ${topic} together this week?`
      : `would you like to review ${topic} together this week?`,
    'Supportive': examGap || c.lowMidterm == null
      ? `I may be missing something on my side for ${topic}. What do you see in DA101? I’m happy to look at it with you.`
      : `I’m here if you’d like to go over ${topic} together. Is there a topic you’d like to start with?`,
    'Next step': `could we meet in office hours ${before} to ${examGap ? 'check the record for' : 'go over'} ${topic}? Let me know what time works for you.`,
  }
  const taRequest = {
    'Concise': `could you check in privately with ${student} about ${topic} this week?`,
    'Supportive': `could you ask ${student} privately what would help with ${topic}? Please let them know I’m available for office hours.`,
    'Next step': `could you speak privately with ${student} about ${topic} ${before}? Please offer a short review and let me know if I can help.`,
  }
  return `Hi ${ta ? firstName(c.group.ta) : name}, ${ta ? taRequest[style] : questions[style]}\n\nMila`
}

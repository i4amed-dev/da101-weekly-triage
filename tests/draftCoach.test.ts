import test from 'node:test'
import assert from 'node:assert/strict'
import data from '../data/course.json' with { type: 'json' }
import { triage } from '../src/triage.ts'
import { assess, alternative, styles } from '../src/draftCoach.ts'
import { firstName, suggestion } from '../src/followUp.ts'

const { followUp } = triage(data)

test('wording feedback distinguishes a reproach from an invitation and abstains on unfamiliar wording', () => {
  assert.equal(assess('Hey, you never do your assignments.').style, 'Supportive')
  assert.equal(assess('You seem to have failed to submit your quiz.').caution, true)
  assert.match(assess('Would it help to review Quiz 6 in office hours?').tip, /invitation/)
  assert.equal(assess('See attached.').caution, false)
  assert.equal(assess('    ').style, 'Next step')
})

test('sensitive patterns take precedence over tone', () => {
  for (const detail of ['S010', '45%', '45 percent', '4/10', '45 / 100', 'a@example.org', 'diagnosis']) {
    const check = assess('Could we meet this week to discuss ' + detail + '?')
    assert.equal(check.caution, true)
    assert.match(check.tip, /private detail/)
  }
})

test('all follow-up variants use the current topic and correct recipient, leaving out IDs and grades', () => {
  for (const person of followUp) for (const ta of [false, true]) {
    const drafts = styles.map(style => alternative(person, ta, style))
    assert.equal(new Set(drafts).size, styles.length)
    for (const draft of [suggestion(person, ta).draft, ...drafts]) {
      const to = ta ? person.group.ta : person.student.name
      assert.ok(draft.startsWith('Hi ' + firstName(to) + ','))
      if (ta) assert.ok(draft.includes(person.student.name))
      assert.doesNotMatch(draft, /%|S\d{3}|\d+\s*\/\s*\d+|undefined|null/)
      assert.equal(assess(draft).caution, false, draft)
      if (person.lowMidterm != null || person.missing.includes(person.midterm)) assert.match(draft, /midterm/)
      else assert.ok(draft.includes(person.missing[0].item.title.split(' - ')[0]))
    }
  }
})

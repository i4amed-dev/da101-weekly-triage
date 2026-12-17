import test from 'node:test'
import assert from 'node:assert/strict'
import data from '../data/course.json' with { type: 'json' }
import { triage, windowStart, type Snapshot } from '../src/triage.ts'

const result = triage(data)
const person = (id: string, d = result) => d.roster.find(c => c.student.id === id)!
const work = (id: string, item: string, d = result) => person(id, d).work.find(e => e.item.id === item)!
const ids = (d = result) => d.followUp.map(c => c.student.id)
function changed(edit: (copy: Snapshot) => void) {
  const copy = structuredClone(data)
  edit(copy)
  return triage(copy)
}

test('31 of 32 active, withdrawal excluded before ranking, duplicate names remain separate', () => {
  assert.equal(data.students.length, 32)
  assert.equal(result.roster.length, 31)
  assert.equal(person('S023'), undefined)
  assert.equal(person('S001').student.name, person('S017').student.name)
  assert.equal(person('S001').group.ta, 'Petar Simić')
  assert.equal(person('S017').group.ta, 'Selin Aydın')
})

test('four High, three Review, stable with reversed input and no activity', () => {
  assert.deepEqual(ids(), ['S010', 'S015', 'S032', 'S013', 'S007', 'S012', 'S027'])
  assert.deepEqual(result.followUp.map(c => c.priority), [...Array(4).fill('High'), ...Array(3).fill('Review')])
  const other = changed(d => {
    d.students.reverse()
    d.items.reverse()
    d.submissions.reverse()
    d.activity = []
    for (const s of d.students) s.last_active_at = d.as_of
  })
  assert.deepEqual(ids(other), ids())
})

test('each reason traces back to the original item and attempt', () => {
  for (const c of result.followUp) {
    for (const e of [...c.missing, ...(c.lowMidterm == null ? [] : [c.midterm])]) {
      assert.ok(data.items.includes(e.item))
      assert.ok(data.submissions.includes(e.row!))
      assert.equal(e.row!.student_id, c.student.id)
      assert.equal(e.row!.item_id, e.item.id)
      assert.equal(e.row!.status, e.state)
      assert.equal(e.inWindow, true)
    }
  }
  assert.deepEqual(person('S010').missing.map(e => e.item.id), ['Q6', 'M1', 'A2', 'Q5'])
  assert.deepEqual(person('S015').missing.map(e => e.item.id), ['A2', 'Q5'])
  assert.equal(person('S015').lowMidterm, 45)
  assert.equal(person('S032').lowMidterm, 44)
  assert.equal(person('S013').lowMidterm, 48)
  assert.equal(person('S027').lowMidterm, undefined) // exactly 50
  assert.equal(person('S027').priority, 'Review')
})

test('one missing midterm is High, one low grade alone is Review, absent rows are unknown', () => {
  const d = changed(copy => {
    copy.submissions = copy.submissions.filter(r => !['S010', 'S015'].includes(r.student_id) || r.item_id === 'M1')
  })
  assert.equal(person('S010', d).priority, 'High')
  assert.equal(person('S015', d).priority, 'Review')
  assert.equal(work('S015', 'A2', d).state, 'no record')
  assert.equal(person('S010', d).missing.length, 1)
})

test('deadline interval includes start, excludes snapshot and ignores practice even when marked missing', () => {
  assert.equal(windowStart(data.as_of), '2026-10-14T10:00')
  const d = changed(copy => {
    copy.items.find(i => i.id === 'Q5')!.due_at = '2026-10-14T10:00'
    copy.items.find(i => i.id === 'Q6')!.due_at = copy.as_of
    copy.items.find(i => i.id === 'P1')!.due_at = '2026-10-22T10:00'
    copy.submissions.push({ ...work('S007', 'Q6').row!, item_id: 'P1' })
  })
  assert.equal(work('S010', 'Q5', d).inWindow, true)
  assert.equal(work('S010', 'Q6', d).state, 'not yet due')
  assert.equal(work('S007', 'P1', d).state, 'missing')
  assert.equal(person('S007', d).priority, null)
})

test('six A2s await grading and five A3s arrived early. Daniel has two independent needs', () => {
  assert.equal(result.grading.length, 11)
  assert.equal(result.grading.filter(g => g.evidence.item.id === 'A2').length, 6)
  assert.equal(work('S005', 'A2').state, 'pending')
  assert.equal(person('S005').priority, null)
  assert.equal(work('S013', 'A2').state, 'pending')
  assert.deepEqual(person('S013').missing.map(e => e.item.id), ['Q6'])
  assert.equal(work('S004', 'A3').state, 'pending')
  assert.equal(work('S010', 'A3').state, 'not yet due')
  assert.ok(result.roster.every(c => !c.recent.some(e => e.item.id === 'A3')))
})

test('extension runs through its course-local date and can keep a missing mark out', () => {
  const e = work('S025', 'A2')
  assert.equal(e.extended, true)
  assert.equal(e.due, '2026-10-22T23:59')
  assert.equal(e.timing, 'on time')
  assert.equal(e.row!.score, 52)
  const d = changed(copy => {
    copy.submissions.find(r => r.student_id === 'S032' && r.item_id === 'A2')!.extension_until = '2026-10-28'
  })
  assert.equal(work('S032', 'A2', d).state, 'extension')
  assert.equal(person('S032', d).priority, 'Review')
})

test('pre-enrollment work and excused midterm never count. Make-up date is preserved', () => {
  for (const id of ['Q1', 'Q2', 'A1']) assert.equal(work('S028', id).state, 'before enrollment')
  assert.equal(person('S028').priority, null)
  assert.equal(person('S008').midterm.state, 'excused')
  assert.equal(person('S008').midterm.makeUp, '2026-11-04')
  assert.equal(person('S008').priority, null)
})

test('keep best graded quiz attempt even if earlier, handle ties and stale missing attempts', () => {
  assert.equal(work('S017', 'Q5').row!.score, 5)
  assert.equal(work('S017', 'Q5').row!.attempt, 1)
  assert.equal(work('S017', 'Q6').row!.attempt, 1)
  assert.equal(work('S005', 'Q6').row!.score, 7)
  const d = changed(copy => {
    copy.submissions.push({ ...work('S007', 'Q6').row!, attempt: 2 })
    copy.submissions.push({ ...work('S007', 'Q6').row!, student_id: 'S001', attempt: 2 })
  })
  assert.equal(person('S007', d).missing.length, 1)
  assert.equal(work('S001', 'Q6', d).state, 'graded')
})

test('preserve documented bonus and the already penalized score without another deduction', () => {
  const bonus = work('S006', 'A1').row!
  assert.equal(bonus.score, 104)
  assert.equal(bonus.max_points, 100)
  assert.match(bonus.note, /bonus \+4/)
  const late = work('S014', 'A2')
  assert.equal(late.timing, 'late')
  assert.equal(late.row!.penalty_pct, 20)
  assert.equal(late.row!.score, 47)
})

test('no future grades leak into a snapshot and source stays untouched', () => {
  const before = JSON.stringify(data)
  const d = changed(copy => {
    copy.submissions.find(r => r.student_id === 'S032' && r.item_id === 'M1')!.graded_at = '2026-10-29T11:20'
  })
  assert.equal(person('S032', d).midterm.state, 'pending')
  assert.equal(person('S032', d).lowMidterm, undefined)
  triage(data)
  assert.equal(JSON.stringify(data), before)
})

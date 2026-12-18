import { useEffect, useRef, useState } from 'react'
import { asOf, briefFor, course, followUp, grading, keyOf, modes, roster, type Mode } from './workspace.ts'
import { suggestion } from './followUp.ts'

export const demoKey = `kestrel:${course.id}:${asOf}:weekly-triage:v1`
export const filters = ['All priorities', 'High', 'Review', 'Unreviewed'] as const
type Location = { mode: Mode, group: string, selection: string, filter: string, recipient: string }
export const home: Location = {mode:'Follow-up', group:'', selection:'', filter:filters[0], recipient:'student'}
type Demo = { listWidth:number | null, reviewed: string[], edits: Record<string, string>, location: Location }
type State = 'local' | 'temporary' | 'invalid' | 'reset-failed'
const blank = (): Demo => ({ listWidth:null, reviewed: [], edits: {}, location: home })

// Only store edits to known templates. Never write source records or computed grades.
const originals = new Map<string, string>()
for (const c of followUp) {
  originals.set(c.student.id + '-student', suggestion(c, false).draft)
  originals.set(c.student.id + '-ta', suggestion(c, true).draft)
}
for (const g of course.groups) {
  for (const scope of ['all', 'high']) {
    originals.set(`brief-${g.id}-${scope}`, briefFor(g.id, scope === 'high').text)
  }
}
const canReview = new Set(followUp.map(c => c.student.id))
const selections = new Set([...roster.map(c => c.student.id), ...grading.map(keyOf)])

function decode(raw: string | null): Demo {
  if (raw === null) return blank()
  const value = JSON.parse(raw)
  if (!Array.isArray(value?.reviewed) || !value.edits || typeof value.edits !== 'object' || Array.isArray(value.edits)) {
    throw new Error('Unexpected demo data')
  }
  const l = value.location ?? {}
  const location = {
    mode: modes.includes(l.mode) ? l.mode : home.mode,
    group: course.groups.some(g => g.id === l.group) ? l.group : '',
    selection: selections.has(l.selection) ? l.selection : '',
    filter: l.mode === 'Follow-up' && filters.includes(l.filter) ? l.filter : filters[0],
    recipient: l.recipient === 'ta' ? 'ta' : 'student',
  }
  const edits: Record<string,string> = {}
  for (const [id, text] of Object.entries(value.edits)) {
    if (originals.has(id) && typeof text === 'string' && text !== originals.get(id)) edits[id] = text
  }
  const listWidth = Number.isSafeInteger(value.listWidth) && value.listWidth > 0 ? value.listWidth : null
  return { listWidth, location, edits, reviewed: [...canReview].filter(id => value.reviewed.includes(id)) }
}

function read(): {data:Demo, status:State} {
  let raw
  try { raw = localStorage.getItem(demoKey) }
  catch { return {data:blank(), status:'temporary'} }
  try { return {data:decode(raw), status:'local'} }
  catch { return {data:blank(), status:'invalid'} }
}

export function useDemo() {
  const [session, setSession] = useState(read)
  const [generation, restart] = useState(0)
  const latest = useRef(session)
  const apply = (data: Demo, status: State) => {
    latest.current = {data, status}
    setSession(latest.current)
  }
  // Save before the next event, including a refresh immediately after typing.
  function update(changes: Partial<Demo>, place: Partial<Location> = {}) {
    const prev = latest.current
    const data = { ...prev.data, ...changes, location:{...prev.data.location, ...place} }
    if (prev.status === 'invalid') return apply(data, 'invalid')
    try {
      localStorage.setItem(demoKey, JSON.stringify(data))
      apply(data, 'local')
    } catch {
      apply(data, 'temporary')
    }
  }
  function save(id: string, text: string) {
    if (!originals.has(id)) return
    const edits = { ...latest.current.data.edits }
    if (text === originals.get(id)) delete edits[id]
    else edits[id] = text
    if (id.startsWith('brief-')) return update({edits})
    // A search may have selected a new record without a click on its row.
    const [selection, recipient] = id.split('-')
    update({edits}, {selection, recipient})
  }
  function reset() {
    try {
      localStorage.removeItem(demoKey)
      apply(blank(), 'local')
    } catch {
      apply(blank(), 'reset-failed')
    }
    restart(n => n+1)
  }
  useEffect(() => {
    function receive(e: StorageEvent) {
      if (e.key !== demoKey && e.key !== null) return
      if (e.newValue === null) {
        apply(blank(), 'local')
        restart(n => n+1)
        return
      }
      try {
        const data = decode(e.newValue)
        // Refresh saved work across tabs without stealing the current selection.
        apply({...data, location:latest.current.data.location, listWidth:latest.current.data.listWidth}, 'local')
      } catch { apply(latest.current.data, 'invalid') }
    }
    window.addEventListener('storage', receive)
    return () => window.removeEventListener('storage', receive)
  }, [])
  return { ...session.data, status: session.status, generation, update, save, reset }
}

export type DemoStore = ReturnType<typeof useDemo>

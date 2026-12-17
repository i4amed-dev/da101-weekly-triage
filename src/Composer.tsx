import { useLayoutEffect, useRef, useState } from 'react'
import { Check, Copy, LockKeyhole, RotateCcw, Undo2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { Assistant } from './Assistant.tsx'
import type { Case } from './triage.ts'
import type { Edits } from './workspace.ts'

export function Composer({ original, label = 'Follow-up draft', id, edits, save, coach, brief = false }:
  Edits & { original: string, label?: string, id: string, brief?: boolean, coach?: {person: Case, ta: boolean} }) {
  const field = useRef<HTMLTextAreaElement>(null)
  const [status, setStatus] = useState<'idle' | 'copying' | 'copied' | 'failed'>('idle')
  const [undo, setUndo] = useState<{ text:string, label:'Undo reset' | 'Undo rewrite' }>()
  const version = useRef(0)
  const value = edits[id] ?? original
  const localValue = useRef(value)
  useLayoutEffect(() => {
    // An edit in another tab invalidates both the clipboard receipt and local Undo.
    if (localValue.current === value) return
    localValue.current = value
    version.current++
    setUndo(undefined)
    setStatus('idle')
  }, [value])
  const edit = (next: string) => {
    localValue.current = next
    version.current++
    setUndo(undefined)
    setStatus('idle')
    save(id, next)
  }
  async function copy() {
    const request = ++version.current
    setStatus('copying')
    try {
      await navigator.clipboard.writeText(value)
      if (request === version.current) setStatus('copied')
    } catch {
      if (request !== version.current) return
      setStatus('failed')
      field.current?.focus()
      field.current?.select()
    }
  }
  return <div className="composer" data-copy={status}>
    <Textarea ref={field} aria-label={label} spellCheck="false" value={value}
      onChange={e => edit(e.target.value)} />
    <div className="draft-tools">
      <span role="status">
        {status === 'failed' ? 'Copy failed. Select the text and use ⌘C or Ctrl+C.'
          : status === 'copied' ? <><Check/> Copied to clipboard. Nothing sent.</>
          : <><LockKeyhole/> {value === original ? 'Editable draft' : 'Edited draft'} · Nothing sent</>}
      </span>
      {undo !== undefined ? <Button variant="ghost" size="sm" onClick={() => {
        edit(undo.text)
        field.current?.focus()
      }}><Undo2/>{undo.label}</Button> : value !== original && <Tooltip>
        <TooltipTrigger asChild><Button aria-label="Reset draft" variant="ghost" size="icon-sm"
          onClick={() => { edit(original); setUndo({text:value, label:'Undo reset'}); field.current?.focus() }}><RotateCcw/></Button></TooltipTrigger>
        <TooltipContent>Reset draft</TooltipContent>
      </Tooltip>}
      {coach && <Assistant {...coach} value={value} apply={text => { edit(text); setUndo({text:value, label:'Undo rewrite'}) }}/>}
      <Button className="copy" onClick={copy} disabled={!value.trim() || status === 'copying'}>
        <span className="symbol"><Copy/><Check/></span>
        {status === 'copied' ? 'Copied' : status === 'copying' ? 'Copying…' : brief ? 'Copy brief' : 'Copy draft'}
      </Button>
    </div>
  </div>
}

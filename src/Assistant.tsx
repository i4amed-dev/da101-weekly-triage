import { useLayoutEffect, useRef, useState } from 'react'
import { Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { assess, alternative, styles, type Style } from './draftCoach.ts'
import type { Case } from './triage.ts'

export function Assistant({person, ta, value, apply, cancel}: {
  person:Case, ta:boolean, value:string, apply:(text:string) => void, cancel:() => void
}) {
  const [style, setStyle] = useState<Style>(() => assess(value).style)
  const controls = useRef<HTMLDivElement>(null)
  const draft = alternative(person, ta, style)
  useLayoutEffect(() => {
    controls.current?.querySelector<HTMLButtonElement>('[aria-pressed=true]')?.focus()
  }, [])
  return <>
    <div className="preview">
      <div className="variants" role="group" aria-label="Rewrite style" ref={controls}>
        {styles.map(s => <Button key={s} variant="ghost" aria-pressed={style === s}
          onClick={() => setStyle(s)}>{s}</Button>)}
      </div>
      <p aria-live="polite">{draft}</p>
    </div>
    <div className="draft-tools">
      <span role="status">Local template · Replaces the full draft</span>
      <Button variant="ghost" onClick={cancel}>Cancel</Button>
      <Button disabled={value === draft} onClick={() => apply(draft)}>
        <Check/>{value === draft ? 'Already applied' : 'Use this draft'}
      </Button>
    </div>
  </>
}

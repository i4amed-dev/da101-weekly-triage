import { useState } from 'react'
import { Check, Sparkles, AlertCircle } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription, DialogClose } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { assess, alternative, styles, type Style } from './draftCoach.ts'
import type { Case } from './triage.ts'
import { reason } from './followUp.ts'

export function Assistant({person, ta, value, apply}: {
  person:Case, ta:boolean, value:string, apply:(text:string) => void
}) {
  const [open, setOpen] = useState(false)
  const [style, setStyle] = useState<Style>('Concise')
  const result = open ? assess(value) : null
  const draft = open ? alternative(person, ta, style) : ''
  return <Dialog open={open} onOpenChange={show => {
    if (show) setStyle(assess(value).style)
    setOpen(show)
  }}>
    <DialogTrigger asChild>
      <Button className="assist" variant="ghost"><Sparkles/>AI assist</Button>
    </DialogTrigger>
    <DialogContent className="assistant-dialog sm:max-w-[540px]">
      <DialogHeader>
        <DialogTitle>Draft assistant</DialogTitle>
        <DialogDescription>{person.student.name} · {reason(person)}</DialogDescription>
      </DialogHeader>
      <div className="insight" data-caution={result?.caution}>
        {result?.caution ? <AlertCircle/> : <Sparkles/>}
        <span>{result?.tip}</span>
      </div>
      <div className="variants" role="group" aria-label="Rewrite style">
        {styles.map(s => <Button key={s} variant="ghost" aria-pressed={style === s}
          onClick={() => setStyle(s)}>{s}</Button>)}
      </div>
      <section className="rewrite">
        <h3>To {ta ? person.group.ta : person.student.name}</h3>
        <p aria-live="polite">{draft}</p>
      </section>
      <p className="assistant-note">A small local model checks English tone. Pattern checks flag some sensitive details. The preview uses course-based templates and replaces your full draft. Review it before copying.</p>
      <div className="flex justify-end gap-2">
        <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
        <Button disabled={!draft || value === draft} onClick={() => { apply(draft); setOpen(false) }}>
          <Check/>{draft === value ? 'Already applied' : 'Use this draft'}
        </Button>
      </div>
    </DialogContent>
  </Dialog>
}

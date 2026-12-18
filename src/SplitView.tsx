import { useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'

const minimum = 272
const clamp = (n:number, low:number, high:number) => Math.max(low, Math.min(Math.round(n), high))
type Drag = { pointer:number, origin:number, start:number, width:number }

export function SplitView({ preferred, saveWidth, children }: {
  preferred:number | null, saveWidth:(width:number | null) => void, children:[ReactNode,ReactNode]
}) {
  const desk = useRef<HTMLElement>(null)
  const handle = useRef<HTMLDivElement>(null)
  const drag = useRef<Drag | null>(null)
  const [live, setLive] = useState<number | null>(null)
  const [space, setSpace] = useState(() => Math.max(620, document.documentElement.clientWidth))
  // In a narrow desktop window keep at least 338 px for the compact record.
  const compactLimit = Math.min(310, space - 338)
  const maximum = Math.min(540, Math.floor(space * .48), Math.max(compactLimit, space - 474))
  const standard = clamp(Math.max(space * .31, Math.min(302,space * .335)), 278, 438)
  const width = clamp(live ?? preferred ?? standard, minimum, maximum)

  // A narrower window can temporarily constrain the width. Keep the user's
  // preferred size for when they return to a larger display.
  useLayoutEffect(() => {
    const el = desk.current!
    const measure = () => setSpace(el.clientWidth)
    const observer = new ResizeObserver(measure)
    measure()
    observer.observe(el)
    window.addEventListener('blur', cancelDrag)
    return () => {
      observer.disconnect()
      window.removeEventListener('blur', cancelDrag)
    }
  }, [])

  function cancelDrag() {
    const session = drag.current
    if (!session) return
    drag.current = null
    setLive(null)
    if (handle.current?.hasPointerCapture(session.pointer)) handle.current.releasePointerCapture(session.pointer)
  }

  function move(event:PointerEvent<HTMLDivElement>) {
    const session = drag.current
    if (!session || event.pointerId !== session.pointer) return
    session.width = clamp(session.start + event.clientX - session.origin, minimum, maximum)
    setLive(session.width)
  }

  return <main className="workspace" ref={desk} data-resizing={live !== null}
    style={{gridTemplateColumns:`${width}px 0 minmax(0,1fr)`}}>
    {children[0]}
    <div className="divider" ref={handle} role="separator" aria-label="Student list width" tabIndex={0}
      aria-controls="student-queue" aria-orientation="vertical" aria-valuenow={width}
      aria-valuemin={minimum} aria-valuemax={maximum} aria-valuetext={width + ' pixels'}
      aria-describedby="resize-help"
      onPointerDown={event => {
        if (!event.isPrimary || event.button !== 0 || drag.current) return
        event.preventDefault()
        event.currentTarget.focus({preventScroll:true})
        event.currentTarget.setPointerCapture(event.pointerId)
        drag.current = {pointer:event.pointerId, origin:event.clientX, start:width, width}
      }}
      onPointerMove={move}
      onPointerUp={event => {
        const session = drag.current
        if (session?.pointer !== event.pointerId) return
        move(event)
        if (session.start !== session.width) saveWidth(session.width)
        cancelDrag()
      }}
      onLostPointerCapture={cancelDrag} onPointerCancel={cancelDrag}
      onDoubleClick={() => saveWidth(null)}
      onKeyDown={event => {
        if (event.key === 'Escape') { cancelDrag(); return }
        if (drag.current || event.altKey || event.ctrlKey || event.metaKey) return
        const step = event.shiftKey ? 48 : 12
        const targets:Record<string, number | null> = {
          ArrowLeft:width - step, ArrowRight:width + step, Home:minimum, End:maximum, Enter:null,
        }
        if (!Object.hasOwn(targets,event.key)) return
        event.preventDefault()
        const next = targets[event.key]
        saveWidth(next === null ? null : clamp(next, minimum, maximum))
      }}>
      <span className="grip" aria-hidden><i/></span>
      <span id="resize-help" className="sr-only">Drag or use left and right arrows. Double-click or press Enter to reset. Escape cancels a drag.</span>
      <span className="size-hint" aria-hidden>
        {live !== null ? width + ' px' : <><span>Drag to resize · Double-click to reset</span><span>← → Resize · Enter to reset</span></>}
      </span>
    </div>
    {children[1]}
  </main>
}

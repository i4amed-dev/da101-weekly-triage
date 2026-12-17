import { useState } from 'react'
import { ArrowUpRight, CalendarDays, ChevronLeft, ChevronRight, School } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { asOf, course, date, items, week } from './workspace.ts'

// Use the course calendar, even if the browser is in another time zone.
const weekdays = ['Mondays','Tuesdays','Wednesdays','Thursdays','Fridays','Saturdays','Sundays']
const startDay = Date.parse(course.term_start + 'T00:00Z')
const dayAt = (n:number, offset:number) =>
  new Date(startDay + (7 * (n - 1) + offset) * 86_400_000).toISOString().slice(0,10)

export function Timetable({ openGroup }: { openGroup: (id:string) => void }) {
  const [n, go] = useState(week)
  const from = dayAt(n,0), end = dayAt(n,6)
  const labs = course.groups.map(g => {
    const [weekday, time] = g.lab.split(' ')
    const day = dayAt(n, weekdays.indexOf(weekday))
    return { ...g, at: day + 'T' + time }
  }).sort((a,b) => a.at.localeCompare(b.at))
  const due = items.filter(i => i.due_at.slice(0,10) >= from && i.due_at.slice(0,10) <= end)
    .sort((a,b) => a.due_at.localeCompare(b.due_at))
  return <div className="calendar">
    <div className="cal-switch">
      <Button size="icon-sm" variant="outline" aria-label="Previous week" disabled={n===1}
        onClick={() => go(n-1)}><ChevronLeft/></Button>
      <h3 aria-live="polite">Week {n} <span>{date(from)} – {date(end)}</span></h3>
      <Button size="icon-sm" variant="outline" aria-label="Next week" disabled={n===course.weeks_in_term}
        onClick={() => go(n+1)}><ChevronRight/></Button>
    </div>
    <div className="cal-days">
      {weekdays.map((weekday,i) => {
        const day = dayAt(n,i)
        return <div key={day} aria-current={day === asOf.slice(0,10) ? 'date' : undefined}>
          {weekday.slice(0,3)}<b>{Number(day.slice(-2))}</b>
          <div className="marks" aria-hidden>
            {labs.filter(g => g.at.startsWith(day)).map(g => <i key={g.id} className={g.id}/>)}
            {due.filter(item => item.due_at.startsWith(day)).map(item => <i key={item.id}/>)}
          </div>
        </div>
      })}
    </div>
    <h3>Lab sessions</h3>
    {labs.map(g => <button className="lab-link" key={g.id} onClick={() => openGroup(g.id)}
      aria-label={`Open ${g.name} follow-ups, ${g.ta}, ${date(g.at)} at ${g.at.slice(11)}`}>
      <School className={g.id}/>
      <span><strong>{g.name}</strong> · {g.ta}</span>
      <time dateTime={g.at}>{date(g.at)} at {g.at.slice(11)}</time><ArrowUpRight/>
    </button>)}
    <h3>Course deadlines</h3>
    {due.length ? due.map(item => <div key={item.id} className="deadline">
      <CalendarDays/><span>{item.title.replace(' - ', ' · ')}</span>
      <time dateTime={item.due_at}>{date(item.due_at)} at {item.due_at.slice(11)}</time>
    </div>) : <p>No coursework due this week.</p>}
    <div className="cal-foot">
      <p>Individual extensions appear in student records.</p>
      {n !== week && <Button size="sm" variant="link" onClick={() => go(week)}>Back to week {week}</Button>}
    </div>
  </div>
}

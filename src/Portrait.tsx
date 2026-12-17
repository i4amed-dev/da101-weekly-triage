import { Avatar } from '@/components/ui/avatar'

// Original, illustrative characters for a fictional course. These art choices
// are independent of name, attendance, grades and priority.
const colors = [
  ['#ffe8b5','#e9674f'], ['#c9eae3','#15867c'], ['#d5e7ff','#3c66ad'],
  ['#e2ddff','#7460da'], ['#f9d9df','#bb466d'], ['#ffddc6','#3e507f'],
]
const skin = ['#ffdfc3','#f7c29f','#d99169','#94583f','#b86e4e']
const hair = ['#312638','#663934','#432c26','#a94c2a','#e79f47','#211f31']
const cast: Record<string,number[]> = {
  // Backdrop, skin, hair, cut, glasses
  T01:[3,1,1,2,1], S010:[3,2,0,0], S015:[2,0,1,1,1], S032:[5,0,3,2],
  S013:[1,3,5,3], S007:[0,1,4,4], S012:[4,1,2,5,1], S027:[2,0,1,0],
  S001:[5,1,1,5], S002:[1,1,2,4], S003:[4,2,0,3,1], S004:[3,1,1,2],
  S005:[0,2,2,1], S006:[2,4,0,5], S008:[1,0,3,0,1], S009:[3,0,5,4,1],
  S011:[5,2,1,4], S014:[3,0,4,5], S016:[1,0,4,2,1], S017:[4,1,0,2],
  S018:[5,0,2,3], S019:[2,1,5,0], S020:[3,3,0,1,1], S021:[4,2,0,2],
  S022:[1,4,2,1], S024:[5,0,5,5,1], S025:[0,0,4,0], S026:[4,1,1,4,1],
  S028:[0,3,5,2], S029:[2,1,3,1], S030:[1,1,0,5], S031:[2,2,5,3],
}

const fringe = [
  'M16 40Q10 9 36 9T56 40Q51 37 50 29Q43 26 41 19Q35 29 21 31L18 40Z',
  'M16 38Q12 31 15 23Q11 16 17 16Q23 5 40 9Q52 4 55 12Q62 15 55 23Q58 29 54 38L50 31L49 22Q34 28 22 25L20 36Z',
  'M16 38Q10 14 33 12Q59 10 55 38L50 31Q46 30 37 21Q34 27 22 30L19 37Z',
  'M16 39Q10 35 13 28Q8 22 14 18Q13 10 21 12Q22 5 30 9Q35 3 41 9Q49 5 52 13Q60 13 58 22Q64 26 57 33L54 40L50 36L49 25Q43 27 39 24Q36 28 30 25Q24 28 21 25L19 38Z',
  'M17 38Q11 33 16 21Q22 6 37 9Q50 10 56 5Q60 13 53 19Q60 24 55 38L51 32Q51 28 47 22Q41 26 23 24L20 36Z',
  'M13 40Q9 10 35 9Q62 7 59 42L51 38L50 29H43L40 21L39 29H21L19 39Z',
]
export function Portrait({ id }: { id:string }) {
  const [palette, tone, dye, cut, frames] = cast[id] ?? [0,1,2,1]
  const [bg,shirt] = colors[palette]
  const face = skin[tone]
  const locks = hair[dye]
  return <Avatar className="portrait" aria-hidden="true">
    <svg viewBox="0 0 72 72" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <circle cx="36" cy="36" r="36" fill={bg}/>
      <g fill={locks}>
        {cut === 0 && <path d="M14 28C13 1 58 2 58 29Q58 46 64 54Q58 68 37 62Q14 69 8 54Q14 47 14 28Z"/>}
        {cut === 2 && <ellipse cx="40" cy="12" rx="13" ry="10"/>}
        {cut === 5 && <rect x="13" y="21" width="46" height="36" rx="11"/>}
      </g>
      <path fill={shirt} d="M9 78Q10 56 36 56Q62 56 63 78Z"/>
      <path fill="#fff" opacity=".96" d="M24 58l12 2 12-2-4 8-8-4-8 4Z"/>
      <path fill={face} d="M30 46v12q6 8 12 0V46z"/>
      <path fill="#6f2c22" opacity=".3" d="M30 49v7q7 4 12-2v-5Z"/>
      <g fill={face}>
        <ellipse cx="18" cy="38" rx="4.6" ry="5.6"/>
        <ellipse cx="54" cy="38" rx="4.6" ry="5.6"/>
        <path d="M18 33c0-13 9-18 18-18s18 5 18 18v5c0 10-9 17-18 17s-18-7-18-17Z"/>
      </g>
      <path fill={locks} d={fringe[cut]}/>
      <path d="M24 32q3-2 6-.6m12 0q3-1.4 6 .6" stroke={locks} fill="none" strokeWidth="1.6" strokeLinecap="round"/>
      <g fill="#251e2d"><ellipse cx="28" cy="37" rx="1.75" ry="2.25"/><ellipse cx="44" cy="37" rx="1.75" ry="2.25"/></g>
      <g fill="#e46a64" opacity=".4"><ellipse cx="24" cy="42" rx="3.6" ry="2"/><ellipse cx="48" cy="42" rx="3.6" ry="2"/></g>
      <path d="M36 38l-1 4h2" fill="none" stroke="#803f2b" opacity=".46" strokeLinecap="round" strokeWidth="1.2"/>
      {frames && <g fill="none" stroke="#282745" strokeWidth="1.85">
        <circle cx="27" cy="37" r="7"/><circle cx="45" cy="37" r="7"/>
        <path d="M34 36q2-1 4 0M15 35l5 1m32 0 5-1"/>
      </g>}
      <path d="M31.5 45q4.5 5.5 9 0" stroke="#652d30" fill="none" strokeLinecap="round" strokeWidth="1.9"/>
      {(cut===0 || cut===2) && <g fill="#ffca54">
        <circle cx="16" cy="44" r="2"/><circle cx="56" cy="44" r="2"/>
      </g>}
    </svg>
  </Avatar>
}

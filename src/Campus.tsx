// Original course artwork. All logos and figures are decorative.
export function BookMark() {
  return <svg className="book-mark" viewBox="0 0 44 40" aria-hidden="true">
    <circle cx="22" cy="8" r="6.1" fill="#ffaf37"/>
    <path d="M1 13.5 18 20l4 15L1 28z" fill="#7567ee"/>
    <path d="M43 13.5 26 20l-4 15 21-7z" fill="#4437be"/>
    <path d="M5 6c8 .8 15 5.8 17 12v17c-2-6-8-10-17-11.6Z" fill="#5040d2"/>
    <path d="M39 6c-8 .8-15 5.8-17 12v17c2-6 8-10 17-11.6Z" fill="#8175f8"/>
    <path d="M12 14c5 2 8 5 10 9 2-4 5-7 10-9" stroke="#fff" fill="none" strokeWidth="2.5" strokeLinecap="round"/>
  </svg>
}

function Tree({x, y, scale=1, shade=0}: { x:number, y:number, scale?:number, shade?:number }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path d="M0 0C-6 0-12-5-11-12c0-5 3-7 4-12 1-6 2-11 7-11 5 0 7 7 8 12 1 5 4 8 4 12C12-5 8 0 0 0Z"
      fill={['#38a995','#fca85a','#807ae1','#19887f'][shade]}/>
    <path d="M0 6v-29m0 17 5-6M0-12l-5-6" stroke="#404582" opacity=".8" strokeWidth="1.25" fill="none" strokeLinecap="round"/>
  </g>
}

export function Campus() {
  return <svg className="campus" viewBox="0 0 224 94" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <circle cx="166" cy="34" r="24" fill="#ffca65"/>
    <path d="M7 41c1-4 6-6 10-5 1-9 15-10 17-2 6-2 11 2 12 7zM148 34c1-5 7-7 12-5 2-8 14-7 15-1 7-2 9 1 11 6z" fill="#fff" opacity=".88"/>
    <g stroke="#6663bc" strokeWidth="1.5" fill="none" strokeLinecap="round">
      <path d="M55 20q4-.5 6 3 1-4 5-5M71 11q3 0 5 3 1-4 4-4M190 16q4 0 5 3 2-4 5-4"/>
    </g>
    <path fill="#bebff9" d="M0 44q24 0 41 11t36 7h45q37 0 62-15t40-10v56H0Z"/>
    <path fill="#9c9de6" d="M0 60q38 0 53 10h122q26-18 50-14v40H0Z"/>
    {[9,29,41,179,191,215].map((x,i)=><Tree key={x} x={x} y={78} scale={i%2?.95:.73} shade={2}/>)}
    <g className="hall">
      <path fill="#f4b285" d="M39 53h146v34H39z"/>
      <path fill="#444490" d="M35 54 46 40h132l11 14z"/>
      <path fill="#6966bc" d="M43 49l6-9h126l8 9Z"/>
      <path fill="#fff2cd" d="M37 54h150v4H37zm0 13h150v3H37z"/>
      {[46,56,66,76,141,151,161,171].map(x=><g key={x}>
        <path fill="#584c8f" d={`M${x} 66v-4a3 3 0 016 0v4zm0 15V74a3 3 0 016 0v7z`}/>
      </g>)}
      <path d="M112 29V5" strokeWidth="1.6" stroke="#373673"/>
      <path fill="#ee765b" d="M112 5q4-3 9-1t9-1l-2 10q-5 2-10 0t-6 1z"/>
      <path d="M99 28h26v26H99z" fill="#ffa977"/>
      <path d="M96 29l16-14 16 14Z" fill="#3d418a"/>
      <path d="M112 15l16 14h-16z" fill="#6165b4"/>
      <path d="M97 29h30v3H97z" fill="#ffefc4"/>
      <circle cx="112" cy="39" r="6" fill="#fffbe9" stroke="#68518e" strokeWidth="1.4"/>
      <path d="M112 35v4l3 1" stroke="#4b4b85" strokeWidth="1.6" strokeLinecap="round" fill="none"/>
      <path fill="#f39372" d="M84 58h56v28H84z"/>
      <path fill="#4e438a" d="M104 85V69a8 8 0 0116 0v16z"/>
      <path fill="#fff2c7" stroke="#4b438a" strokeWidth="1.8" strokeLinejoin="round" d="M80 57l32-13 32 13z"/>
      <path fill="#eda578" d="M94 55l18-7 18 7z"/>
      {[86,95,124,133].map(x=><path key={x} fill="#fff1c6" d={`M${x} 59h5v24h-5z`}/>)}
      <path d="M82 57h60v4H82zm0 25h60v4H82zm-3 4h66v4H79z" fill="#fff5dd"/>
      <path d="M82 85h60m-63 4h66" stroke="#ca8781"/>
    </g>
    <path d="M0 85q40-8 93 4h38q35-10 93-5v12H0" fill="#94d8ae"/>
    <path d="M100 89h24l11 6H89z" fill="#fdf2cc"/>
    <Tree x={26} y={83} scale={1.39}/><Tree x={50} y={84} scale={.78} shade={1}/>
    <Tree x={205} y={82} scale={1.42} shade={3}/><Tree x={182} y={84} shade={0}/>
    <path d="M0 66q8-5 14 3t4 12q13-11 23 0 19-9 25 4 12-7 22 9H0z" fill="#447e95"/>
    <path d="M0 80q7-2 11 6 13-8 21 0 8-3 12 8H0z" fill="#284a80"/>
    <path d="M224 65q-14-3-17 14-14-7-20 3-14-8-24 5-16-6-22 7h83Z" fill="#5363aa"/>
    <path d="M224 80q-7-2-11 5-15-7-21 3-8-5-14 6h46z" fill="#34437e"/>
  </svg>
}

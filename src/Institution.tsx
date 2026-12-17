// Original mark for the fictional institution in the supplied course.
export function Wordmark() {
  return <div className="brand">
    <svg viewBox="0 0 48 56" className="crest" aria-hidden="true" fill="none">
      <path d="M2 3h44v21c0 14-8 22-22 29C10 46 2 38 2 24Z" stroke="currentColor" strokeWidth="2.2"/>
      <path d="M5.5 6.5h37V24c0 11-6.3 18.6-18.5 25C11.8 42.6 5.5 35 5.5 24Z" stroke="currentColor" strokeWidth=".9"/>
      <g fill="currentColor">
        {[13,24,35].map(x => <path key={x} transform={`translate(${x} 13)`} d="M0-3.8 1-1 4 0 1 1 0 3.8-1 1-4 0-1-1Z"/>)}
        <path d="M11 19q6-1 12 2v13q-5-3-12-2Zm26 0q-6-1-12 2v13q5-3 12-2Z"/>
        <path d="m24 39 2.5 2.5L24 44l-2.5-2.5z"/>
      </g>
      <path d="M8.5 22v12.5q9-1 15.5 3 6.5-4 15.5-3V22" stroke="currentColor" strokeWidth="1.5"/>
      <path d="M13 23q4-.6 8 1m-8 2q4-.6 8 1m6-3q4-1.6 8-1m-8 4q4-1.6 8-1" stroke="#112942" strokeWidth="1.3"/>
    </svg>
    <div>Kestrel <span>Polytechnic</span></div>
  </div>
}

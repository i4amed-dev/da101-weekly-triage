// Simplified institutional mark designed for a compact course header.
export function Wordmark() {
  return <div className="brand">
    <svg viewBox="0 0 36 40" width="32" height="36" aria-hidden="true" fill="none">
      <path fill="currentColor" d="M1 2h34v16c0 10-6.5 15.5-17 21C7.5 33.5 1 28 1 18Z"/>
      <path fill="white" d="M8 8h4v9l9-9h6l-9 9 10 10h-6L15 20l-3 3v4H8z"/>
    </svg>
    <span>Kestrel <span className="college">Polytechnic</span></span>
  </div>
}

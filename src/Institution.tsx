import arms from './arms.svg'

export function Wordmark() {
  return <div className="brand">
    <img src={arms} width="32" height="37" alt=""/>
    <span>Kestrel <span className="college">Polytechnic</span></span>
  </div>
}

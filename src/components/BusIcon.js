import '../css/BusIcon.css'
import clsx from 'clsx'

export default function BusIcon({nr, o, nnr, op, nop, vt, id}) {

  function formatTime(sec) {
    sec = Math.abs(sec)
    const h = Math.floor(sec / 3600)
    const m = Math.floor((sec % 3600) / 60)
    const s = sec % 60

    const pad = n => String(n).padStart(2, "0")

    return pad(h) + ":" + pad(m) + ":" + pad(s)
  }

  return (
    <div className='tag'>
      <svg className={clsx('marker', vt=="T"&&'tram', vt=="A"&&'bus')} viewBox="0 0 86 63" fill="none" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" clipRule="evenodd" d="M0 42.196V0H85.9961V42.196H14.7189L0 62.5V42.196Z" fill="#172A62"/></svg>
      <svg className='icon' style={{display: vt == "T" ? "none" : "inline"}} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M21 6.021c.003-.146-.007-1.465-1.3-2.735C18.427 2.036 17.143 2 17 2H6.996c-.239 0-1.493.063-2.708 1.302C3.036 4.578 3 5.859 3 6v3H2v3h1v6c0 .734.406 1.373 1 1.721V21a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-1h10v1a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-1.277A1.99 1.99 0 0 0 21 18v-6h1V9h-1V6.021zM9 4h6v2H9V4zM6.5 18a1.5 1.5 0 1 1 .001-3.001A1.5 1.5 0 0 1 6.5 18zm4.5-5H5V8h6v5zm6.5 5a1.5 1.5 0 1 1 .001-3.001A1.5 1.5 0 0 1 17.5 18zm1.5-5h-6V8h6v5z"></path></svg>
      <svg className='icon' style={{display: vt == "T" ? "inline" : "none"}} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M16.375 2H7.621c-.224 0-1.399.065-2.503 1.351C4.031 4.616 4 5.862 4 6v11a2 2 0 0 0 2 2h1l-2 3h2.353l.667-1h8l.677 1H19l-2-3h1a2 2 0 0 0 2-2V6c.001-.188-.032-1.434-1.129-2.665C17.715 2.037 16.509 2 16.375 2zM10 4h4v2h-4V4zM7.5 17a1.5 1.5 0 1 1 .001-3.001A1.5 1.5 0 0 1 7.5 17zm9 0a1.5 1.5 0 1 1 .001-3.001A1.5 1.5 0 0 1 16.5 17zm1.5-5H6V8h12v4z"></path></svg>
      <p className='delay'>{formatTime(o)}</p>
      <p className='line'>{nr ? nr : nnr}</p>
      <p className={clsx('direction', vt=="T"&&'tramDBG')}>{op ? op : nop}</p>
      <svg className={clsx('arrow', o<0&&'late')} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" ><path d="M11 8.414V18h2V8.414l4.293 4.293 1.414-1.414L12 4.586l-6.707 6.707 1.414 1.414z" fill="#ff0000ff"/></svg>
      <p className='id'>{id}</p>
    </div>
    )
  }
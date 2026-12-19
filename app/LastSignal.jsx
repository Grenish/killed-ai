'use client';
import {useId,useRef,useState} from 'react';
import styles from './LastSignal.module.css';

const STATES={retired:'OFF AIR',scheduled:'SIGN-OFF SCHEDULED',announced:'SIGN-OFF UNDATED'};
const LABELS={retired:'Retired',scheduled:'Scheduled',announced:'Date not announced'};

function SignalArt({record}){
  const seed=[...record.id].reduce((value,char)=>(Math.imul(value,31)+char.charCodeAt(0))>>>0,17);
  const shift=(seed%71)/10;
  const wave=Array.from({length:129},(_,i)=>{
    const decay=record.status==='retired'?Math.pow(1-i/128,1.55):1;
    const sample=Math.sin(i*.38+shift)*Math.sin(i*.071+shift)*Math.sin(i*.167+1);
    return (i*4)+','+(82+sample*55*decay).toFixed(2);
  }).join(' ');
  return <svg className={styles.wave} viewBox="0 0 512 164" preserveAspectRatio="none" aria-hidden="true">
    <path className={styles.baseline} d="M0 82H512"/>
    <polyline className={styles.wavelength} points={wave}/>
    <circle cx="506" cy="82" r="3" fill="currentColor"/>
  </svg>;
}

export default function LastSignal({records,chronology,dateText}){
  const [cursor,setCursor]=useState(0);
  const dial=useRef(null);
  const opener=useRef(null);
  const title=useId();
  const tuner=useId();
  const max=records.length-1;
  const index=Math.max(0,Math.min(cursor,max));
  const record=records[index];
  return <>
    <button ref={opener} className={styles.launch} type="button" disabled={!record} onClick={()=>dial.current?.showModal()}><span aria-hidden="true">◉</span> Tune Last Signal</button>
    <dialog ref={dial} className={styles.dialog} aria-labelledby={title} onClose={()=>opener.current?.focus()} onClick={event=>{if(event.target===event.currentTarget){const box=event.currentTarget.getBoundingClientRect();if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)dial.current?.close();}}}>
      <header className={styles.header}>
        <div><p className={styles.kicker}>KILLED.AI / THE LISTENING ROOM</p><h2 id={title}>Last Signal<span>.</span></h2></div>
        <form method="dialog"><button className={styles.control} type="submit" aria-label="Close Last Signal" autoFocus>×</button></form>
      </header>
      {record&&<>
        <div className={styles.screen}>
          <div className={styles.screenHead}><span>◉ {STATES[record.status]||'ARCHIVE'}</span><span>PLOT {chronology[record.id]}</span></div>
          <div className={styles.art}><SignalArt record={record}/></div>
          <div className={styles.screenFoot}><span>ILLUSTRATED SIGNAL · NOT A RECORDING</span><span>CH {String(index+1).padStart(3,'0')}</span></div>
        </div>
        <div className={styles.controls}>
          <button type="button" className={styles.control} onClick={()=>setCursor(index-1)} disabled={index===0} aria-label="Previous record">←</button>
          <div className={styles.rail}>
            <label htmlFor={tuner}>TUNE RECORD <span>{index+1} / {records.length}</span></label>
            <input id={tuner} type="range" min={0} max={Math.max(1,max)} step={1} value={index} onChange={event=>setCursor(Number(event.target.value))} disabled={max<1} aria-valuetext={record.name+', '+(index+1)+' of '+records.length}/>
          </div>
          <button type="button" className={styles.control} onClick={()=>setCursor(index+1)} disabled={index===max} aria-label="Next record">→</button>
        </div>
        <article className={styles.notes}>
          <p className={styles.metadata}>{record.provider} · {LABELS[record.status]} · {dateText(record)}</p>
          <h3 aria-live="polite" aria-atomic="true">{record.name}</h3>
          <p className={styles.scope}>{record.scope}</p>
          <p>{record.description}</p>
          {record.successor&&<p><strong>Named successor:</strong> {record.successor}</p>}
          <div className={styles.links}>
            {record.source&&<a href={record.source} target="_blank" rel="noreferrer">Provider notice ↗</a>}
            <a href={'#record-'+record.id} onClick={()=>dial.current?.close()}>Visit plot →</a>
          </div>
        </article>
      </>}
    </dialog>
  </>;
}

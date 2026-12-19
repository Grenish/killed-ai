'use client';
import {useEffect, useMemo, useRef, useState} from 'react';
import GraveMap from './GraveMap';
import LastSignal from './LastSignal';

const DAY=new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
const MONTH=new Intl.DateTimeFormat('en-US',{month:'long',year:'numeric',timeZone:'UTC'});
const SAVE='killed-ai:memorial-candles:v1';
const TYPES={model:'Model',product:'Product',feature:'Feature'};
const STATUS={retired:'Retired',scheduled:'Scheduled',announced:'Date not announced'};
const RANK={scheduled:0,announced:1,retired:2};

function dateText(r){
  if (!r.date) return r.status==='retired'?'Date unpublished':'Date not announced';
  if (/^\d{4}$/.test(r.date)) return r.dateNote || r.date;
  if (!/^\d{4}-\d{2}(-\d{2})?$/.test(r.date)) return 'Date unpublished';
  const full=r.date.length===10;
  const d=new Date(r.date+(full?'':'-01')+'T00:00:00Z');
  if(!Number.isFinite(+d)) return 'Date unpublished';
  return (r.dateNote==='Offline by'?'By ':'')+(full?DAY:MONTH).format(d)+(r.dateNote==='Target date'?' (target)':'');
}
function sortGraves(a,b){
  const rank=(RANK[a.status]??3)-(RANK[b.status]??3);
  if(rank) return rank;
  const date=a.status==='retired'?(b.date||'').localeCompare(a.date||''):(a.date||'9999').localeCompare(b.date||'9999');
  return date||a.name.localeCompare(b.name);
}
function Icon({kind='grave',size=24}){
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    {kind==='grave' ? <><path d="M10 39V20a14 14 0 0128 0v19M6 40h36M20 20h8m-4-4v8m-5 7h10"/></> :
      kind==='hourglass' ? <><path d="M12 7h24m-24 34h24M15 8v6c0 5 3 7 9 10-6 3-9 6-9 10v6m18-32v6c0 5-3 7-9 10 6 3 9 6 9 10v6"/><path d="M18 35c2-3 4-4 6-5 2 1 4 2 6 5z" fill="currentColor" stroke="none"/></> :
      kind==='search' ? <><circle cx="20" cy="20" r="11"/><path d="m28 28 10 10"/></> :
      <path d="M24 5c-1 11-12 15-12 25a12 12 0 0024 0c0-8-7-13-12-25Z"/>}
  </svg>;
}
export default function Archive({records}){
  const [query,setQuery]=useState('');
  const [provider,setProvider]=useState('');
  const [status,setStatus]=useState('');
  const [type,setType]=useState('');
  const [candles,setCandles]=useState([]);
  const [live,setLive]=useState('');
  const search=useRef(null);
  const providers=useMemo(()=>[...new Set(records.map(r=>r.provider))].sort((a,b)=>a.localeCompare(b)),[records]);
  const graves=useMemo(()=>[...records].sort(sortGraves),[records]);
  const chronology=useMemo(()=>Object.fromEntries(graves.map((r,i)=>[r.id,String(i+1).padStart(3,'0')])),[graves]);
  const filtered=graves.filter(r=>(!provider||r.provider===provider)&&(!status||r.status===status)&&(!type||r.kind===type)&&(!query.trim()||query.trim().toLowerCase().split(/\s+/).every(word=>[r.name,r.provider,r.scope,r.description,r.successor,r.date].join(' ').toLowerCase().includes(word))));
  const active=Boolean(query||provider||status||type);
  const counts={all:records.length,scheduled:records.filter(r=>r.status==='scheduled').length,announced:records.filter(r=>r.status==='announced').length,retired:records.filter(r=>r.status==='retired').length};
  const reset=()=>{setQuery('');setProvider('');setStatus('');setType('');};
  useEffect(()=>{
    try{
      const saved=JSON.parse(localStorage.getItem(SAVE)||'[]');
      if(Array.isArray(saved))setCandles(saved.filter(v=>typeof v==='string'));
    }catch{}
    const go=()=>{
      let id;
      try{id=decodeURIComponent(location.hash.slice(1));}catch{return}
      if(!id.startsWith('record-')||!records.some(r=>'record-'+r.id===id))return;
      if(!document.getElementById(id))reset();
      requestAnimationFrame(()=>requestAnimationFrame(()=>{
        const card=document.getElementById(id);
        if(!card)return;
        const detail=card.querySelector('details');
        if(detail)detail.open=true;
        card.focus({preventScroll:true});
        card.scrollIntoView({block:'start'});
      }));
    };
    const repeatJump=(event)=>{
      if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
      const link=event.target.closest?.('a[href^="#record-"]');
      if(link&&link.getAttribute('href')===location.hash){
        event.preventDefault();
        go();
      }
    };
    go();
    window.addEventListener('hashchange',go);
    document.addEventListener('click',repeatJump);
    return ()=>{
      window.removeEventListener('hashchange',go);
      document.removeEventListener('click',repeatJump);
    };
  },[records]);
  function candle(r){
    const unlight=candles.includes(r.id);
    const next=unlight?candles.filter(id=>id!==r.id):[...candles,r.id];
    setCandles(next);
    setLive(unlight?'Candle extinguished for '+r.name+'.':'Candle lit for '+r.name+'.');
    try{localStorage.setItem(SAVE,JSON.stringify(next));}catch{}
  }
  return <>
    <a className="skip" href="#graveyard">Skip to records</a>
    <header className="top"><div className="wrap top-inner">
      <a href="/" className="brand" aria-label="Killed AI home"><span><Icon size={20}/></span><b>KILLED.AI</b></a>
      <nav aria-label="Main navigation"><a href="#graveyard">Graveyard</a><a href="#about">About</a><a className="nav-source" href="https://github.com/Grenish/killed-ai">GitHub <span aria-hidden="true">↗</span></a></nav>
    </div></header>
    <main className="wrap" id="graveyard" tabIndex={-1}>
      <section className="entrance" aria-labelledby="masthead-title">
      <div className="heading">
        <div className="heading-tag"><span aria-hidden="true"/> INDEPENDENT AI GRAVEYARD <b>VOL. 01</b></div>
        <h1 id="masthead-title">Killed <span>AI<span className="title-dot">.</span></span></h1>
        <p>Models, apps, and experiments with an expiration date.</p>
      </div>
      <div className="filters" role="search" aria-label="Filter the graveyard">
        <label className="search"><Icon kind="search" size={22}/><span className="sr-only">Search the graveyard</span><input ref={search} type="search" placeholder="Search the graveyard…" value={query} onChange={e=>setQuery(e.target.value)}/></label>
        <label><span className="sr-only">Provider</span><select value={provider} onChange={e=>setProvider(e.target.value)}><option value="">All providers</option>{providers.map(p=><option key={p}>{p}</option>)}</select></label>
        <label><span className="sr-only">Type</span><select value={type} onChange={e=>setType(e.target.value)}><option value="">All types</option><option value="model">Models</option><option value="product">Products</option><option value="feature">Features</option></select></label>
        <label><span className="sr-only">Status</span><select value={status} onChange={e=>setStatus(e.target.value)}><option value="">All statuses</option><option value="scheduled">Scheduled</option><option value="announced">Date not announced</option><option value="retired">Retired</option></select></label>
      </div>
      <div className="entry-plot"><GraveMap records={filtered}/></div>
      </section>
      <div className="index-title"><span>01 // THE OBITUARY INDEX</span><LastSignal records={filtered} chronology={chronology} dateText={dateText}/></div>
      <div className="catalog-meta">
        <div className="result" aria-live="polite"><strong>{filtered.length}</strong> {filtered.length===1?'record':'records'}{active?' found':''}{!active && <span className="count-note"> · {counts.scheduled} scheduled · {counts.announced} undated</span>}</div>
        {active?<button className="plain clear" type="button" onClick={()=>{reset();search.current?.focus();}}>Clear filters <span aria-hidden="true">×</span></button>:<span className="ordering">Upcoming first</span>}
      </div>
      <div className="grid" aria-label="Obituaries">
        {filtered.map(r=><article key={r.id} id={'record-'+r.id} tabIndex={-1} className={'card '+r.status}>
          <div className="card-top"><div className="record-ticket"><span className="marker"><Icon kind={r.status==='retired'?'grave':'hourglass'} size={22}/></span><span>PLOT <b>{chronology[r.id]}</b></span></div>
            <div className="card-date"><span className="badge">{STATUS[r.status]||r.status}</span>{(r.date||r.status==='retired')&&<span>{dateText(r)}</span>}</div>
          </div>
          <p className="maker">{r.provider}<span aria-hidden="true"> · </span>{TYPES[r.kind]||r.kind}</p>
          <h2>{r.name}</h2>
          <p className="scope">{r.scope}</p>
          <p className="epitaph">{r.description}</p>
          <div className="card-actions">
            {r.source&&<a href={r.source} target="_blank" rel="noreferrer">Official source <span aria-hidden="true">↗</span></a>}
            <a className="anchor" href={'#record-'+r.id} aria-label={'Permalink to '+r.name} title="Permalink">#</a>
          </div>
          <details>
            <summary>Record details</summary>
            <dl>
              <div><dt>Affected surface</dt><dd>{r.scope}</dd></div>
              <div><dt>{r.status==='retired'?'Retirement date':'Scheduled shutdown'}</dt><dd>{dateText(r)}</dd></div>
              {r.successor&&<div><dt>Named successor</dt><dd>{r.successor}</dd></div>}
            </dl>
            {r.status==='retired'&&<button className="candle" type="button" aria-pressed={candles.includes(r.id)} onClick={()=>candle(r)}><Icon kind="flame" size={16}/>{candles.includes(r.id)?'Candle lit':'Light a candle'}</button>}
          </details>
        </article>)}
        {!filtered.length&&<div className="empty"><Icon size={39}/><h2>Not a grave in sight.</h2><p>Try another name or clear the filters.</p><button type="button" className="plain" onClick={()=>{reset();search.current?.focus();}}>Clear filters</button></div>}
      </div>
      <section className="about" id="about" aria-labelledby="about-title"><h2 id="about-title">About the graveyard</h2><p>Killed AI tracks shutdowns documented by the providers. A model can disappear from a chat picker and still run through an API or elsewhere; the affected surface is listed on each record. Scheduled dates can change. This archive is not exhaustive.</p><p>Suggested replacements are listed only when documented by the provider. Memorial candles are stored on this device.</p></section>
    </main>
    <footer className="wrap footer"><span>Independent archive · Killed AI</span><span>Inspired by <a href="https://killedbygoogle.com/">Killed by Google</a> and <a href="https://www.killedbyopenai.com/">Killed by OpenAI</a>.</span></footer>
    <span className="sr-only" aria-live="polite">{live}</span>
  </>;
}
'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

const DATE = new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
const MONTH = new Intl.DateTimeFormat('en-GB',{month:'long',year:'numeric',timeZone:'UTC'});
const WORD = {retired:'Retired',scheduled:'Scheduled',announced:'Date not announced'};
const CANDLE_KEY = 'killed-ai:memorial-candles:v1';

function stamp(value) {
  if (!value) return 'Date unpublished';
  if (/^\d{4}$/.test(value)) return value;
  if (!/^\d{4}-\d{2}(-\d{2})?$/.test(value)) return 'Date unpublished';
  const date = new Date(value + (value.length === 7 ? '-01' : '') + 'T00:00:00Z');
  return Number.isNaN(+date) ? 'Date unpublished' : (value.length === 7 ? MONTH : DATE).format(date);
}
function recordDate(record) {
  if (record.dateNote === 'Offline by') return 'By ' + stamp(record.date);
  if (!record.date) return record.status === 'announced' ? 'Not announced' : 'Date unpublished';
  if (record.date.length === 4 && record.dateNote) return record.dateNote;
  return stamp(record.date);
}
function bringIntoView(id) {
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
    const row=document.getElementById(id);
    row?.querySelector('.record-summary')?.focus({preventScroll:true});
    row?.scrollIntoView({block:'start'});
  }));
}
function Tick({kind='orbit'}) {
  return kind === 'flame'
    ? <svg aria-hidden="true" width="16" height="20" viewBox="0 0 16 20" fill="none"><path d="M8 1C7.5 6 2 7.5 2 12a6 6 0 1 0 12 0C14 8 10 6 8 1Z" stroke="currentColor" strokeWidth="1.2"/><path d="M8 11c-2 2-2.6 4-1 5.3.5.4 1.5.4 2 0 1.6-1.3 1-3.3-1-5.3Z" fill="currentColor"/></svg>
    : <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="7" stroke="currentColor"/><ellipse cx="12" cy="12" rx="11" ry="4.5" transform="rotate(-35 12 12)" stroke="currentColor"/><circle cx="12" cy="12" r="2" fill="currentColor"/></svg>;
}
function Status({status}) {return <span className={'status '+status}><i aria-hidden="true"/>{WORD[status] || status}</span>}
function sortNewest(a,b) {
  return (b.date||'').localeCompare(a.date||'') || a.name.localeCompare(b.name);
}
function sortSoon(a,b) {
  return (a.date||'9999').localeCompare(b.date||'9999') || a.name.localeCompare(b.name);
}
export default function Archive({records}) {
  const [query,setQuery] = useState('');
  const [provider,setProvider] = useState('');
  const [status,setStatus] = useState('');
  const [kind,setKind] = useState('');
  const [lights,setLights] = useState([]);
  const [onlyLit,setOnlyLit] = useState(false);
  const [announcement,setAnnouncement] = useState('');
  const [expanded,setExpanded] = useState('');
  const [heroLit,setHeroLit] = useState(false);
  const queryInput = useRef(null);
  const providers = useMemo(()=>[...new Set(records.map(r=>r.provider))].sort((a,b)=>a.localeCompare(b)),[records]);
  const departed = records.filter(r=>r.status === 'retired').length;
  const upcoming = records.filter(r=>r.status !== 'retired').sort(sortSoon);
  const indexed = useMemo(()=>[...records].sort(sortNewest),[records]);
  const sourceMatches = indexed.filter(r=>(!provider || r.provider===provider) && (!status || r.status===status || (status==='scheduled' && r.status==='announced')) && (!kind || r.kind===kind) && (!onlyLit || lights.includes(r.id)) && (!query.trim() || query.trim().toLowerCase().split(/\s+/).every(part=>[r.name,r.provider,r.scope,r.description,r.successor,r.date].join(' ').toLowerCase().includes(part)))).sort(status === 'scheduled' ? sortSoon : sortNewest);
  const sora=records.find(r=>r.id==='sora'), soraApi=records.find(r=>r.id==='sora-api');
  const noteworthy = upcoming.slice(0,4);
  const activeFilters = query || provider || status || kind || onlyLit;
  const reset = () => {setQuery('');setProvider('');setStatus('');setKind('');setOnlyLit(false)};
  useEffect(()=>{
    try {
      const saved = JSON.parse(localStorage.getItem(CANDLE_KEY)||'[]');
      if (Array.isArray(saved)) setLights(saved.filter(x=>typeof x==='string'));
      setHeroLit(localStorage.getItem(CANDLE_KEY+':entrance')==='1');
    } catch {}
  },[]);
  useEffect(()=>{
    function readHash() {
      let id;
      try { id = decodeURIComponent(location.hash.slice(1)); } catch { return; }
      if (!id.startsWith('record-') || !records.some(r=>'record-'+r.id===id)) return;
      reset();
      setExpanded(id.slice(7));
      bringIntoView(id);
    }
    readHash();
    window.addEventListener('hashchange',readHash);
    return ()=>window.removeEventListener('hashchange',readHash);
  },[records]);
  useEffect(()=>{
    function keyboard(e){
      if ((e.key === '/' || e.code === 'Slash') && !e.ctrlKey && !e.metaKey && e.altKey && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName) && !e.target?.isContentEditable) {
        e.preventDefault();
        queryInput.current?.focus();
      }
    }
    window.addEventListener('keydown',keyboard);
    return ()=>window.removeEventListener('keydown',keyboard);
  },[]);
  function toggleLight(id,name) {
    const removing=lights.includes(id);
    const next=removing?lights.filter(x=>x!==id):[...lights,id];
    setLights(next);
    setAnnouncement(removing?'Candle extinguished for '+name+'.':'Candle lit for '+name+'.');
    try {localStorage.setItem(CANDLE_KEY,JSON.stringify(next))} catch {}
  }
  function toggleHero(){
    setHeroLit(!heroLit);
    setAnnouncement(heroLit?'Entrance candle extinguished.':'Entrance candle lit.');
    try {localStorage.setItem(CANDLE_KEY+':entrance',heroLit?'0':'1')} catch {}
  }
  function visit(id){
    reset(); setExpanded(id);
    bringIntoView('record-'+id);
  }
  function showUpcoming(){
    reset(); setStatus('scheduled');
  }
  return <>
    <a className="skip" href="#archive">Skip to the archive</a>
    <header className="masthead"><div className="frame nav">
      <a href="#" className="wordmark" aria-label="Killed AI, entrance"><span className="wordmark-mark"><Tick/></span>KILLED<span className="wordmark-ai">AI</span></a>
      <nav aria-label="Main navigation"><a href="#departures">Departures</a><a href="#archive">The archive <span aria-hidden="true">↗</span></a></nav>
    </div></header>
    <main>
      <section className={'hero '+(heroLit?'hero-lit':'')} aria-labelledby="hero-title"><div className="frame hero-frame">
        <div className="hero-copy">
          <div className="eyebrow hero-kicker"><span/> INDEPENDENT DIGITAL MEMORIAL</div>
          <h1 id="hero-title">Killed<span className="title-ai"> AI<span>.</span></span></h1>
          <p className="manifesto">The models went offline.<br/><em>The record stays.</em></p>
          <p className="hero-text">A memorial for the models, apps, and experiments they switched off, and a register of what’s leaving next.</p>
          <div className="hero-actions"><a className="action primary" href="#archive">Enter the archive <span aria-hidden="true">↓</span></a><button className="action candle" onClick={toggleHero} aria-pressed={heroLit}><Tick kind="flame"/>{heroLit?'Candle lit':'Light a candle'}</button></div>
        </div>
        <figure className="hero-art"><div className="art-light"/><img src="/monument.svg" alt="" fetchPriority="high"/><div className="registration r1"/><div className="registration r2"/><figcaption><span>FIG. 01</span> THE LAST SIGNAL <span>◆</span></figcaption></figure>
        <div className="hero-index eyebrow"><span><b>{String(departed).padStart(2,'0')}</b> RETIRED</span><span><b>{String(upcoming.length).padStart(2,'0')}</b> ANNOUNCED</span><span><b>{String(providers.length).padStart(2,'0')}</b> PROVIDERS</span><span className="hero-asof">CATALOGUED DEC 2026</span></div>
      </div></section>

      <section id="departures" className="frame departures" aria-labelledby="dep-title">
        <div className="section-loc"><span>01 / DEPARTURE HALL</span><i/></div>
        <div className="section-heading"><div><p className="eyebrow warm"><i className="amber"/> UPCOMING SHUTDOWNS</p><h2 id="dep-title">Still flickering.</h2><p>They’re not gone yet. These are the next departures the providers have announced.</p></div><a className="quiet-link" href="#archive" onClick={showUpcoming}>See all announced departures <span aria-hidden="true">↘</span></a></div>
        <div className="departure-grid">
          {noteworthy.map(r=><a href={'#record-'+r.id} onClick={()=>visit(r.id)} className="departure" key={r.id}><span className="dep-date"><i/>{recordDate(r)}{r.date && r.dateNote==='Target date'?<span className="date-note"> · Target date</span>:null}</span><strong>{r.name}</strong><span className="dep-meta">{r.provider} · {r.scope}</span><span className="dep-arrow" aria-hidden="true">↗</span></a>)}
        </div>
      </section>
      {sora && <section className="frame feature-wrap" aria-labelledby="feat-title">
        <div className="feature">
          <div className="feature-art" aria-hidden="true"><div className="film"><span/><span/><span/><span/><i/></div><span className="film-index">EXHIBIT 01 / MOTION PICTURE</span></div>
          <div className="feature-text"><p className="eyebrow warm">FROM THE COLLECTION</p><h2 id="feat-title">The last frame.</h2><p>Sora went dark in stages. The app and website closed in April 2026. The developer API kept rolling until September.</p><div className="feature-links"><a className="quiet-link" href="#record-sora" onClick={()=>visit(sora.id)}>Sora app <span aria-hidden="true">↗</span></a>{soraApi && <a className="quiet-link" href="#record-sora-api" onClick={()=>visit(soraApi.id)}>Sora API <span aria-hidden="true">↗</span></a>}</div></div>
        </div>
      </section>}

      <section id="archive" tabIndex={-1} className="frame archive" aria-labelledby="archive-title">
        <div className="section-loc"><span>02 / ACCESSION LEDGER</span><i/></div>
        <div className="section-heading archive-heading"><div><p className="eyebrow warm">THE COLLECTION</p><h2 id="archive-title">The archive.</h2><p>A shutdown can mean an app, an API, or just one version. Each record says exactly what ended.</p></div><button type="button" className="action candle saved" aria-pressed={onlyLit} onClick={()=>setOnlyLit(!onlyLit)}><Tick kind="flame"/> My candles <span>{lights.length}</span></button></div>
        <div className="filters" role="search" aria-label="Search the archive">
          <label className="search-field"><svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none"><circle cx="10.5" cy="10.5" r="5.5" stroke="currentColor" strokeWidth="1.5"/><path d="m15 15 4 4" stroke="currentColor" strokeWidth="1.5"/></svg><span className="sr-only">Search models, products or providers</span><input ref={queryInput} placeholder="Search models, products or providers" value={query} onChange={e=>setQuery(e.target.value)}/><kbd aria-hidden="true">Alt+/</kbd></label>
          <label className="select-field"><span className="sr-only">Provider</span><select value={provider} onChange={e=>setProvider(e.target.value)}><option value="">All providers</option>{providers.map(p=><option key={p}>{p}</option>)}</select></label>
          <label className="select-field"><span className="sr-only">Status</span><select value={status} onChange={e=>setStatus(e.target.value)}><option value="">All statuses</option><option value="retired">Retired</option><option value="scheduled">Upcoming</option></select></label>
          <label className="select-field type-filter"><span className="sr-only">Record type</span><select value={kind} onChange={e=>setKind(e.target.value)}><option value="">All types</option><option value="model">Models</option><option value="product">Products</option><option value="feature">Features</option></select></label>
        </div>
        <div className="ledger-caption"><span role="status">{sourceMatches.length} {sourceMatches.length===1?'record':'records'}{activeFilters?' found':' catalogued'}</span>{activeFilters && <button onClick={reset}>Clear filters <span aria-hidden="true">×</span></button>}</div>
        <div className="ledger">
          {sourceMatches.map(r=><article className={'record '+(expanded===r.id?'open':'')} id={'record-'+r.id} key={r.id}>
            <h3><button type="button" className="record-summary" aria-expanded={expanded===r.id} aria-controls={'detail-'+r.id} onClick={()=>setExpanded(expanded===r.id?'':r.id)}>
              <span className="record-date"><time dateTime={/^\d{4}-\d{2}(-\d{2})?$/.test(r.date||'')?r.date:undefined}>{recordDate(r)}</time></span>
              <span className="record-names"><span className="record-name">{r.name}{lights.includes(r.id)&&<span className="little-flame" aria-label="Candle lit"><Tick kind="flame"/></span>}</span><span className="record-meta">{r.provider} <span aria-hidden="true">·</span> {r.scope}</span></span>
              <Status status={r.status}/><span className="record-chevron" aria-hidden="true">{expanded===r.id?'−':'+'}</span>
            </button></h3>
            <div className="record-detail" hidden={expanded!==r.id} id={'detail-'+r.id}>
              <p className="accession eyebrow">ACCESSION / {r.id.toUpperCase()}</p>
              <p className="epitaph">{r.description}</p>
              <dl><div><dt>Affected surface</dt><dd>{r.scope}</dd></div><div><dt>{r.status==='retired'?'Retirement date':'Scheduled shutdown'}</dt><dd>{recordDate(r)}{r.date && r.dateNote==='Target date'?' · Target date':''}</dd></div>{r.successor && <div><dt>Named successor</dt><dd>{r.successor}</dd></div>}</dl>
              <div className="record-actions">{r.source && <a className="quiet-link" href={r.source} target="_blank" rel="noreferrer">Read official notice <span aria-hidden="true">↗</span></a>}{r.status==='retired' && <button className="action candle" aria-pressed={lights.includes(r.id)} onClick={()=>toggleLight(r.id,r.name)}><Tick kind="flame"/>{lights.includes(r.id)?'Candle lit':'Light a candle'}</button>}<a className="permalink" href={'#record-'+r.id}>Permalink <span aria-hidden="true">#</span></a></div>
            </div>
          </article>)}
          {!sourceMatches.length && <div className="empty"><Tick/><h3>No records here.</h3><p>{onlyLit?'You can leave a candle in any retired record.':'Try another name, or clear your filters.'}</p><button className="action candle" onClick={reset}>Show all records</button></div>}
        </div>
      </section>
      <section id="notes" className="frame notes" aria-labelledby="notes-title">
        <div className="section-loc"><span>03 / CURATOR’S NOTE</span><i/></div>
        <h2 id="notes-title">What counts as gone?</h2><p>We record an end to access on the specific surface named, using official notices or provider documentation. A model can leave a chat app and still be served on an API. A hosted endpoint can close while open weights live on. Rebrands alone don’t count. Dates can move, and this archive isn’t exhaustive.</p><p>Memorial candles stay on this device. They don’t call any models or send any data.</p>
      </section>
    </main>
    <footer className="frame footer"><a href="#" className="wordmark"><Tick/> KILLED AI</a><span>INDEPENDENT ARCHIVE · EST. 2026</span><a href="https://github.com/Grenish/killed-ai">Source on GitHub<span aria-hidden="true"> ↗</span></a></footer>
    <div className="sr-only" aria-live="polite">{announcement}</div>
  </>;
}

import {useState} from 'react';
const dateOrder=(a,b)=>(a.date||'9999').localeCompare(b.date||'9999')||a.id.localeCompare(b.id);
const statuses={retired:'Retired',scheduled:'Scheduled',announced:'Date not announced'};
const links=[['gpt-4o-chat','GPT-4o'],['sora','Sora'],['grok-3','Grok 3'],['gemini-20-flash','Gemini 2.0']];
const css=`
.grave-map{--gm-ink:var(--plot-ink,#141611);--gm-paper:var(--plot-paper,#f4f2df);--gm-accent:var(--plot-accent,#e5fa53);min-width:0;width:100%;margin:0;padding:9px 11px 0;background:var(--gm-ink);color:var(--gm-paper);border:1px solid var(--gm-ink);box-sizing:border-box;font-family:ui-monospace,monospace}
.grave-map figcaption{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin:0;font-size:10px;line-height:1.2;text-transform:uppercase;letter-spacing:.1em}
.grave-map figcaption strong{color:var(--gm-accent);font-size:11px;white-space:nowrap}
.grave-map figcaption span{color:var(--gm-paper);opacity:.8;text-align:right}
.grave-map .gm-plot{display:block;width:100%;height:76px;margin:3px 0}
.grave-map .gm-grave{color:#b9bda4}
.grave-map .gm-sun{color:var(--gm-accent)}
.grave-map .gm-tbd{color:#ffad76}
.grave-map .gm-mark:hover{color:#fff}
.grave-map .gm-legend{display:flex;align-items:center;gap:10px;flex-wrap:wrap;line-height:1.2;font-size:9px;color:var(--gm-paper)}
.grave-map .gm-legend b{font-weight:700;margin-right:2px;font-size:11px}
.grave-map .gm-walk{display:grid;grid-template-columns:44px 44px minmax(0,1fr) auto;align-items:stretch;margin-top:5px;border-top:1px solid #737963;font-size:10px;gap:1px}
.grave-map .gm-walk button,.grave-map .gm-walk a{min-height:44px;border:0;background:transparent;color:var(--gm-paper);font:inherit;display:flex;align-items:center;justify-content:center;text-decoration:none;padding:0 3px;cursor:pointer}
.grave-map .gm-walk button{font-size:17px}
.grave-map .gm-walk button:disabled{opacity:.4;cursor:default}
.grave-map .gm-walk button:focus-visible,.grave-map .gm-walk a:focus-visible{outline:2px solid var(--gm-accent);outline-offset:-3px}
.grave-map .gm-walk a{color:var(--gm-accent);padding-inline:8px}
.grave-map .gm-selected{align-self:center;min-width:0;color:var(--gm-paper);line-height:1.2;overflow-wrap:anywhere}
.grave-map .gm-links{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;margin-top:5px}
.grave-map .gm-links a{color:var(--gm-paper);border-top:1px solid #737963;text-decoration:none;font-size:10px;display:flex;align-items:center;justify-content:space-between;gap:3px;min-height:44px;padding:1px 3px;line-height:1.2;overflow-wrap:anywhere}
.grave-map .gm-links a:hover{color:var(--gm-accent)}
.grave-map .gm-links a:focus-visible{outline:2px solid var(--gm-accent);outline-offset:-2px}
@media(max-width:575px){.grave-map .gm-plot{height:65px}.grave-map .gm-legend{gap:6px}.grave-map .gm-links a{font-size:9px;padding-inline:1px}.grave-map figcaption{letter-spacing:.04em}}
`;
export default function GraveMap({records}) {
 const [selectedId,setSelectedId]=useState('');
 const currentIndex=Math.max(0,records.findIndex(r=>r.id===selectedId));
 const current=records[currentIndex];
 const step=(by)=>{if(records.length)setSelectedId(records[(currentIndex+by+records.length)%records.length].id)};
 const retired=records.filter(r=>r.status==='retired').sort(dateOrder);
 const scheduled=records.filter(r=>r.status!=='retired').sort(dateOrder);
 const maxRows=Math.max(Math.ceil(retired.length/21),Math.ceil(scheduled.length/9),5);
 const height=maxRows*13+10;
 const named=links.map(([id,label])=>({label,r:records.find(r=>r.id===id)})).filter(x=>x.r);
 const bank=(list,columns,left)=>list.map((r,i)=>{
   const x=left+(i%columns)*16,y=6+Math.floor(i/columns)*13;
   const cl=r.status==='retired'?'gm-grave':r.status==='scheduled'?'gm-sun':'gm-tbd';
   return <a key={r.id} href={'#record-'+r.id} tabIndex={-1} className={'gm-mark '+cl} style={r.id===current?.id?{color:'#fff'}:undefined} transform={'translate('+x+' '+y+')'}>
    <title>{r.name+' · '+r.scope+' · '+(statuses[r.status]||r.status)}</title>
    <rect width="16" height="13" fill="transparent"/>
    {r.status==='retired'?<path d="M4 10V6a4 4 0 0 1 8 0v4M2.5 10h11M7 6h2" fill="none" stroke="currentColor" strokeWidth="1.15"/>:
     r.status==='scheduled'?<path d="M8 1.2 13 6l-5 5-5-5Z" fill="currentColor"/>:
     <g fill="none" stroke="currentColor" strokeWidth="1.15"><circle cx="8" cy="6" r="4.5"/><path d="M8 3.7v2.5l1.5 1"/></g>}
   </a>;
 });
 return <figure className="grave-map" aria-label="Grave map">
   <figcaption><strong>Plot register</strong><span>{records.length} mapped signals</span></figcaption>
   <svg className="gm-plot" viewBox={'0 0 495 '+height} aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid meet">
     <path d={'M0 2H495 M0 '+(height-2)+'H495 M341 2V'+(height-2)} stroke="#67705a" strokeDasharray="2.5 3.2" fill="none"/>
     {bank(retired,21,1)}{bank(scheduled,9,350)}
   </svg>
   <div className="gm-legend"><span><b className="gm-grave" aria-hidden="true">∩</b> Retired</span><span><b className="gm-sun" aria-hidden="true">◆</b> Scheduled</span><span><b className="gm-tbd" aria-hidden="true">◷</b> No date</span></div>
   <div className="gm-walk" aria-label="Walk the grave map">
     <button type="button" onClick={()=>step(-1)} disabled={records.length<2} aria-label="Previous plot">‹</button>
     <button type="button" onClick={()=>step(1)} disabled={records.length<2} aria-label="Next plot">›</button>
     <span className="gm-selected" aria-live="polite">{current ? (currentIndex+1)+"/"+records.length+" · "+current.name : "No matching plots"}</span>
     {current&&<a href={'#record-'+current.id} aria-label={'Open selected plot: '+current.name}>OPEN ↗</a>}
   </div>
   <div className="gm-links">{named.map(({label,r})=><a key={r.id} href={'#record-'+r.id} aria-label={'Jump to '+r.name+', '+r.scope}><span>{label}</span><span aria-hidden="true">↗</span></a>)}</div>
   <style>{css}</style>
 </figure>;
}

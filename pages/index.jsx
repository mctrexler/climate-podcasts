import React, {useEffect, useMemo, useRef, useState} from 'react';
import {dateInterval, chronologicalCompare, episodeDateLabel} from '../utils/sheetRecords.cjs';
const unique = values => [...new Set(values.filter(Boolean))].sort((a,b)=>a.localeCompare(b));
export default function PodcastEpisodes(){
 const [rows,setRows]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState('');
 const [series,setSeries]=useState([]),[tags,setTags]=useState([]),[search,setSearch]=useState(''),[period,setPeriod]=useState('all'),[max,setMax]=useState(200);
 const [order,setOrder]=useState('newest');
 useEffect(()=>{
  const controller=new AbortController();
  async function load(){try{
   const response=await fetch('/api/episodes',{signal:controller.signal,cache:'no-store'});
   const data=await response.json();if(!response.ok)throw Error(data.error||'Collection unavailable');
   if(!Array.isArray(data.episodes))throw Error('Unexpected collection response');setRows(data.episodes);
  }catch(e){if(e.name!=='AbortError')setError(e.message);}finally{if(!controller.signal.aborted)setLoading(false);}}
  load();return()=>controller.abort();
 },[]);
 const filtered=useMemo(()=>{
  const now=Date.now(),cutoff=now-Number(period)*86400000,q=search.trim().toLowerCase();
  return rows.filter(r=>{
   if(series.length&&!series.includes(r.series))return false;
   if(tags.length&&!r.tags.some(t=>tags.includes(t)))return false;
   if(period!=='all'){const interval=dateInterval(r.date,r.date_precision);if(!interval||interval.end<cutoff||interval.start>now)return false;}
   return !q||[r.title,r.series,r.summary,...r.tags].join(' ').toLowerCase().includes(q);
  }).sort((a,b)=>chronologicalCompare(a,b,order));
 },[rows,series,tags,search,period,order]);
 const limited=max===-1?filtered:filtered.slice(0,max);
 return <main className="p-6 space-y-6 explorer knowledgebase-page">
  <header className="collection-header">
   <p className="eyebrow">A curated collection from the Climatographers</p>
   <div className="collection-title"><img src="/podcast-illustration.svg" width="72" height="72" alt="" /><h1>Climate Podcast Knowledgebase</h1></div>
   <p className="collection-lead">Climate conversations selected for their relevance to a broad audience. Explore how ideas and debates across climate topics evolve over time.</p>
   <details className="collection-about">
    <summary>About the Climatographers and this collection</summary>
    <div className="about-content">
     <p>The Climatographers began working on climate change at the World Resources Institute in 1988, and founded the first U.S.-based climate risk advisory firm in 1991. They launched the Climatographers in 2012 to continue their work on climate risk decision support as well as their work on climate change and climate risk knowledge management. Today, with the help of AI tools, the Climatographers deploy a complex climate knowledge ecosystem to advance climate change decision-making, and to help Team Climate Urgency play better Climate Chess. In addition, they are always looking for ways to leverage their work for the benefit of anyone concerned about or working on climate change. This knowledgebase is one example of that.</p>
     <p><a href="https://climatographer.com">Learn more about the Climatographers</a>.</p>
     <p>The Climatographers listen to a lot of climate podcasts as part of our ongoing tracking of climate risk and our Climate Chess thinking. Many episodes offer limited new insight or speak to a very narrow audience. Here we select the conversations we think will be useful to a relatively broad audience.</p>
     <p>Together, these episodes make it possible to explore how conversations about numerous climate topics are evolving over time: which ideas gain traction, where disagreements persist, and how responses change as new evidence and events emerge.</p>
     <h2>Explore the collection</h2>
     <p>Browse by podcast series or topic, search titles and summaries, and choose newest or oldest first. Select <strong>Read summary</strong> for a substantive overview of an episode’s arguments, examples, and qualifications. To follow a topic over time, select its tag or search for it, then choose <strong>Oldest first</strong>.</p>
     <div className="collection-context">
    <section aria-labelledby="listen-heading">
     <h2 id="listen-heading">Listen on your preferred platform</h2>
     <p>People use different podcast platforms, so we haven’t linked episodes to a single player. Search your preferred app for the series and episode title, using the month and year shown to find the right episode.</p>
    </section>
     </div>
     <p className="collection-note">This is a selective collection, not a comprehensive podcast directory. AI-assisted summaries help you decide what to listen to; the full episodes provide the complete discussion.</p>
    </div>
   </details>
   <div className="updates-panel">
    <div>
     <h2>Know when there's something new to explore</h2>
     <p>Get email updates about new additions to our knowledgebases so you'll know when to visit our <a href="https://linkedin-knowledgebase.vercel.app/">Climate Change on LinkedIn Knowledgebase</a>, our Climate Podcast Knowledgebase, or our <a href="https://climate-books.vercel.app/">Climate Books Knowledgebase</a>.</p>
    </div>
    <a className="updates-cta" href="https://climatographer.optin.com/forms/a4cf10a5-03c1-4779-8f3c-af81d3ebd134" target="_blank" rel="noopener noreferrer">Get email updates<span className="sr-only"> (opens signup form in a new tab)</span></a>
   </div>
  </header>
  <p className="collection-instructions">Browse by podcast series or topic, search the collection, or select a date window. Read the preview on each card, then select <strong>Read summary</strong> for the full summary. Find the episode on your preferred podcast platform using its series, title, month, and year.</p>
  {error&&<p role="alert" className="feed-error">{error}</p>}
  <section aria-label="Collection filters" className="collection-filters grid gap-4 md:grid-cols-3">
   <div><h2 className="filter-label">Podcast series</h2><MultiSelect options={unique(rows.map(r=>r.series))} selected={series} onChange={setSeries} placeholder="All series" /></div>
   <div><h2 className="filter-label">Topics / tags</h2><MultiSelect options={unique(rows.flatMap(r=>r.tags))} selected={tags} onChange={setTags} placeholder="All topics" /></div>
   <div className="search-controls"><label htmlFor="search">Search collection</label><input id="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search titles, summaries, series..." />
   <label htmlFor="period">Date window</label><select id="period" value={period} onChange={e=>setPeriod(e.target.value)}><option value="all">All time</option>{[7,30,90,365].map(n=><option key={n} value={n}>Last {n} days</option>)}</select>
   <label htmlFor="order">Chronological order</label><select id="order" value={order} onChange={e=>setOrder(e.target.value)}><option value="newest">Newest first</option><option value="oldest">Oldest first</option></select>
   <label htmlFor="max">Maximum results</label><select id="max" value={max} onChange={e=>setMax(Number(e.target.value))}>{[100,200,500].map(n=><option key={n} value={n}>{n}</option>)}<option value={-1}>All</option></select>
   <button onClick={()=>{setSeries([]);setTags([]);setSearch('');setPeriod('all');setOrder('newest');setMax(200);}}>Reset filters</button></div>
  </section>
  <p role="status">{loading?'Loading episodes...':`Showing ${limited.length} of ${filtered.length} matching records (${rows.length} published).`}</p>
  {!loading&&!error&&!limited.length&&<p>{rows.length?'No records match these filters.':'No episodes have been published yet.'}</p>}
  <section aria-label="Episodes" className="collection-grid grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{limited.map(r=><EpisodeCard key={r.id} row={r}/>)}</section>
 </main>;
}
function EpisodeCard({row}){
 const ref=useRef(null),trigger=useRef(null),titleId=React.useId();
 function open(){ref.current.showModal();}
 function close(){ref.current.close();}
 return <article className="episode-card collection-card">
  <p className="episode-series">{row.series||row.content_type||'Climate collection'}</p>
  <h2>{row.title}</h2>
  <p className="episode-date">{episodeDateLabel(row.date,row.date_precision)}</p>
  <p className="summary-preview">{row.summary.slice(0,220)}{row.summary.length>220?'…':''}</p>
  <div className="tag-list">{row.tags.map(t=><span key={t}>{t}</span>)}</div>
  <button ref={trigger} className="read-summary" aria-haspopup="dialog" onClick={open}>Read summary<span className="sr-only">: {row.title}</span></button>
  <dialog ref={ref} aria-labelledby={titleId} className="summary-dialog knowledgebase-dialog" onClose={()=>trigger.current?.focus()}>
   <button className="close-dialog" autoFocus onClick={close}>Close</button><p className="episode-series">{row.series}</p><h2 id={titleId}>{row.title}</h2>
   <p className="episode-date">{episodeDateLabel(row.date,row.date_precision)}</p><div className="full-summary">{row.summary}</div>
  </dialog>
 </article>;
}
function MultiSelect({ options, selected, onChange, placeholder }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [tempSelected, setTempSelected] = useState([]);
  const rootRef = useRef(null);

  // Open menu: seed temp state from controlled value
  function openMenu() {
    setTempSelected(selected);
    setOpen(true);
  }

  // Close on outside click & Escape
  useEffect(() => {
    function onDocClick(e) {
      if (!rootRef.current) return;
      if (!rootRef.current.contains(e.target)) setOpen(false);
    }
    function onKey(e) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? options.filter((o) => o.toLowerCase().includes(q)) : options;
  }, [options, query]);

  function toggle(item) {
    const set = new Set(tempSelected);
    set.has(item) ? set.delete(item) : set.add(item);
    setTempSelected(Array.from(set));
  }

  function applyChanges(closeAfter = false) {
    onChange(tempSelected);
    if (closeAfter) setOpen(false);
  }

  function clearAll(closeAfter = false) {
    setTempSelected([]);
    onChange([]);
    if (closeAfter) setOpen(false);
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        className="w-full border rounded px-3 py-2 text-left text-sm flex justify-between"
        onClick={() => (open ? setOpen(false) : openMenu())}
        aria-expanded={open}
      >
        <span>
          {selected.length ? `${selected.length} selected` : <span className="text-gray-400">{placeholder}</span>}
        </span>
        <span className="text-gray-400">▾</span>
      </button>

      {open && (
        <div className="absolute z-10 mt-2 w-full border rounded bg-white shadow p-2">
          <div className="flex items-center gap-2 mb-2">
            <input
              className="w-full border rounded px-2 py-1 text-sm"
              placeholder="Filter…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoFocus
            />
            <button className="text-xs px-2 py-1 border rounded" onClick={() => clearAll(false)}>
              Clear
            </button>
          </div>

          <div className="max-h-48 overflow-auto">
            {filtered.length ? (
              filtered.map((opt) => {
                const isSel = tempSelected.includes(opt);
                return (
                  <label key={opt} className="flex items-center gap-2 px-2 py-1 hover:bg-gray-50 cursor-pointer">
                    <input type="checkbox" checked={isSel} onChange={() => toggle(opt)} />
                    <span>{opt}</span>
                  </label>
                );
              })
            ) : (
              <div className="text-xs text-gray-500 px-2 py-1">No matches</div>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 mt-2">
            <button className="text-xs px-2 py-1 border rounded" onClick={() => applyChanges(false)}>
              Apply
            </button>
            <button className="text-xs px-2 py-1 border rounded bg-gray-50" onClick={() => applyChanges(true)}>
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

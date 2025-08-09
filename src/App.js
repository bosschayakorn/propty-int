import React, { useEffect, useState, useRef } from "react";
import { createClient } from "@supabase/supabase-js";

/* ---------- SUPABASE ---------- */
const supabase = createClient(
  "https://nzjnrlipgvxephqpdigt.supabase.co",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im56am5ybGlwZ3Z4ZXBocXBkaWd0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQ1Mzc2OTAsImV4cCI6MjA3MDExMzY5MH0.ibDFGT6K_6UWx5WLQsfTSRvCN0LQDu209FbX_O4EfPo"
);

/* ---------- UI atoms ---------- */
const ROW_ARMED_OUTLINE = "#2563eb";                 // blue outline for “armed” row
const ROW_HOVER_BG = "rgba(0,0,0,0.06)";             // light grey hover for dashboard rows
const ROW_HOVER_FG = "#111";

const BED_OPTIONS = ["Studio", "1 BR", "2 BR", "3 BR", "4+ BR"];
const TYPE_OPTIONS = ["Condo", "Apartment", "House", "Townhouse", "Serviced Apartment", "Duplex"];

const cellStyle = { padding: "10px 0", fontWeight: 500, textAlign: "center" };
const mainBtn = {
  background: "#ededed", color: "#232323", border: "1.2px solid #ccc", borderRadius: 10,
  padding: "6px 14px", fontWeight: 600, fontSize: 15, cursor: "pointer", transition: "background 0.15s"
};
const pill = (active) => ({
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "7px 14px",
  borderRadius: 999,
  background: active ? "#191919" : "#ededed",
  color: active ? "#fff" : "#232323",
  fontWeight: 600,
  fontSize: 14,
  margin: "0 6px 8px 0",
  cursor: "pointer",
  border: "none",
  transition: "background 0.17s,color 0.17s",
  whiteSpace: "nowrap",
  lineHeight: 1.2,
  maxWidth: "100%",
  overflow: "hidden",
  textOverflow: "ellipsis",
});
const inputStyle = { fontSize: 16, borderRadius: 7, border: "1.2px solid #ececec", padding: "8px 10px", fontWeight: 500, background: "#fafbfc" };
const textareaStyle = { fontSize: 16, borderRadius: 7, border: "1.2px solid #ececec", padding: "8px 10px", fontWeight: 500, background: "#fafbfc", resize: "vertical" };
const labelStyle = { fontSize: 15, fontWeight: 600, marginBottom: 6, display: "block" };

/* ---------- Utils ---------- */
function getAvailability(dateStr) {
  if (!dateStr) return "Unavailable";
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const date = new Date(dateStr); date.setHours(0, 0, 0, 0);
  const diffDays = Math.floor((date - today) / (1000 * 60 * 60 * 24));
  if (diffDays >= -7 && diffDays <= 7) return "Available";
  if (diffDays > 7 && diffDays <= 30) return "Available Soon";
  return "Unavailable";
}
function formatDate(dateStr) {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  if (isNaN(d)) return "—";
  return `${d.getDate()} ${d.toLocaleString("en-US", { month: "short" }).toUpperCase()} ${d.getFullYear()}`;
}
function normalizePics(val) {
  if (!val) return [];
  if (Array.isArray(val)) return val.filter(Boolean);
  if (typeof val === "string") {
    try {
      const parsed = JSON.parse(val);
      if (Array.isArray(parsed)) return parsed.filter(Boolean);
    } catch {}
    return val.split(",").map(s => s.trim()).filter(Boolean);
  }
  return [];
}

/* ---------- Filter dropdown (left aligned) ---------- */
function FilterDropdown({ label, summary, open, onOpen, onClose, panel }) {
  return (
    <div style={{ position: "relative", display: "inline-block", minWidth: 120 }}>
      <button onClick={open ? onClose : onOpen} style={{
        padding: "10px 18px", borderRadius: 13, background: "#fff", border: "1.2px solid #d5d5d5",
        fontWeight: 600, fontSize: 15, boxShadow: "0 1px 8px #0001", cursor: "pointer",
        minWidth: 112, color: "#232323", display: "flex", alignItems: "center", gap: 8,
        justifyContent: "center", textAlign: "center", maxWidth: 220
      }}>
        {label}
        {summary && <span style={{ color: "#ff4747", fontWeight: 600, fontSize: 14, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{summary}</span>}
      </button>
      {open && (
        <div style={{
          position: "absolute",
          top: 50,
          left: 0,
          minWidth: 230, zIndex: 22, background: "#fff", borderRadius: 15, boxShadow: "0 6px 24px #0002", padding: 10
        }}>
          {panel}
        </div>
      )}
    </div>
  );
}

/* ---------- Top-level header (stable type; fixes focus loss) ---------- */
function HeaderBar({
  search, setSearch, fetchListings, setPage,
  showSuggest, setShowSuggest, suggestProjects, suggestLocations,
  hoveredIndex, setHoveredIndex,
  searchWrapRef, searchInputRef, lastPointerDownOutside, setKeepSearchFocus,
  setView, handleLogout, resetToDashboard
}) {
  return (
    <div style={{
      display:"flex", alignItems:"center", gap:24, padding:"26px 60px 22px 60px",
      background:"#fff", borderBottom:"1.5px solid #e5e7eb", position:"sticky", top:0, zIndex:2,
      maxWidth:1700, margin:"auto"
    }}>
      <span
        onClick={resetToDashboard}
        style={{ fontWeight:800, fontSize:32, letterSpacing:"0.04em", color:"#191919", marginRight:20, cursor:"pointer", userSelect:"none" }}
        title="Go to Dashboard"
      >PROPTY.</span>

      {/* Searchbar */}
      <div
        ref={searchWrapRef}
        style={{
          display:"flex", alignItems:"center", background:"#fff",
          borderRadius:24, border:"1.5px solid #ececec", padding:"2px 20px",
          flex:"1 1 500px", minWidth:400, maxWidth:750, position:"relative"
        }}
        onClick={() => { setKeepSearchFocus(true); searchInputRef.current?.focus(); }}
      >
        <input
          ref={searchInputRef}
          type="text"
          placeholder="Project or Location"
          style={{ border:"none", background:"transparent", fontSize:18, outline:"none", padding:"13px 0", width:"100%", fontWeight:500, color:"#222" }}
          value={search}
          onFocus={() => { setKeepSearchFocus(true); setShowSuggest(true); }}
          onBlur={(e) => {
            if (!lastPointerDownOutside.current) {
              e.preventDefault();
              requestAnimationFrame(() => searchInputRef.current?.focus({ preventScroll:true }));
            } else {
              setKeepSearchFocus(false);
            }
          }}
          onChange={e => {
            setKeepSearchFocus(true);
            setSearch(e.target.value);
            setPage(1);
            setShowSuggest(true);
          }}
          autoComplete="off"
          onKeyDown={e => {
            if (e.key === "Enter") {
              e.preventDefault();
              setShowSuggest(false);
              setPage(1);
              fetchListings();
            }
          }}
        />
        <button
          tabIndex={-1}
          onMouseDown={(e)=>e.preventDefault()} // don’t steal focus
          style={{ background:"#191919", color:"#fff", fontWeight:600, fontSize:16, border:"none", borderRadius:17, padding:"8px 22px", marginLeft:10, cursor:"pointer" }}
          onClick={() => { setShowSuggest(false); setPage(1); fetchListings(); }}
        >Search</button>

        {/* Suggestions */}
        {showSuggest && (suggestProjects.length || suggestLocations.length) ? (
          <div style={{
            position:"absolute", left:0, top:47, width:"100%", background:"#fff", borderRadius:13,
            boxShadow:"0 6px 24px #1112", zIndex:9, fontSize:16, overflow:"hidden"
          }}>
            {suggestProjects.map((s,i)=>(
              <div key={`p-${s}`}
                   style={{ padding:"10px 18px", cursor:"pointer", borderBottom:"1px solid #f3f3f3",
                            color: hoveredIndex===i? "#fff" : "#191919", backgroundColor: hoveredIndex===i? "#232323" : "transparent" }}
                   onMouseEnter={()=>setHoveredIndex(i)} onMouseLeave={()=>setHoveredIndex(-1)}
                   onMouseDown={(e)=>{ e.preventDefault(); setSearch(s); setPage(1); setShowSuggest(false); }}>
                {s}
              </div>
            ))}
            {suggestLocations.length>0 && (
              <>
                <div style={{ padding:"6px 18px", background:"#f6f6f6", fontWeight:700, fontSize:12, color:"#666" }}>LOCATIONS</div>
                {suggestLocations.map((loc,j)=>(
                  <div key={`l-${loc}-${j}`}
                       style={{ padding:"10px 18px", cursor:"pointer", borderBottom:"1px solid #f3f3f3", background:"#fafafa" }}
                       onMouseDown={(e)=>{ e.preventDefault(); setSearch(loc); setPage(1); setShowSuggest(false); }}>
                    {loc}
                  </div>
                ))}
              </>
            )}
          </div>
        ) : null}
      </div>

      {/* Right nav */}
      <div style={{ display:"flex", gap:28, alignItems:"center", marginLeft:"auto" }}>
        <a href="#" onClick={e=>{e.preventDefault(); setView("add");}} style={{ fontWeight:600, fontSize:18, color:"#191919", textDecoration:"none" }}>Add Listing</a>
        <a href="#" onClick={e=>{e.preventDefault(); setView("profile");}} style={{ fontWeight:400, fontSize:18, color:"#737373", textDecoration:"none" }}>Profile</a>
        <button onClick={handleLogout}
                style={{ background:"#fff", border:"1.4px solid #191919", color:"#191919", borderRadius:14, padding:"8px 28px", fontWeight:600, fontSize:17, cursor:"pointer" }}>
          Log Out
        </button>
      </div>
    </div>
  );
}
/* ---------- App ---------- */
export default function App() {
  /* state */
  const [search, setSearch] = useState("");
  const [suggestProjects, setSuggestProjects] = useState([]);
  const [suggestLocations, setSuggestLocations] = useState([]);
  const [showSuggest, setShowSuggest] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState(-1);

  const [beds, setBeds] = useState([]);
  const [types, setTypes] = useState([]);
  const [size, setSize] = useState({ min: "", max: "" });
  const [floor, setFloor] = useState({ min: "", max: "" });
  const [pet, setPet] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  const [openDropdown, setOpenDropdown] = useState("");
  const dropdownRef = useRef();
  const searchWrapRef = useRef();
  const searchInputRef = useRef();

  // focus lock for search input
  const [keepSearchFocus, setKeepSearchFocus] = useState(false);
  const lastPointerDownOutside = useRef(false);

  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const PAGE_SIZE = 18;

  const [view, setView] = useState("main");
  const [detailItem, setDetailItem] = useState(null);

  /* two-click to open detail */
  const [armedRow, setArmedRow] = useState(null);
  const ARM_RESET_MS = 2000;

  /* keep focus if requested */
  useEffect(() => {
    if (keepSearchFocus) {
      requestAnimationFrame(() => searchInputRef.current?.focus({ preventScroll: true }));
    }
  }, [keepSearchFocus, search]);

  /* reset everything */
  const resetToDashboard = () => {
    setBeds([]); setTypes([]); setSize({ min: "", max: "" }); setFloor({ min: "", max: "" });
    setPet(""); setMinPrice(""); setMaxPrice(""); setSearch("");
    setOpenDropdown(""); setDetailItem(null); setPage(1); setView("main");
    setTimeout(fetchListings, 0);
  };

  /* search suggestions */
  useEffect(() => {
    const q = search.trim();
    if (!q) { setSuggestProjects([]); setSuggestLocations([]); return; }
    let active = true;
    supabase
      .from("listings")
      .select("Project, Location")
      .or(`Project.ilike.%${q}%,Location.ilike.%${q}%`)
      .then(({ data }) => {
        if (!active) return;
        const p = new Set(), l = new Set();
        (data || []).forEach(r => {
          if (r.Project) p.add(r.Project);
          if (r.Location) l.add(r.Location);
          if (r.Location && r.Location.toLowerCase().includes(q.toLowerCase()) && r.Project) p.add(r.Project);
        });
        setSuggestProjects(Array.from(p));
        setSuggestLocations(Array.from(l));
      });
    return () => { active = false; };
  }, [search]);

  /* fetch listings */
  useEffect(() => { fetchListings(); }, [search, beds, types, size, floor, pet, minPrice, maxPrice, page]);
  async function fetchListings() {
    setLoading(true);
    let q = supabase.from("listings").select("*");
    const s = search.trim();
    if (s) q = q.or(`Project.ilike.%${s}%,Location.ilike.%${s}%`);
    if (beds.length) q = q.in("Bed", beds.map(b => b.replace(" BR","")));
    if (types.length) q = q.in("Room Type", types);
    if (size.min) q = q.gte("Size", Number(size.min));
    if (size.max) q = q.lte("Size", Number(size.max));
    if (floor.min) q = q.gte("Floor", Number(floor.min));
    if (floor.max) q = q.lte("Floor", Number(floor.max));
    if (pet) q = q.eq("Pet Friendly", pet === "Yes");
    if (minPrice) q = q.gte("Rental Price", Number(minPrice));
    if (maxPrice) q = q.lte("Rental Price", Number(maxPrice));

    const { data, error } = await q;
    if (error) { console.error(error); setListings([]); setTotalCount(0); setLoading(false); return; }

    const sorted = (data || [])
      .map(it => ({ ...it, PictureUrls: normalizePics(it.PictureUrls), __avail: getAvailability(it["Next Available Date"]) }))
      .sort((a,b) => {
        const ord = { "Available":0, "Available Soon":1, "Unavailable":2 };
        if (ord[a.__avail] !== ord[b.__avail]) return ord[a.__avail]-ord[b.__avail];
        return (b.id||0)-(a.id||0);
      });

    setTotalCount(sorted.length);
    const start = (page-1)*PAGE_SIZE, end = start+PAGE_SIZE;
    setListings(sorted.slice(start,end));
    setLoading(false);
  }

  /* global outside-click to close dropdowns & suggestions instantly, keep focus logic */
  useEffect(() => {
    function onPointerDown(e){
      const inSearch = !!(searchWrapRef.current && searchWrapRef.current.contains(e.target));
      lastPointerDownOutside.current = !inSearch;
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setOpenDropdown("");
      if (!inSearch) { setShowSuggest(false); setKeepSearchFocus(false); }
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  async function handleLogout() {
    try { await supabase.auth.signOut(); } catch {}
    setView("login");
  }

  /* ---------- FilterBar (instant close; blank background also closes) ---------- */
  function FilterBar() {
    return (
      <div
        className="filterbar-bg"
        ref={dropdownRef}
        onMouseDown={(e)=>{ if (e.target === e.currentTarget) setOpenDropdown(""); }}
        style={{ display:"flex", gap:12, justifyContent:"flex-start", alignItems:"center",
                 padding:"22px 60px 16px 60px", background:"#fff", borderBottom:"1.2px solid #ececec",
                 maxWidth:1700, margin:"auto", position:"relative", textAlign:"left", flexWrap:"wrap" }}
      >
        <FilterDropdown
          label="Price Range"
          open={openDropdown==="price"}
          onOpen={()=>setOpenDropdown("price")}
          onClose={()=>setOpenDropdown("")}
          panel={
            <div style={{ display:"flex", alignItems:"flex-end", gap:10 }}>
              <div>
                <label style={{ ...labelStyle, marginBottom:2, fontWeight:500, fontSize:14 }}>Min</label>
                <input type="number" placeholder="0" value={minPrice} onChange={e=>{setMinPrice(e.target.value); setPage(1);}} style={{ ...inputStyle, width:100, fontSize:14 }} />
              </div>
              <div>
                <label style={{ ...labelStyle, marginBottom:2, fontWeight:500, fontSize:14 }}>Max</label>
                <input type="number" placeholder="10,000,000" value={maxPrice} onChange={e=>{setMaxPrice(e.target.value); setPage(1);}} style={{ ...inputStyle, width:120, fontSize:14 }} />
              </div>
              <button onClick={()=>setOpenDropdown("")}
                      style={{ borderRadius:24, border:"none", background:"#191919", color:"#fff", fontWeight:600, padding:"8px 18px", fontSize:14, cursor:"pointer" }}>
                Apply
              </button>
            </div>
          }
        />
        <FilterDropdown
          label="Beds"
          open={openDropdown==="beds"}
          onOpen={()=>setOpenDropdown("beds")}
          onClose={()=>setOpenDropdown("")}
          summary={beds.length?beds.join(", "):""}
          panel={
            <div style={{ display:"grid", gridTemplateColumns:"repeat(3,minmax(0,1fr))", gap:8, padding:"6px 2px", minWidth:260 }}>
              {BED_OPTIONS.map(b=>(
                <button key={b} style={pill(beds.includes(b))}
                        onClick={()=>{ setBeds(beds.includes(b)?beds.filter(x=>x!==b):[...beds,b]); setPage(1); }}>
                  {b}
                </button>
              ))}
            </div>
          }
        />
        <FilterDropdown
          label="Property Type"
          open={openDropdown==="type"}
          onOpen={()=>setOpenDropdown("type")}
          onClose={()=>setOpenDropdown("")}
          summary={types.length?types.join(", "):""}
          panel={
            <div style={{ display:"grid", gridTemplateColumns:"repeat(2,minmax(0,1fr))", gap:8, padding:"6px 2px", minWidth:320, maxWidth:360 }}>
              {TYPE_OPTIONS.map(t=>(
                <button
                  key={t}
                  title={t}
                  aria-label={t}
                  style={{ ...pill(types.includes(t)), width:"100%" }}   // width makes ellipsis work cleanly
                  onClick={()=>{ setTypes(types.includes(t)?types.filter(x=>x!==t):[...types,t]); setPage(1); }}
                >
                  {t}
                </button>
              ))}
            </div>
          }
        />
        <FilterDropdown
          label="More"
          open={openDropdown==="more"}
          onOpen={()=>setOpenDropdown("more")}
          onClose={()=>setOpenDropdown("")}
          summary={[
            size.min||size.max ? `Size ${size.min||""}-${size.max||""}`:"",
            floor.min||floor.max ? `Floor ${floor.min||""}-${floor.max||""}`:"",
            pet ? `Pet: ${pet}`:""
          ].filter(Boolean).join(", ")}
          panel={
            <div style={{ minWidth:220 }}>
              <div style={{ fontWeight:700, fontSize:15, marginBottom:7 }}>Size (SQM)</div>
              <div style={{ display:"flex", gap:8, marginBottom:9 }}>
                <input type="number" min={0} placeholder="Min" value={size.min} onChange={e=>{setSize(s=>({...s,min:e.target.value})); setPage(1);}} style={{ ...inputStyle, fontSize:14, width:90 }} />
                <input type="number" min={0} placeholder="Max" value={size.max} onChange={e=>{setSize(s=>({...s,max:e.target.value})); setPage(1);}} style={{ ...inputStyle, fontSize:14, width:90 }} />
              </div>
              <div style={{ fontWeight:700, fontSize:15, marginBottom:7 }}>Floor</div>
              <div style={{ display:"flex", gap:8, marginBottom:9 }}>
                <input type="number" min={0} placeholder="Min" value={floor.min} onChange={e=>{setFloor(f=>({...f,min:e.target.value})); setPage(1);}} style={{ ...inputStyle, fontSize:14, width:90 }} />
                <input type="number" min={0} placeholder="Max" value={floor.max} onChange={e=>{setFloor(f=>({...f,max:e.target.value})); setPage(1);}} style={{ ...inputStyle, fontSize:14, width:90 }} />
              </div>
              <div style={{ fontWeight:700, fontSize:15, marginBottom:7 }}>Pet Friendly</div>
              <div style={{ display:"flex", gap:10, marginBottom:9 }}>
                <button style={pill(pet==="Yes")} onClick={()=>{ setPet(pet==="Yes"?"":"Yes"); setPage(1); }}>Yes</button>
                <button style={pill(pet==="No")} onClick={()=>{ setPet(pet==="No"?"":"No"); setPage(1); }}>No</button>
                <button style={pill(pet==="")} onClick={()=>{ setPet(""); setPage(1); }}>Any</button>
              </div>
            </div>
          }
        />
        <button
          style={{ background:"linear-gradient(180deg,#ffffff 0%,#f5f5f5 100%)", color:"#1f2937", fontWeight:700, fontSize:15,
                   borderRadius:999, border:"1px solid #e5e7eb", padding:"9px 18px", letterSpacing:".01em", boxShadow:"0 4px 14px rgba(0,0,0,.06)", cursor:"pointer", marginLeft:6 }}
          onClick={resetToDashboard}
        >
          Clear Filter
        </button>
      </div>
    );
  }

  /* ---- Views ---- */
  if (view==="login") return <LoginForm onLogin={()=>setView("main")} />;
  if (view==="add") return <AddListingPage goBack={()=>setView("main")} refresh={fetchListings} Header={()=>
    <HeaderBar
      search={search}
      setSearch={setSearch}
      fetchListings={fetchListings}
      setPage={setPage}
      showSuggest={showSuggest}
      setShowSuggest={setShowSuggest}
      suggestProjects={suggestProjects}
      suggestLocations={suggestLocations}
      hoveredIndex={hoveredIndex}
      setHoveredIndex={setHoveredIndex}
      searchWrapRef={searchWrapRef}
      searchInputRef={searchInputRef}
      lastPointerDownOutside={lastPointerDownOutside}
      setKeepSearchFocus={setKeepSearchFocus}
      setView={setView}
      handleLogout={handleLogout}
      resetToDashboard={resetToDashboard}
    />
  } FilterbarEl={<FilterBar/>} />;
  if (view==="profile") return <Profile goBack={()=>setView("main")} />;
  if (detailItem) return <ListingDetailPage item={detailItem} goBack={()=>setDetailItem(null)} Header={()=>
    <HeaderBar
      search={search}
      setSearch={setSearch}
      fetchListings={fetchListings}
      setPage={setPage}
      showSuggest={showSuggest}
      setShowSuggest={setShowSuggest}
      suggestProjects={suggestProjects}
      suggestLocations={suggestLocations}
      hoveredIndex={hoveredIndex}
      setHoveredIndex={setHoveredIndex}
      searchWrapRef={searchWrapRef}
      searchInputRef={searchInputRef}
      lastPointerDownOutside={lastPointerDownOutside}
      setKeepSearchFocus={setKeepSearchFocus}
      setView={setView}
      handleLogout={handleLogout}
      resetToDashboard={resetToDashboard}
    />
  } />;

  /* ---- Dashboard ---- */
  return (
    <div style={{ minHeight:"100vh", fontFamily:"'Inter','SF Pro Display','Prompt',sans-serif", background:"#fff", color:"#222" }}>
      <HeaderBar
        search={search}
        setSearch={setSearch}
        fetchListings={fetchListings}
        setPage={setPage}
        showSuggest={showSuggest}
        setShowSuggest={setShowSuggest}
        suggestProjects={suggestProjects}
        suggestLocations={suggestLocations}
        hoveredIndex={hoveredIndex}
        setHoveredIndex={setHoveredIndex}
        searchWrapRef={searchWrapRef}
        searchInputRef={searchInputRef}
        lastPointerDownOutside={lastPointerDownOutside}
        setKeepSearchFocus={setKeepSearchFocus}
        setView={setView}
        handleLogout={handleLogout}
        resetToDashboard={resetToDashboard}
      />
      <FilterBar />

      <div style={{ margin:"0 auto", marginTop:30, borderRadius:22, maxWidth:1700, minWidth:1100,
                    boxShadow:"0 6px 36px #00000012", padding:"28px 10px 35px 10px", background:"#fff" }}>
        <table style={{ width:"100%", borderCollapse:"collapse", minWidth:1200, fontSize:16 }}>
          <thead>
            <tr style={{ color:"#111", fontWeight:800, fontSize:15, background:"#f7f7f7", letterSpacing:".02em", borderBottom:"2px solid #ececec" }}>
              <th style={{ ...cellStyle, minWidth:150, width:190 }}>Picture</th>
              <th style={cellStyle}>Project</th>
              <th style={cellStyle}>Bed</th>
              <th style={cellStyle}>Bath</th>
              <th style={cellStyle}>Size</th>
              <th style={cellStyle}>Floor</th>
              <th style={cellStyle}>Rental Price</th>
              <th style={cellStyle}>Selling Price</th>
              <th style={cellStyle}>Availability</th>
              <th style={cellStyle}>Next Available Date</th>
            </tr>
          </thead>
          <tbody>
            {loading && <tr><td colSpan={10} style={{ padding:28, textAlign:"center", color:"#888" }}>Loading...</td></tr>}
            {!loading && listings.length===0 &&
              <tr><td colSpan={10} style={{ padding:28, textAlign:"center", color:"#aaa" }}>No listings found.</td></tr>
            }
            {listings.map((item,i)=>{
              const armed = armedRow===item.id;
              return (
                <tr
                  key={item.id||i}
                  style={{
                    background:"#fff",
                    color:"#232323",
                    borderBottom:"1.2px solid #ececec",
                    fontSize:16, textAlign:"center", height:66, cursor:"pointer",
                    outline: armed ? `2px solid ${ROW_ARMED_OUTLINE}` : "none",
                    outlineOffset: armed ? "-2px" : "0"
                  }}
                  onMouseEnter={e=>{ e.currentTarget.style.background = ROW_HOVER_BG; e.currentTarget.style.color = ROW_HOVER_FG; }}
                  onMouseLeave={e=>{ e.currentTarget.style.background = "#fff"; e.currentTarget.style.color = "#232323"; }}
                  onClick={()=>{
                    if (armedRow===item.id) { setArmedRow(null); setDetailItem(item); }
                    else {
                      setArmedRow(item.id);
                      setTimeout(()=>setArmedRow(prev=>prev===item.id?null:prev), ARM_RESET_MS);
                    }
                  }}
                >
                  <td style={{ ...cellStyle, minWidth:150, width:190 }}>
                    <div style={{ width:170, height:102, background:"#f4f4f5", borderRadius:13, margin:"auto", boxShadow:"0 2px 6px #ededed",
                                   display:"flex", alignItems:"center", justifyContent:"center", overflow:"hidden", position:"relative" }}>
                      {item.PictureUrls?.length ? <SlideshowBox urls={item.PictureUrls} onClick={()=>setDetailItem(item)} /> : <span style={{ color:"#ccc", fontSize:36 }}>🖼️</span>}
                    </div>
                  </td>
                  <td style={cellStyle}>{item.Project || "-"}</td>
                  <td style={cellStyle}>{item.Bed ?? "-"}</td>
                  <td style={cellStyle}>{item.Bath ?? "-"}</td>
                  <td style={cellStyle}>{item.Size ?? "-"}</td>
                  <td style={cellStyle}>{item.Floor ?? "-"}</td>
                  <td style={cellStyle}>{item["Rental Price"] ? (+item["Rental Price"]).toLocaleString() : "-"}</td>
                  <td style={cellStyle}>{item["Selling Price"] ? (+item["Selling Price"]).toLocaleString() : "—"}</td>
                  <td style={cellStyle}>{getAvailability(item["Next Available Date"])}</td>
                  <td style={cellStyle}>{formatDate(item["Next Available Date"])}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <Pagination page={page} setPage={setPage} totalCount={totalCount} PAGE_SIZE={PAGE_SIZE} />
      </div>
    </div>
  );
}

/* ---------- Slideshow thumbnail (table cell) ---------- */
function SlideshowBox({ urls, onClick }) {
  const [idx, setIdx] = useState(0);
  useEffect(()=>{ setIdx(0); },[urls]);
  if (!urls?.length) return null;
  return (
    <div style={{ width:158, height:94, position:"relative", borderRadius:11, overflow:"hidden", cursor:"pointer" }}
         onClick={e=>{ e.stopPropagation(); onClick && onClick(idx); }}>
      {/* Fill frame perfectly */}
      <img src={urls[idx]} alt="" style={{ width:"100%", height:"100%", borderRadius:11, objectFit:"cover" }} draggable />
      {urls.length>1 && (
        <>
          <button onClick={e=>{ e.stopPropagation(); setIdx(i=>i===0?urls.length-1:i-1); }}
                  style={{ position:"absolute", left:2, top:"50%", transform:"translateY(-50%)", fontSize:19, color:"#fff",
                           background:"rgba(0,0,0,.28)", border:"none", borderRadius:"50%", width:22, height:22, cursor:"pointer", zIndex:12, padding:0 }}>‹</button>
          <button onClick={e=>{ e.stopPropagation(); setIdx(i=>i===urls.length-1?0:i+1); }}
                  style={{ position:"absolute", right:2, top:"50%", transform:"translateY(-50%)", fontSize:19, color:"#fff",
                           background:"rgba(0,0,0,.28)", border:"none", borderRadius:"50%", width:22, height:22, cursor:"pointer", zIndex:12, padding:0 }}>›</button>
          <div style={{ position:"absolute", bottom:3, right:10, color:"#fff", fontSize:12, background:"rgba(0,0,0,.18)", borderRadius:5, padding:"1px 8px", fontWeight:700 }}>
            {idx+1}/{urls.length}
          </div>
        </>
      )}
    </div>
  );
}
/* ---------- Detail page with lightbox + Edit modal + contact reveal + swipe/keyboard back ---------- */
function ListingDetailPage({ item, goBack, Header }) {
  const [currentItem, setCurrentItem] = useState(item);
  const [idx, setIdx] = useState(0);
  const [showContact, setShowContact] = useState(false);
  const [contact, setContact] = useState(null);
  const [lightbox, setLightbox] = useState(false);
  const [editing, setEditing] = useState(false);

  const urls = normalizePics(currentItem?.PictureUrls);
  const prev = ()=>setIdx(i=>i===0?urls.length-1:i-1);
  const next = ()=>setIdx(i=>i===urls.length-1?0:i+1);

  // Touch swipe to go back (mobile, left-edge)
  const touchStartX = useRef(null);
  const EDGE = 24; // px
  const SWIPE = 80;
  function onTouchStart(e){
    const x = e.touches?.[0]?.clientX ?? 0;
    touchStartX.current = x < EDGE ? x : null;
  }
  function onTouchEnd(e){
    if (touchStartX.current == null) return;
    const x = e.changedTouches?.[0]?.clientX ?? 0;
    if (x - touchStartX.current > SWIPE) handleBack();
    touchStartX.current = null;
  }

  // Keyboard + history back (laptop / trackpad swipe)
  useEffect(()=>{
    const state = { detailOpen: true, id: currentItem?.id };
    window.history.pushState(state, "");
    const onPop = () => handleBack(true);
    const onKey = (e) => {
      const tag = (e.target && e.target.tagName) || "";
      const inInput = /INPUT|TEXTAREA|SELECT/.test(tag);
      if (inInput) return;
      if (e.key === "Escape" || (e.altKey && e.key === "ArrowLeft") || (e.metaKey && e.key === "[")) {
        e.preventDefault();
        handleBack();
      }
    };
    window.addEventListener("popstate", onPop);
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("popstate", onPop); window.removeEventListener("keydown", onKey); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleBack(fromPop=false){
    goBack();
    if (!fromPop) {
      if (window.history.state && window.history.state.detailOpen) {
        window.history.back();
      }
    }
  }

  async function revealContact() {
    if (showContact) { setShowContact(false); return; }
    setShowContact(true);
    if (!contact) {
      const { data } = await supabase
        .from("listings")
        .select('id, "Owner\'s Name", "Phone no", "Line/Whatsapp", "Unit no", Remark')
        .eq("id", currentItem.id)
        .single();
      setContact(data || {});
    }
  }

  async function reloadItem() {
    const { data } = await supabase.from("listings").select("*").eq("id", currentItem.id).single();
    if (data) {
      const fixed = { ...data, PictureUrls: normalizePics(data.PictureUrls) };
      setCurrentItem(fixed);
      setContact(null);
    }
  }

  return (
    <div style={{ minHeight:"100vh", background:"#fff" }} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      <Header />
      <div style={{ maxWidth:1100, margin:"28px auto 60px", padding:"0 24px" }}>
        <button onClick={handleBack} style={{ background:"#fff", border:"1.2px solid #d1d5db", borderRadius:12, fontWeight:600, fontSize:16, padding:"8px 18px", marginBottom:18, cursor:"pointer" }}>← Back</button>

        <div style={{ width:"100%", borderRadius:16, overflow:"hidden", background:"#f3f4f6", display:"flex", alignItems:"center", justifyContent:"center", minHeight:360, marginBottom:24, position:"relative" }}>
          {urls.length ? (
            <>
              <img src={urls[idx]} alt="" style={{ width:"100%", maxHeight:560, objectFit:"cover", cursor:"zoom-in" }}
                   draggable onClick={()=>setLightbox(true)} />
              {urls.length>1 && (
                <>
                  <button onClick={prev} style={{ position:"absolute", left:10, top:"50%", transform:"translateY(-50%)", fontSize:36, color:"#fff",
                                                   background:"rgba(0,0,0,.25)", border:"none", borderRadius:"50%", width:40, height:40, cursor:"pointer" }}>‹</button>
                  <button onClick={next} style={{ position:"absolute", right:10, top:"50%", transform:"translateY(-50%)", fontSize:36, color:"#fff",
                                                  background:"rgba(0,0,0,.25)", border:"none", borderRadius:"50%", width:40, height:40, cursor:"pointer" }}>›</button>
                  <div style={{ position:"absolute", bottom:10, left:0, right:0, textAlign:"center", color:"#fff", fontSize:16, background:"rgba(0,0,0,.2)", borderRadius:8, padding:"3px 10px", fontWeight:700, width:90, margin:"0 auto" }}>
                    {idx+1}/{urls.length}
                  </div>
                </>
              )}
            </>
          ) : <div style={{ color:"#9ca3af", fontSize:40, padding:40 }}>No pictures</div>}
        </div>

        <div style={{ display:"grid", gridTemplateColumns:"1.2fr 1fr", gap:26 }}>
          <div>
            <h1 style={{ fontWeight:800, fontSize:30, margin:"0 0 8px" }}>{currentItem?.Project || "—"}</h1>
            <div style={{ color:"#6b7280", fontSize:16, marginBottom:20 }}>
              {getAvailability(currentItem?.["Next Available Date"])} • {formatDate(currentItem?.["Next Available Date"])}
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(2,minmax(0,1fr))", gap:12, fontSize:16 }}>
              <DetailRow label="Bed" value={currentItem?.Bed} />
              <DetailRow label="Bath" value={currentItem?.Bath} />
              <DetailRow label="Size (sqm)" value={currentItem?.Size} />
              <DetailRow label="Floor" value={currentItem?.Floor} />
              <DetailRow label="Rental Price" value={currentItem?.["Rental Price"] ? (+currentItem["Rental Price"]).toLocaleString() : "—"} />
              <DetailRow label="Selling Price" value={currentItem?.["Selling Price"] ? (+currentItem["Selling Price"]).toLocaleString() : "—"} />
              <DetailRow label="Unit no" value={currentItem?.["Unit no"]} />
              <DetailRow label="Type" value={currentItem?.["Room Type"]} />
              <DetailRow label="Location" value={currentItem?.["Location"]} />
            </div>
            <div style={{ marginTop:16 }}>
              <div style={{ fontWeight:700, marginBottom:6 }}>Remark</div>
              <div style={{ border:"1px solid #e5e7eb", borderRadius:10, padding:12, background:"#fafafa" }}>
                {currentItem?.Remark || "—"}
              </div>
            </div>
          </div>

          <div style={{ border:"1px solid #e5e7eb", borderRadius:16, padding:18, height:"fit-content", position:"relative" }}>
            {/* Edit button in Contact card header (top-right) */}
            <button
              onClick={()=>setEditing(true)}
              style={{ position:"absolute", top:14, right:14, background:"#fff", color:"#111", borderRadius:10, border:"1px solid #e5e7eb", fontWeight:700, padding:"8px 14px", cursor:"pointer" }}
            >
              Edit
            </button>

            <div style={{ fontWeight:800, fontSize:18, marginBottom:10, paddingRight:70 }}>Contact</div>
            <div style={{ display:"flex", gap:10, flexWrap:"wrap" }}>
              <button onClick={revealContact}
                      style={{ background:"#191919", color:"#fff", border:"none", borderRadius:10, padding:"10px 18px", fontWeight:700, cursor:"pointer" }}>
                {showContact ? "Hide Contact" : "Reveal Contact"}
              </button>
            </div>
            {showContact && (
              <div style={{ marginTop:12, fontSize:15, lineHeight:1.6 }}>
                <div>Owner's Name: <b>{contact?.["Owner's Name"] || "-"}</b></div>
                <div>Phone no: <b>{contact?.["Phone no"] || "-"}</b></div>
                <div>Line/Whatsapp: <b>{contact?.["Line/Whatsapp"] || "-"}</b></div>
                <div>Unit no: <b>{contact?.["Unit no"] || "-"}</b></div>
                <div>Remark: <b>{contact?.Remark || "-"}</b></div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Lightbox */}
      {lightbox && urls.length>0 && (
        <div onClick={()=>setLightbox(false)}
             style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.6)", zIndex:299, display:"flex", alignItems:"center", justifyContent:"center" }}>
          <div onClick={e=>e.stopPropagation()}
               style={{ background:"rgba(255,255,255,.06)", borderRadius:12, boxShadow:"0 8px 36px #0006", padding:30, maxWidth:"88vw", maxHeight:"90vh", position:"relative", display:"flex", alignItems:"center", justifyContent:"center" }}>
            <button onClick={()=>setIdx(i=>i===0?urls.length-1:i-1)}
                    style={{ position:"absolute", left:6, top:"50%", transform:"translateY(-50%)", fontSize:32, color:"#fff", background:"none", border:"none", cursor:"pointer", zIndex:12 }}>‹</button>
            <img src={urls[idx]} alt="" style={{ maxWidth:"76vw", maxHeight:"76vh", borderRadius:11, boxShadow:"0 8px 22px #1117" }} draggable />
            <button onClick={()=>setIdx(i=>i===urls.length-1?0:i+1)}
                    style={{ position:"absolute", right:6, top:"50%", transform:"translateY(-50%)", fontSize:32, color:"#fff", background:"none", border:"none", cursor:"pointer", zIndex:12 }}>›</button>
            <div style={{ position:"absolute", bottom:13, left:0, right:0, textAlign:"center", color:"#fff", fontSize:17, background:"rgba(0,0,0,.14)", borderRadius:8, padding:"2px 13px", fontWeight:700 }}>
              {idx+1} / {urls.length}
            </div>
            <button onClick={()=>setLightbox(false)}
                    style={{ position:"absolute", top:8, right:14, color:"#fff", background:"none", border:"none", fontSize:28, cursor:"pointer", fontWeight:900 }}>×</button>
          </div>
        </div>
      )}

      {/* EDIT MODAL (smaller, fixed footer; Save on the LEFT) */}
      {editing && (
        <EditListingPage
          item={currentItem}
          onClose={()=>setEditing(false)}
          onSaved={async ()=>{ await reloadItem(); setEditing(false); }}
        />
      )}
    </div>
  );
}
function DetailRow({ label, value }) {
  return (
    <div style={{ display:"flex", gap:8 }}>
      <div style={{ width:160, color:"#6b7280" }}>{label}:</div>
      <div style={{ fontWeight:600 }}>{value ?? "—"}</div>
    </div>
  );
}

/* ---------- Pagination ---------- */
function Pagination({ page, setPage, totalCount, PAGE_SIZE }) {
  const pageCount = Math.ceil(totalCount / PAGE_SIZE);
  if (pageCount<=1) return null;
  function getPages(){
    const max = pageCount, current = page, delta = 2;
    const range=[], out=[]; let l;
    for (let i=1;i<=max;i++){ if (i===1||i===max||(i>=current-delta&&i<=current+delta)) range.push(i); }
    for (let i of range){ if (l){ if (i-l===2) out.push(l+1); else if (i-l!==1) out.push("..."); } out.push(i); l=i; }
    return out;
  }
  const pages = getPages();
  return (
    <div style={{ display:"flex", justifyContent:"center", alignItems:"center", gap:12, margin:"30px 0 0 0" }}>
      <button onClick={()=>setPage(1)} disabled={page===1} style={mainBtn}>&lt;&lt;</button>
      <button onClick={()=>setPage(p=>Math.max(1,p-1))} disabled={page===1} style={mainBtn}>&lt;</button>
      {pages.map((p,i)=>(
        <button key={i} disabled={p==="..."}
                style={{ ...mainBtn, background:p===page?"#191919":"#ededed", color:p===page?"#fff":"#232323", fontWeight:700, padding:"5px 13px", minWidth:34, opacity:p==="..."?0.7:1, cursor:p==="..."?"default":"pointer" }}
                onClick={()=> typeof p==="number" && setPage(p)}>
          {p}
        </button>
      ))}
      <button onClick={()=>setPage(p=>Math.min(pageCount,p+1))} disabled={page===pageCount} style={mainBtn}>&gt;</button>
      <button onClick={()=>setPage(pageCount)} disabled={page===pageCount} style={mainBtn}>&gt;&gt;</button>
    </div>
  );
}

/* ---------- Add Listing (compact + sticky footer) ---------- */
function AddListingPage({ goBack, refresh, Header, FilterbarEl }) {
  const [form, setForm] = useState({
    Project:"", Bed:"", Bath:"", Size:"", Floor:"",
    "Rental Price":"", "Selling Price":"", "Next Available Date":"",
    "Owner's Name":"", "Phone no":"", "Line/Whatsapp":"", "Unit no":"", Remark:"", PictureUrls:[]
  });
  const [saving, setSaving] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef();

  const onChange = e => setForm(f=>({ ...f, [e.target.name]: e.target.value }));

  function handleImageUpload(e){
    const files = e.target.files; if (!files?.length) return;
    if (files.length>10) { alert("Max 10 pictures allowed"); return; }
    Promise.all([...files].map(file=>new Promise(res=>{ const r=new FileReader(); r.onloadend=()=>res(r.result); r.readAsDataURL(file); })))
      .then(images => setForm(f=>({ ...f, PictureUrls: images })));
  }
  function handleDrop(e){
    e.preventDefault(); setDragOver(false);
    if (e.dataTransfer.files?.length){ fileInputRef.current.files = e.dataTransfer.files; handleImageUpload({ target:fileInputRef.current }); }
  }

  async function handleSave(){
    setSaving(true);
    try{
      const clean = {
        ...form,
        Bed: form.Bed?parseInt(form.Bed):null,
        Bath: form.Bath?parseInt(form.Bath):null,
        Size: form.Size?parseInt(form.Size):null,
        Floor: form.Floor?parseInt(form.Floor):null,
        "Rental Price": form["Rental Price"]?parseInt(form["Rental Price"]):null,
        "Selling Price": form["Selling Price"]?parseInt(form["Selling Price"]):null,
        PictureUrls: normalizePics(form.PictureUrls)
      };
      const { error } = await supabase.from("listings").insert([clean]);
      if (error) alert("Failed to add listing: "+error.message);
      else { alert("Listing added successfully"); goBack(); refresh(); }
    }catch(err){ alert("Failed to add listing: "+err.message); }
    setSaving(false);
  }

  return (
    <div style={{ minHeight:"100vh", background:"#fff" }}>
      <Header />
      {FilterbarEl}
      <div style={{ maxWidth:1000, margin:"22px auto 60px", padding:"0 24px" }}>
        <h2 style={{ fontWeight:800, fontSize:28, textAlign:"left", marginBottom:16 }}>Add Listing</h2>

        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16, width:"100%", marginBottom:18 }}>
          <div style={{ gridColumn:"1/3" }}><MiniInput label="Project" name="Project" value={form.Project} onChange={onChange} /></div>
          <MiniInput label="Bath" name="Bath" value={form.Bath} onChange={onChange} />
          <MiniInput label="Bed" name="Bed" value={form.Bed} onChange={onChange} />
          <MiniInput label="Size" name="Size" value={form.Size} onChange={onChange} />
          <MiniInput label="Floor" name="Floor" value={form.Floor} onChange={onChange} />
          <MiniInput label="Rental Price" name="Rental Price" value={form["Rental Price"]} onChange={onChange} />
          <MiniInput label="Selling Price" name="Selling Price" value={form["Selling Price"]} onChange={onChange} />
          <div style={{ gridColumn:"1/3" }}>
            <MiniInput label="Next Available Date" name="Next Available Date" value={form["Next Available Date"]} onChange={onChange} type="date" />
          </div>
          <MiniInput label="Owner's Name" name="Owner's Name" value={form["Owner's Name"]} onChange={onChange} />
          <MiniInput label="Phone no" name="Phone no" value={form["Phone no"]} onChange={onChange} />
          <MiniInput label="Line/Whatsapp" name="Line/Whatsapp" value={form["Line/Whatsapp"]} onChange={onChange} />
          <MiniInput label="Unit no" name="Unit no" value={form["Unit no"]} onChange={onChange} />
          <div style={{ gridColumn:"1/3" }}>
            <label style={{ ...labelStyle }}>Remark</label>
            <textarea name="Remark" value={form.Remark} onChange={onChange} rows={4} style={{ ...textareaStyle, width:"100%" }} />
          </div>
        </div>

        <div onDragOver={e=>{ e.preventDefault(); setDragOver(true); }}
             onDragLeave={()=>setDragOver(false)} onDrop={handleDrop}
             style={{ border:"2.5px dashed #a7a7a7", borderRadius:13, padding:24, marginBottom:22, width:"100%", textAlign:"center",
                      background:dragOver?"#f0f8ff":"#fafbfc", cursor:"pointer", minHeight:180 }}
             onClick={()=>fileInputRef.current.click()}>
          <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/heic" multiple style={{ display:"none" }} onChange={handleImageUpload} />
          {form.PictureUrls.length>0 ? (
            <div style={{ display:"flex", gap:14, overflowX:"auto", justifyContent:"flex-start" }}>
              {form.PictureUrls.map((pic,i)=>(
                <img key={i} src={pic} alt={`Upload ${i}`} style={{ maxHeight:130, maxWidth:200, borderRadius:11, objectFit:"cover", border:"2px solid #f6d0d0" }} />
              ))}
            </div>
          ) : <div style={{ color:"#bbb", fontSize:16 }}>Drag & drop or click to upload up to 10 pics</div>}
        </div>

        {/* fixed footer */}
        <div style={{ position:"sticky", bottom:0, background:"#fff", padding:"12px 0 6px", display:"flex", gap:12 }}>
          <button disabled={saving} onClick={handleSave} style={{ background:"#191919", color:"#fff", borderRadius:10, border:"none", fontWeight:600, padding:"12px 26px", fontSize:16, cursor:"pointer" }}>
            {saving ? "Saving..." : "Save"}
          </button>
          <button onClick={goBack} style={{ background:"#fff", color:"#111", borderRadius:10, border:"1px solid #e5e7eb", fontWeight:600, padding:"12px 26px", fontSize:16, cursor:"pointer" }}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------- Edit Listing (smaller modal, fixed footer; Save LEFT, Cancel RIGHT) ---------- */
function EditListingPage({ item, onClose, onSaved }) {
  const [form, setForm] = useState({
    Project:item.Project||"", Bed:item.Bed||"", Bath:item.Bath||"", Size:item.Size||"", Floor:item.Floor||"",
    "Rental Price":item["Rental Price"]||"", "Selling Price":item["Selling Price"]||"",
    "Next Available Date": item["Next Available Date"] ? String(item["Next Available Date"]).slice(0,10) : "",
    "Owner's Name":item["Owner's Name"]||"", "Phone no":item["Phone no"]||"", "Line/Whatsapp":item["Line/Whatsapp"]||"",
    "Unit no":item["Unit no"]||"", Remark:item.Remark||"", PictureUrls: normalizePics(item.PictureUrls)
  });
  const [saving,setSaving]=useState(false);
  const [dragOver,setDragOver]=useState(false);
  const fileInputRef = useRef();

  const onChange = e => setForm(f=>({ ...f, [e.target.name]: e.target.value }));

  function handleImageUpload(e){
    const files = e.target.files; if (!files?.length) return;
    if (files.length+(form.PictureUrls?.length||0) > 10) { alert("Max 10 pictures allowed"); return; }
    Promise.all([...files].map(file=>new Promise(res=>{ const r=new FileReader(); r.onloadend=()=>res(r.result); r.readAsDataURL(file); })))
      .then(images => setForm(f=>({ ...f, PictureUrls:[...(f.PictureUrls||[]), ...images] })));
  }
  function handleDrop(e){
    e.preventDefault(); setDragOver(false);
    if (e.dataTransfer.files?.length){ fileInputRef.current.files = e.dataTransfer.files; handleImageUpload({ target:fileInputRef.current }); }
  }
  function removeImage(index){ setForm(f=>({ ...f, PictureUrls: f.PictureUrls.filter((_,i)=>i!==index) })); }

  async function handleSave(){
    setSaving(true);
    try{
      const clean = {
        ...form,
        Bed: form.Bed?parseInt(form.Bed):null,
        Bath: form.Bath?parseInt(form.Bath):null,
        Size: form.Size?parseInt(form.Size):null,
        Floor: form.Floor?parseInt(form.Floor):null,
        "Rental Price": form["Rental Price"]?parseInt(form["Rental Price"]):null,
        "Selling Price": form["Selling Price"]?parseInt(form["Selling Price"]):null,
        PictureUrls: normalizePics(form.PictureUrls)
      };
      const { error } = await supabase.from("listings").update(clean).eq("id", item.id);
      if (error) alert("Failed to save: "+error.message);
      else { alert("Listing saved successfully"); onSaved && onSaved(); }
    }catch(err){ alert("Failed to save: "+err.message); }
    setSaving(false);
  }

  return (
    <div style={{ position:"fixed", inset:0, background:"#0006", zIndex:300, display:"flex", alignItems:"center", justifyContent:"center" }}
         onClick={onClose}>
      <div onClick={e=>e.stopPropagation()}
           style={{
             width:"min(820px,95vw)",
             height:"min(720px,92vh)",
             background:"#fff",
             borderRadius:16,
             boxShadow:"0 16px 48px rgba(0,0,0,.35)",
             display:"flex",
             flexDirection:"column",
             overflow:"hidden",
             position:"relative"
           }}>
        <div style={{ padding:"12px 16px", borderBottom:"1px solid #e5e7eb", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
          <h2 style={{ margin:0, fontWeight:800, fontSize:18 }}>Edit Listing</h2>
          <button onClick={onClose} style={{ border:"none", background:"none", fontSize:24, cursor:"pointer", color:"#888", fontWeight:700 }}>×</button>
        </div>

        {/* scrollable body */}
        <div style={{ padding:"14px 16px", overflowY:"auto", flex:1 }}>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
            <div style={{ gridColumn:"1/3" }}><MiniInput label="Project" name="Project" value={form.Project} onChange={onChange} /></div>
            <MiniInput label="Bath" name="Bath" value={form.Bath} onChange={onChange} />
            <MiniInput label="Bed" name="Bed" value={form.Bed} onChange={onChange} />
            <MiniInput label="Size" name="Size" value={form.Size} onChange={onChange} />
            <MiniInput label="Floor" name="Floor" value={form.Floor} onChange={onChange} />
            <MiniInput label="Rental Price" name="Rental Price" value={form["Rental Price"]} onChange={onChange} />
            <MiniInput label="Selling Price" name="Selling Price" value={form["Selling Price"]} onChange={onChange} />
            <div style={{ gridColumn:"1/3" }}>
              <MiniInput label="Next Available Date" name="Next Available Date" value={form["Next Available Date"]} onChange={onChange} type="date" />
            </div>
            <MiniInput label="Owner's Name" name="Owner's Name" value={form["Owner's Name"]} onChange={onChange} />
            <MiniInput label="Phone no" name="Phone no" value={form["Phone no"]} onChange={onChange} />
            <MiniInput label="Line/Whatsapp" name="Line/Whatsapp" value={form["Line/Whatsapp"]} onChange={onChange} />
            <MiniInput label="Unit no" name="Unit no" value={form["Unit no"]} onChange={onChange} />
            <div style={{ gridColumn:"1/3" }}>
              <label style={{ ...labelStyle }}>Remark</label>
              <textarea name="Remark" value={form.Remark} onChange={onChange} rows={4} style={{ ...textareaStyle, width:"100%" }} />
            </div>
          </div>

          <div onDragOver={e=>{ e.preventDefault(); setDragOver(true); }}
               onDragLeave={()=>setDragOver(false)} onDrop={handleDrop}
               style={{ border:"2.5px dashed #a7a7a7", borderRadius:13, padding:16, marginTop:12, textAlign:"center", background:dragOver?"#f0f8ff":"#fafbfc", cursor:"pointer", minHeight:110 }}
               onClick={()=>fileInputRef.current.click()}>
            <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/heic" multiple style={{ display:"none" }} onChange={handleImageUpload} />
            {form.PictureUrls.length>0 ? (
              <div style={{ display:"flex", gap:10, overflowX:"auto", justifyContent:"flex-start" }}>
                {form.PictureUrls.map((pic,i)=>(
                  <div key={i} style={{ position:"relative" }}>
                    <img src={pic} alt={`Upload ${i}`} style={{ maxHeight:100, maxWidth:155, borderRadius:10, objectFit:"cover", border:"2px solid #f6d0d0" }} />
                    <button onClick={()=>removeImage(i)}
                            style={{ position:"absolute", top:-7, right:-9, background:"#ff4747", borderRadius:"50%", border:"none", color:"#fff",
                                     width:23, height:23, cursor:"pointer", fontWeight:"bold", fontSize:14, display:"flex", alignItems:"center", justifyContent:"center", padding:0, lineHeight:1, boxShadow:"0 0 8px #3336" }}>×</button>
                  </div>
                ))}
              </div>
            ) : <div style={{ color:"#bbb", fontSize:16 }}>Drag & drop or click to upload up to 10 pics</div>}
          </div>
        </div>

        {/* fixed footer — Save LEFT, Cancel RIGHT */}
        <div style={{ padding:"10px 16px", borderTop:"1px solid #e5e7eb", display:"flex", gap:10, justifyContent:"flex-end" }}>
          <button disabled={saving} onClick={handleSave} style={{ background:"#191919", color:"#fff", borderRadius:10, border:"none", fontWeight:700, padding:"10px 18px", fontSize:15, cursor:"pointer" }}>
            {saving ? "Saving..." : "Save"}
          </button>
          <button onClick={onClose} style={{ background:"#fff", color:"#111", borderRadius:10, border:"1px solid #e5e7eb", fontWeight:600, padding:"10px 16px", fontSize:15, cursor:"pointer" }}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------- Shared MiniInput ---------- */
function MiniInput({ label, name, value, onChange, type="text" }) {
  return (
    <div style={{ width:"100%", marginBottom:0 }}>
      <label style={{ ...labelStyle }}>{label}</label>
      <input name={name} value={value ?? ""} onChange={onChange} type={type} style={{ ...inputStyle, width:"100%" }} />
    </div>
  );
}

/* ---------- Login & Profile ---------- */
function LoginForm({ onLogin }) {
  const [username,setUsername]=useState("");
  const [password,setPassword]=useState("");
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState("");
  async function handleSubmit(e){
    e.preventDefault(); setLoading(true); setError("");
    try{
      const { error } = await supabase.auth.signInWithPassword({ email:username, password });
      if (error) setError(error.message || "Invalid username or password");
      else onLogin();
    }catch{ setError("Login failed"); }
    setLoading(false);
  }
  async function handleGoogle(){
    setLoading(true); setError("");
    const { error } = await supabase.auth.signInWithOAuth({ provider:"google" });
    if (error) setError(error.message || "Google Login failed");
    setLoading(false);
  }
  return (
    <div style={{ minHeight:"100vh", background:"#f0f0f0", display:"flex", alignItems:"center", justifyContent:"center" }}>
      <form onSubmit={handleSubmit} style={{ background:"#fff", padding:32, borderRadius:14, boxShadow:"0 8px 32px #2223", width:340, display:"flex", flexDirection:"column", gap:18 }}>
        <h2 style={{ margin:0, fontWeight:700, fontSize:24, textAlign:"center" }}>Log In</h2>
        <input type="email" placeholder="Email" value={username} onChange={e=>setUsername(e.target.value)} required style={{ ...inputStyle }} />
        <input type="password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} required style={{ ...inputStyle }} />
        <button type="submit" disabled={loading} style={{ padding:"12px", fontWeight:700, fontSize:19, background:"#191919", color:"#fff", border:"none", borderRadius:9, cursor:"pointer" }}>
          {loading ? "Logging in..." : "Log In"}
        </button>
        <button type="button" onClick={handleGoogle}
                style={{ background:"#fff", color:"#191919", border:"1.2px solid #888", borderRadius:8, fontWeight:600, fontSize:16, padding:"10px", marginTop:0, cursor:"pointer",
                         display:"flex", alignItems:"center", justifyContent:"center", gap:9 }}>
          <img src="https://upload.wikimedia.org/wikipedia/commons/5/53/Google_%22G%22_Logo.svg" alt="" style={{ width:19, height:19 }} />
          Continue with Google
        </button>
        {error && <div style={{ color:"red", fontWeight:600, textAlign:"center" }}>{error}</div>}
      </form>
    </div>
  );
}
function Profile({ goBack }) {
  return (
    <div style={{ minHeight:"100vh", background:"#fff", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center" }}>
      <div style={{ background:"#fff", borderRadius:18, boxShadow:"0 8px 44px #23232518", padding:38, minWidth:420, position:"relative", maxWidth:520 }}>
        <button onClick={goBack} style={{ position:"absolute", top:14, right:20, border:"none", background:"none", fontSize:23, fontWeight:700, color:"#999", cursor:"pointer" }}>×</button>
        <h2 style={{ fontWeight:700, fontSize:22, textAlign:"center", marginBottom:18 }}>User Profile</h2>
        <p style={{ fontSize:17, fontWeight:500, marginBottom:12 }}>This is a placeholder profile page.</p>
        <button onClick={goBack} style={{ background:"#191919", color:"#fff", borderRadius:11, border:"none", fontWeight:600, fontSize:19, padding:"12px 18px", cursor:"pointer", width:"100%" }}>Back to Dashboard</button>
      </div>
    </div>
  );
}
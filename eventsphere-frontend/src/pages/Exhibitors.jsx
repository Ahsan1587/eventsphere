import { useEffect, useState } from "react";
import api from "../api/api";
export default function Exhibitors(){
  const [list,setList]=useState([]); const [search,setSearch]=useState("");
  const load=async()=>{ const r=await api.get(`/exhibitors?search=${search}&limit=20`); setList(r.data.exhibitors||[]); };
  useEffect(()=>{ load(); },[]);
  return <div className="container section"><h2>Exhibitor Directory</h2><div style={{display:"flex",gap:10,marginTop:12}}><input style={{flex:1,padding:11,border:"1px solid #ddd",borderRadius:8}} placeholder="Search company..." value={search} onChange={e=>setSearch(e.target.value)} /><button className="btn-dark" onClick={load}>Search</button></div><div className="grid">{list.map(x=><div className="card" key={x._id}><div className="card-body"><span className="badge">{x.industry||"General"}</span><h3 style={{marginTop:8}}>{x.companyName}</h3><p className="muted">{x.description?.slice(0,140)}</p><p className="muted">Contact: {x.contactName} • {x.contactEmail}</p>{x.booth&&<p className="muted">Booth #{x.booth.boothNumber} • {x.booth.location}</p>}</div></div>)}</div>{list.length===0&&<p className="muted" style={{marginTop:14}}>No exhibitors found.</p>}</div>;
}

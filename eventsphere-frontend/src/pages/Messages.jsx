import { useEffect, useState } from "react";
import api from "../api/api";
import { useAuth } from "../context/AuthContext";
export default function Messages(){
  const { user } = useAuth(); const [list,setList]=useState([]); const [selected,setSelected]=useState(null); const [msgs,setMsgs]=useState([]); const [text,setText]=useState(""); const [msg,setMsg]=useState("");
  const load=async()=>{ try{ const r=await api.get("/messages/conversations"); setList(r.data.conversations||[]); }catch{} };
  useEffect(()=>{ load(); },[]);
  const open=async(c)=>{ setSelected(c); try{ const r=await api.get(`/messages/conversations/${c._id}`); setMsgs([...(r.data.messages||[])].reverse()); }catch{} };
  const send=async(e)=>{ e.preventDefault(); if(!selected) return; try{ await api.post(`/messages/conversations/${selected._id}`, { text }); setText(""); open(selected); }catch(err){ setMsg(err.response?.data?.message||"Send failed"); } };
  return <div className="container section"><h2>Messages</h2>{msg&&<div className="alert">{msg}</div>}<div className="dash"><div className="sidebar"><h3>Conversations</h3>{list.map(c=><a key={c._id} onClick={()=>open(c)} style={{cursor:"pointer"}}>{c.expo?.title} • {c.type}<br/><small className="muted">{c.lastMessage?.slice(0,40)||"No messages"}</small></a>)}{list.length===0&&<p className="muted">No conversations yet. Go to an expo and contact an exhibitor after registering.</p>}</div>
  <div className="box"><h3>{selected?`Chat - ${selected.expo?.title}`:"Select a conversation"}</h3><div className="chat">{msgs.map(m=><div key={m._id} className={m.sender?._id===user?._id||m.sender===user?._id?"msg me":"msg"}><b>{m.sender?.name||"User"}:</b> {m.text}</div>)}</div>{selected&&<form onSubmit={send} style={{display:"flex",gap:8,marginTop:10}}><input style={{flex:1,padding:11,border:"1px solid #ddd",borderRadius:8}} value={text} onChange={e=>setText(e.target.value)} placeholder="Type message..." required /><button className="btn">Send</button></form>}</div></div></div>;
}

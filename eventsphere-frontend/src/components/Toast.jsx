export default function Toast({ msg, type }){ if(!msg) return null; return <div className={type==="error"?"toast toast-error":"toast"}>{msg}</div>; }

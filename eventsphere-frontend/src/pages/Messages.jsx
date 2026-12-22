import { useEffect, useState } from "react";
import api from "../api/api";
import { useAuth } from "../context/AuthContext";
export default function Messages() {
  const { user } = useAuth();
  const [list, setList] = useState([]);
  const [selected, setSelected] = useState(null);
  const [msgs, setMsgs] = useState([]);
  const [text, setText] = useState("");
  const [msg, setMsg] = useState("");
  const load = async () => {
    try {
      const r = await api.get("/messages/conversations");
      setList(r.data.conversations || []);
    } catch {}
  };
  useEffect(() => {
    load();
  }, []);
  const open = async (c) => {
    setSelected(c);
    try {
      const r = await api.get(`/messages/conversations/${c._id}`);
      setMsgs([...(r.data.messages || [])].reverse());
    } catch {}
  };
  const send = async (e) => {
    e.preventDefault();
    if (!selected) return;
    try {
      await api.post(`/messages/conversations/${selected._id}`, { text });
      setText("");
      open(selected);
    } catch (err) {
      setMsg(err.response?.data?.message || "Send failed");
    }
  };
  return (
    <div>
      <section className="page-hero">
        <div className="container">
          <h1>
            My <span>Messages</span>
          </h1>
          <p>Exhibitors aur Organizers ke saath apni baat cheet yahan dekho.</p>
        </div>
      </section>
      <section className="te-section">
        <div className="container">
          {msg && <div className="alert">{msg}</div>}
          <div className="msg-layout">
            <div className="msg-list">
              <div className="msg-list-head">
                <h3>Conversations</h3>
                <span className="msg-count">{list.length}</span>
              </div>
              {list.map((c) => (
                <a
                  key={c._id}
                  onClick={() => open(c)}
                  className={
                    selected?._id === c._id ? "msg-item active" : "msg-item"
                  }
                >
                  <b>
                    {c.expo?.title} • {c.type}
                  </b>
                  <small>{c.lastMessage?.slice(0, 40) || "No messages"}</small>
                </a>
              ))}
              {list.length === 0 && (
                <p className="muted" style={{ padding: 18 }}>
                  No conversations yet. Go to an expo and contact an exhibitor
                  after registering.
                </p>
              )}
            </div>
            <div className="msg-chat">
              <div className="msg-chat-head">
                <h3>
                  {selected
                    ? `Chat - ${selected.expo?.title}`
                    : "Select a conversation"}
                </h3>
              </div>
              <div className="msg-body">
                {msgs.map((m) => (
                  <div
                    key={m._id}
                    className={
                      m.sender?._id === user?._id || m.sender === user?._id
                        ? "msg-bubble me"
                        : "msg-bubble"
                    }
                  >
                    <b>{m.sender?.name || "User"}</b>
                    <p>{m.text}</p>
                  </div>
                ))}
                {selected && msgs.length === 0 && (
                  <p className="muted" style={{ textAlign: "center" }}>
                    No messages yet. Pehla message tum bhej do.
                  </p>
                )}
                {!selected && (
                  <p className="muted" style={{ textAlign: "center" }}>
                    Left side se koi conversation chuno, chat yahan khulegi.
                  </p>
                )}
              </div>
              {selected && (
                <form onSubmit={send} className="msg-form">
                  <input
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    required
                  />
                  <button className="te-btn small">Send</button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

import { useState, useRef, useEffect } from "react";
import { QuickButtons, StatusBadge, ProductCard, Info, Refund } from "./components";

export default function App() {
  const [msgs, setMsgs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [started, setStarted] = useState(false);
  const [input, setInput] = useState("");
  const messagesEndRef = useRef(null);

  const scrollToBottom = () =>
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });

  useEffect(scrollToBottom, [msgs]);

  const now = () =>
    new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  async function send(action) {
    setLoading(true);

    if (action !== "start") {
      setMsgs(m => [...m, {
        text: action,
        isUser: true,
        time: now()
      }]);
    }

    try {
      const res = await fetch("http://localhost:8000/chat", {
        method: "POST",
        headers: {"Content-Type":"application/json"},
        body: JSON.stringify({ action })
      });

      const data = await res.json();

      setMsgs(m => [...m, {
        ...data,
        isBot: true,
        time: now()
      }]);

    } catch (err) {
      setMsgs(m => [...m, {
        text: "Connection error",
        isError: true,
        time: now()
      }]);
    }

    setLoading(false);
    setInput("");
  }

  function renderComp(c,i) {
    if (c.type === "quick_buttons")
      return <QuickButtons key={i} buttons={c.buttons} onClick={send} />;

    if (c.type === "status_badge")
      return <StatusBadge key={i} {...c} />;

    if (c.type === "product_card")
      return <ProductCard key={i} {...c} />;

    if (c.type === "info")
      return <Info key={i} {...c} />;

    if (c.type === "refund_block")
      return <Refund key={i} {...c} />;
  }

  if (!started) {
    return (
      <div className="h-screen flex items-center justify-center bg-gradient-to-br from-pink-50 to-rose-100">
        <button
          onClick={() => { setStarted(true); send("start"); }}
          className="bg-pink-600 hover:bg-pink-700 text-white px-8 py-4 rounded-2xl shadow-xl text-lg font-bold"
        >
          Start Support Chat
        </button>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-gray-100">

      {/* Header */}
      <div className="bg-pink-200 px-4 py-3 flex items-center gap-3 shadow">
        <div className="w-10 h-10 bg-pink-500 text-white rounded-full flex items-center justify-center font-bold">
          S
        </div>
        <div>
          <div className="font-semibold">Support</div>
          <div className="text-xs text-gray-600">Online</div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">

        {msgs.map((m,i) => (
          <div key={i} className={`flex ${m.isUser ? "justify-end" : "justify-start"}`}>

            {!m.isUser && (
              <div className="w-8 h-8 bg-pink-400 rounded-full mr-2" />
            )}

            <div className={`max-w-md rounded-2xl px-4 py-3 shadow
              ${m.isUser
                ? "bg-pink-500 text-white rounded-br-sm"
                : "bg-white rounded-bl-sm"}
            `}>

              <div className="text-sm">{m.text}</div>

              {m.components && (
                <div className="mt-3 space-y-2">
                  {m.components.map(renderComp)}
                </div>
              )}

              <div className="text-[10px] opacity-60 mt-2">{m.time}</div>
            </div>
          </div>
        ))}

        {loading && (
          <div className="bg-white px-4 py-3 rounded-xl w-24 shadow">
            typing...
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="bg-white border-t p-3 flex gap-2">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === "Enter" && input && send(input)}
          className="flex-1 border rounded-full px-4 py-2 focus:ring-2 focus:ring-pink-400"
          placeholder="Type a message..."
        />
        <button
          onClick={() => input && send(input)}
          className="bg-pink-500 text-white px-5 rounded-full font-semibold"
        >
          Send
        </button>
      </div>
    </div>
  );
}
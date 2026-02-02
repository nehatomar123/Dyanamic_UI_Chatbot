import { useState } from "react";
import { QuickButtons, StatusBadge, ProductCard, Info, Refund } from "./components";

export default function App() {
  const [msgs, setMsgs] = useState([]);

  async function send(action) {
    const res = await fetch("http://localhost:8000/chat", {
      method: "POST",
      headers: {"Content-Type":"application/json"},
      body: JSON.stringify({ action })
    });

    if (!res.ok) {
      const errText = await res.text();
      setMsgs(m => [...m, { text: `Error ${res.status}: ${errText}`, components: [] }]);
      return;
    }

    const data = await res.json();
    setMsgs(m => [...m, data]);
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

  return (
    <div className="p-6 max-w-xl mx-auto">
      <h2>Order Quiz Support Bot</h2>

      {msgs.map((m,i) => (
        <div key={i} className="border p-3 rounded mb-3">
          <div>{m.text}</div>
          {m.components?.map(renderComp)}
        </div>
      ))}

      <button
        onClick={() => send("start")}
        className="border px-4 py-2 rounded"
      >
        Start Chat
      </button>
    </div>
  );
}
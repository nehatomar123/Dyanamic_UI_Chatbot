export function QuickButtons({ buttons, onClick }) {
  return (
    <div className="flex gap-2 flex-wrap">
      {buttons.map(b => (
        <button
          key={b.action}
          onClick={() => onClick(b.action)}
          className="border px-3 py-2 rounded-xl"
        >
          {b.label}
        </button>
      ))}
    </div>
  );
}

export const StatusBadge = ({ value }) =>
  <div className="border px-3 py-1 rounded-full">Status: {value}</div>;

export function ProductCard({ title, image, price, qty }) {
  return (
    <div className="border p-3 rounded-xl flex gap-3">
      <img src={image} className="w-20 h-20 rounded" />
      <div>
        <div>{title}</div>
        <div>₹{price}</div>
        <div>Qty {qty}</div>
      </div>
    </div>
  );
}

export const Info = ({ value }) =>
  <div className="border p-2 rounded">{value}</div>;

export const Refund = ({ amount, method }) =>
  <div className="border p-2 rounded">
    Refund ₹{amount} → {method}
  </div>;
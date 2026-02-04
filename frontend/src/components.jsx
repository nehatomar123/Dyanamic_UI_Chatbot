import React from "react";


// =============================
// Quick Buttons (chat pills)
// =============================
export function QuickButtons({ buttons, onClick }) {
  return (
    <div className="flex flex-wrap gap-2">
      {buttons.map((b) => (
        <button
          key={b.action}
          onClick={() => onClick(b.action)}
          className="border border-pink-500 text-pink-600 px-4 py-1.5 rounded-full text-sm font-medium hover:bg-pink-50 transition"
        >
          {b.label}
        </button>
      ))}
    </div>
  );
}


// =============================
// Status Badge
// =============================
export function StatusBadge({ value }) {
  return (
    <div className="inline-block bg-gradient-to-r from-green-100 to-emerald-100 border border-green-300 text-green-700 px-3 py-1 rounded-full text-xs font-semibold">
      ✓ Status: {value}
    </div>
  );
}


// =============================
// Product Card
// =============================
export function ProductCard({ title, image, price, qty }) {
  return (
    <div className="flex gap-3 bg-gray-50 p-3 rounded-xl border border-gray-200 hover:shadow-sm transition">
      <img
        src={image}
        alt={title}
        className="w-16 h-16 rounded-lg object-cover bg-white"
      />

      <div className="flex flex-col justify-center">
        <div className="font-semibold text-gray-800 text-sm">{title}</div>
        <div className="text-pink-600 font-bold text-sm">₹{price}</div>
        <div className="text-xs text-gray-500">Qty {qty}</div>
      </div>
    </div>
  );
}


// =============================
// Info Block
// =============================
export function Info({ value }) {
  return (
    <div className="bg-blue-50 border-l-4 border-blue-400 p-3 rounded text-sm text-gray-800">
      ℹ️ {value}
    </div>
  );
}


// =============================
// Refund Block
// =============================
export function Refund({ amount, method }) {
  return (
    <div className="bg-emerald-50 border border-emerald-300 p-3 rounded-lg">
      <div className="font-semibold text-emerald-700 text-sm mb-1">
        💰 Refund Details
      </div>
      <div className="text-sm text-emerald-900">
        ₹{amount} → <span className="font-semibold">{method}</span>
      </div>
    </div>
  );
}
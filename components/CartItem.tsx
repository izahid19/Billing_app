"use client";

import { CartItem as CartItemType } from "@/types";
import { useCartStore } from "@/store/cartStore";

function formatINR(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency", currency: "INR", minimumFractionDigits: 2,
  }).format(amount);
}

interface CartItemProps {
  item: CartItemType;
}

export default function CartItemRow({ item }: CartItemProps) {
  const { increaseQty, decreaseQty, removeItem } = useCartStore();
  const lineTotal = item.price * item.quantity;
  const gstAmt    = (lineTotal * item.gstRate) / 100;

  return (
    <div className="cart-item-row">
      <div className="cart-item-top">
        <div style={{ flex: 1, minWidth: 0 }}>
          <p className="item-name" style={{ overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>
            {item.name}
          </p>
          <div className="item-meta">
            <span className="item-price">{formatINR(item.price)}/unit</span>
            <span className="dot" />
            <span className="gst-badge">GST {item.gstRate}%</span>
          </div>
        </div>
        <button className="remove-btn" onClick={() => removeItem(item.id)} title="Remove item">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="3 6 5 6 21 6"/>
            <path d="M19 6l-1 14H6L5 6"/>
            <path d="M10 11v6M14 11v6"/>
            <path d="M9 6V4h6v2"/>
          </svg>
        </button>
      </div>

      <div className="cart-item-bottom">
        {/* Qty controls */}
        <div className="qty-controls">
          <button className="qty-btn" onClick={() => decreaseQty(item.id)}>−</button>
          <div className="qty-value">{item.quantity}</div>
          <button className="qty-btn" onClick={() => increaseQty(item.id)}>+</button>
        </div>

        {/* Line total */}
        <div className="line-total">
          <p className="line-total-amt">{formatINR(lineTotal + gstAmt)}</p>
          <p className="line-gst-note">incl. GST {formatINR(gstAmt)}</p>
        </div>
      </div>
    </div>
  );
}

import React, { forwardRef } from "react";
import { CartItem, ShopInfo } from "@/types";

interface InvoiceReceiptProps {
  items: CartItem[];
  shopInfo: ShopInfo;
  subtotal: number;
  totalGST: number;
  grandTotal: number;
}

export const InvoiceReceipt = forwardRef<HTMLDivElement, InvoiceReceiptProps>(
  ({ items, shopInfo, subtotal, totalGST, grandTotal }, ref) => {
    
    const formatINR = (amount: number) => 
      new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(amount);

    return (
      <div 
        ref={ref} 
        style={{
          width: "400px",
          padding: "30px",
          background: "#ffffff",
          color: "#000000",
          fontFamily: "'Inter', sans-serif",
          boxSizing: "border-box",
          position: "absolute",
          top: "-9999px", // visually hidden
          left: "-9999px",
          zIndex: -1,
        }}
      >
        <div style={{ textAlign: "center", marginBottom: "20px" }}>
          <h2 style={{ fontSize: "24px", margin: "0 0 4px 0", fontWeight: "800", color: "#111827" }}>
            {shopInfo.name}
          </h2>
          <p style={{ margin: "0", fontSize: "12px", color: "#4B5563", lineHeight: "1.4" }}>{shopInfo.address}</p>
          <p style={{ margin: "0", fontSize: "12px", color: "#4B5563" }}>Ph: {shopInfo.phone}</p>
          <p style={{ margin: "0", fontSize: "12px", color: "#4B5563" }}>GSTIN: {shopInfo.gstin}</p>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", margin: "20px 0 10px 0", fontSize: "12px", borderBottom: "1px dashed #D1D5DB", paddingBottom: "10px" }}>
          <span><strong>Date:</strong> {new Date().toLocaleDateString("en-IN")} {new Date().toLocaleTimeString("en-IN")}</span>
          <span><strong>Inv:</strong> #{Math.floor(Math.random() * 100000)}</span>
        </div>

        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12px", marginBottom: "20px" }}>
          <thead>
            <tr style={{ borderBottom: "1px solid #E5E7EB", textAlign: "left" }}>
              <th style={{ padding: "8px 0", width: "45%" }}>Item</th>
              <th style={{ padding: "8px 0", textAlign: "center" }}>Qty</th>
              <th style={{ padding: "8px 0", textAlign: "right" }}>Rate</th>
              <th style={{ padding: "8px 0", textAlign: "right" }}>Amt</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, idx) => (
              <tr key={idx} style={{ borderBottom: "1px dashed #F3F4F6", color: "#374151" }}>
                <td style={{ padding: "8px 0" }}>
                  <div style={{ fontWeight: "600" }}>{item.name}</div>
                  <div style={{ fontSize: "10px", color: "#6B7280" }}>HSN: {item.hsnCode}</div>
                </td>
                <td style={{ padding: "8px 0", textAlign: "center" }}>{item.quantity}</td>
                <td style={{ padding: "8px 0", textAlign: "right" }}>{formatINR(item.price)}</td>
                <td style={{ padding: "8px 0", textAlign: "right" }}>{formatINR(item.price * item.quantity)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div style={{ width: "100%", borderTop: "2px solid #E5E7EB", paddingTop: "12px", fontSize: "14px", display: "flex", flexDirection: "column", gap: "6px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", color: "#4B5563" }}>
            <span>Subtotal:</span>
            <span>{formatINR(subtotal)}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", color: "#4B5563", fontSize: "12px" }}>
            <span>CGST:</span>
            <span>{formatINR(totalGST / 2)}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", color: "#4B5563", fontSize: "12px" }}>
            <span>SGST:</span>
            <span>{formatINR(totalGST / 2)}</span>
          </div>
          
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: "8px", paddingTop: "8px", borderTop: "2px solid #E5E7EB", fontWeight: "800", fontSize: "18px", color: "#111827" }}>
            <span>Total:</span>
            <span>{formatINR(grandTotal)}</span>
          </div>
        </div>

        <div style={{ marginTop: "30px", textAlign: "center", fontSize: "12px", color: "#6B7280" }}>
          <p style={{ margin: "0" }}>Thank you for shopping with us!</p>
          <p style={{ margin: "2px 0 0 0" }}>Visit Again</p>
        </div>
      </div>
    );
  }
);
InvoiceReceipt.displayName = "InvoiceReceipt";

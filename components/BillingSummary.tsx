"use client";

import { useRef, useState } from "react";
import { useCartStore } from "@/store/cartStore";
import toast from "react-hot-toast";
import html2canvas from "html2canvas";
import { InvoiceReceipt } from "./InvoiceReceipt";

function formatINR(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency", currency: "INR", minimumFractionDigits: 2,
  }).format(amount);
}

const SHOP_INFO = {
  name:    "Zahid Billing Point",
  address: "Jammu, Jammu and Kashmir 180010",
  phone:   "+91 7006066507", // Kept default as no phone was provided
  email:   "mushtaqzahid888@gmail.com", 
  gstin:   "01ABCDE1234F1Z5", // 01 is JK State code for GST
};

export default function BillingSummary() {
  const { items, subtotal, totalGST, grandTotal, clearCart } = useCartStore();
  const receiptRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);

  const handleDownloadPDF = async () => {
    if (items.length === 0) {
      toast.error("Cart is empty! Add items before downloading invoice.");
      return;
    }

    if (!receiptRef.current) return;

    try {
      setDownloading(true);
      toast.loading("Generating PDF invoice...", { id: "pdf-toast" });

      const canvas = await html2canvas(receiptRef.current, {
        scale: 2, // High resolution
        backgroundColor: "#ffffff",
        logging: false,
      });

      const dataUrl = canvas.toDataURL("image/png");

      // Dynamically import jsPDF to keep client bundle size small initially
      const { jsPDF } = await import("jspdf");

      // Create PDF exactly matching the canvas dimensions
      const pdf = new jsPDF({
        orientation: canvas.width > canvas.height ? "landscape" : "portrait",
        unit: "px",
        format: [canvas.width, canvas.height]
      });

      pdf.addImage(dataUrl, 'PNG', 0, 0, canvas.width, canvas.height);
      pdf.save(`Invoice_${Date.now()}.pdf`);

      toast.success("Invoice downloaded!", { id: "pdf-toast" });
    } catch (err) {
      console.error(err);
      toast.error("Failed to generate invoice.", { id: "pdf-toast" });
    } finally {
      setDownloading(false);
    }
  };

  const sub   = subtotal();
  const gst   = totalGST();
  const grand = grandTotal();

  return (
    <div className="billing-wrap">
      
      {/* Hidden layout to capture as PNG */}
      <InvoiceReceipt 
        ref={receiptRef}
        items={items}
        shopInfo={SHOP_INFO}
        subtotal={sub}
        totalGST={gst}
        grandTotal={grand}
      />

      <div className="billing-card">
        {/* Summary rows */}
        <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
          <div className="summary-row">
            <span className="summary-label">Subtotal (excl. GST)</span>
            <span className="summary-value">{formatINR(sub)}</span>
          </div>
          <div className="summary-row">
            <span className="summary-label">CGST</span>
            <span className="summary-value">{formatINR(gst / 2)}</span>
          </div>
          <div className="summary-row">
            <span className="summary-label">SGST</span>
            <span className="summary-value">{formatINR(gst / 2)}</span>
          </div>

          <div className="divider" />

          <div className="summary-row">
            <span className="grand-label">Grand Total</span>
            <span className="grand-value">{formatINR(grand)}</span>
          </div>
        </div>

        {/* Download button */}
        <button
          id="download-invoice-btn"
          className="btn-download"
          disabled={items.length === 0 || downloading}
          onClick={handleDownloadPDF}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
            <polyline points="7 10 12 15 17 10"/>
            <line x1="12" y1="15" x2="12" y2="3"/>
          </svg>
          {downloading ? "Generating..." : "Download Invoice (PDF)"}
        </button>

        {items.length > 0 && (
          <button className="clear-btn" onClick={() => { clearCart(); toast("Cart cleared.", { icon: "🗑️" }); }}>
            Clear cart
          </button>
        )}
      </div>
    </div>
  );
}

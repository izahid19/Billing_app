import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { CartItem, ShopInfo } from "@/types";

function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
  }).format(amount);
}

function generateInvoiceNumber(): string {
  const date = new Date();
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  const rand = String(Math.floor(Math.random() * 9000) + 1000);
  return `INV-${y}${m}${d}-${rand}`;
}

export function generateInvoicePDF(items: CartItem[], shop: ShopInfo): void {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const invNo = generateInvoiceNumber();
  const now = new Date();
  const dateStr = now.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
  const timeStr = now.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });

  const pageW = doc.internal.pageSize.getWidth();

  // ── Header background ─────────────────────────────────────────────────────
  doc.setFillColor(15, 23, 42); // slate-900
  doc.rect(0, 0, pageW, 38, "F");

  // Shop name
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.setTextColor(255, 255, 255);
  doc.text(shop.name, pageW / 2, 14, { align: "center" });

  // Shop address / contact
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(180, 195, 220);
  doc.text(shop.address, pageW / 2, 20, { align: "center" });
  doc.text(
    `Ph: ${shop.phone}  |  Email: ${shop.email}`,
    pageW / 2,
    25,
    { align: "center" }
  );
  doc.text(`GSTIN: ${shop.gstin}`, pageW / 2, 30, { align: "center" });

  // TAX INVOICE label
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(99, 179, 237); // blue-300
  doc.text("TAX INVOICE", pageW / 2, 36, { align: "center" });

  // ── Invoice meta ──────────────────────────────────────────────────────────
  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(15, 23, 42);
  doc.text(`Invoice No: ${invNo}`, 14, 48);
  doc.text(`Date: ${dateStr}  Time: ${timeStr}`, pageW - 14, 48, {
    align: "right",
  });

  // Divider
  doc.setDrawColor(200, 210, 225);
  doc.setLineWidth(0.3);
  doc.line(14, 52, pageW - 14, 52);

  // Customer
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(80, 80, 80);
  doc.text("Customer: Walk-in Customer", 14, 58);

  // ── Items table ───────────────────────────────────────────────────────────
  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const totalGST = items.reduce(
    (s, i) => s + (i.price * i.quantity * i.gstRate) / 100,
    0
  );
  const grandTotal = subtotal + totalGST;

  const rows = items.map((item, idx) => {
    const base = item.price * item.quantity;
    const gstAmt = (base * item.gstRate) / 100;
    return [
      idx + 1,
      item.name,
      item.hsnCode,
      item.quantity,
      formatINR(item.price),
      `${item.gstRate}%`,
      formatINR(gstAmt),
      formatINR(base + gstAmt),
    ];
  });

  autoTable(doc, {
    startY: 63,
    head: [
      ["#", "Product", "HSN", "Qty", "Rate", "GST%", "GST Amt", "Total"],
    ],
    body: rows,
    theme: "grid",
    headStyles: {
      fillColor: [15, 23, 42],
      textColor: [255, 255, 255],
      fontStyle: "bold",
      fontSize: 8,
      halign: "center",
    },
    columnStyles: {
      0: { halign: "center", cellWidth: 8 },
      1: { cellWidth: 55 },
      2: { halign: "center", cellWidth: 18 },
      3: { halign: "center", cellWidth: 12 },
      4: { halign: "right", cellWidth: 22 },
      5: { halign: "center", cellWidth: 13 },
      6: { halign: "right", cellWidth: 22 },
      7: { halign: "right", cellWidth: 26 },
    },
    styles: { fontSize: 8, cellPadding: 2.5 },
    alternateRowStyles: { fillColor: [245, 248, 255] },
    margin: { left: 14, right: 14 },
  });

  // ── Billing summary ───────────────────────────────────────────────────────
  const finalY = (doc as unknown as { lastAutoTable: { finalY: number } })
    .lastAutoTable.finalY + 6;

  const summaryX = pageW - 14 - 70;

  // Summary box
  doc.setFillColor(245, 248, 255);
  doc.roundedRect(summaryX, finalY, 70, 34, 2, 2, "F");
  doc.setDrawColor(200, 210, 225);
  doc.setLineWidth(0.3);
  doc.roundedRect(summaryX, finalY, 70, 34, 2, 2, "S");

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(80, 80, 80);

  const lx = summaryX + 4;
  const rx = summaryX + 66;

  doc.text("Subtotal (excl. GST):", lx, finalY + 8);
  doc.text(formatINR(subtotal), rx, finalY + 8, { align: "right" });

  doc.text("Total GST:", lx, finalY + 15);
  doc.text(formatINR(totalGST), rx, finalY + 15, { align: "right" });

  doc.setLineWidth(0.3);
  doc.line(lx, finalY + 18, rx, finalY + 18);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.setTextColor(15, 23, 42);
  doc.text("Grand Total:", lx, finalY + 26);
  doc.text(formatINR(grandTotal), rx, finalY + 26, { align: "right" });

  // CGST / SGST breakdown
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(120, 120, 120);
  doc.text(
    `(CGST: ${formatINR(totalGST / 2)}  SGST: ${formatINR(totalGST / 2)})`,
    lx,
    finalY + 32
  );

  // ── Footer ────────────────────────────────────────────────────────────────
  const footerY = Math.max(finalY + 48, 265);
  doc.setDrawColor(200, 210, 225);
  doc.line(14, footerY, pageW - 14, footerY);
  doc.setFont("helvetica", "italic");
  doc.setFontSize(8.5);
  doc.setTextColor(100, 100, 100);
  doc.text("Thank you for shopping with us!", pageW / 2, footerY + 6, {
    align: "center",
  });
  doc.setFontSize(7);
  doc.text(
    "This is a computer-generated invoice and does not require a signature.",
    pageW / 2,
    footerY + 11,
    { align: "center" }
  );

  doc.save(`${invNo}.pdf`);
}

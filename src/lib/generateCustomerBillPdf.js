import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { getSettings } from "./settingsStorage";

// Fetch image → base64 + natural dimensions (for correct aspect ratio)
async function loadImageData(url) {
  try {
    const res = await fetch(url);
    const blob = await res.blob();
    const base64 = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
    // Decode natural pixel dimensions via an off-screen Image element
    const { w, h } = await new Promise((resolve) => {
      const img = new window.Image();
      img.onload = () => resolve({ w: img.naturalWidth, h: img.naturalHeight });
      img.onerror = () => resolve({ w: 0, h: 0 });
      img.src = base64;
    });
    return { base64, w, h };
  } catch {
    return null;
  }
}

export default async function generateCustomerBillPdf({ customerInfo, items, totalAmount, billNumber, action = "download" }) {
  const settings = getSettings();
  const doc = new jsPDF();

  // ── Color Palette ───────────────────────────────────────────────────────────
  const cobaltBlue  = [21,  93, 252];
  const navyDark    = [23,  43,  77];
  const grayMid     = [107, 119, 140];
  const grayLight   = [248, 250, 252];
  const borderColor = [226, 232, 240];

  // ── 1. LOGO (top-left, aspect-ratio preserved) ─────────────────────────────
  const logoData = await loadImageData("/branding/cars-club-logo.png");

  // Target width in mm; height is calculated from natural aspect ratio — no stretching
  const LOGO_W = 48;
  const LOGO_H = logoData?.w && logoData?.h
    ? LOGO_W * (logoData.h / logoData.w)
    : 14; // sensible fallback if dims unavailable

  if (logoData?.base64) {
    doc.addImage(logoData.base64, "PNG", 14, 11, LOGO_W, LOGO_H);
  } else {
    // Graceful text fallback
    doc.setTextColor(...cobaltBlue);
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text(settings.garageName?.toUpperCase() || "CARS CLUB", 14, 21);
  }

  // ── 2. INVOICE TITLE + META (top-right) ────────────────────────────────────
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.setTextColor(...navyDark);
  doc.text("INVOICE", 196, 18, { align: "right" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(...grayMid);
  doc.text(`Bill No:  ${billNumber}`, 196, 24.5, { align: "right" });
  doc.text(
    `Date:     ${new Date(customerInfo.date).toLocaleDateString("en-IN", {
      day: "numeric", month: "long", year: "numeric"
    })}`,
    196, 29.5, { align: "right" }
  );

  // ── Hairline divider ────────────────────────────────────────────────────────
  doc.setDrawColor(...borderColor);
  doc.setLineWidth(0.4);
  doc.line(14, 34, 196, 34);

  // ── 3. FROM (garage) ── left column ────────────────────────────────────────
  const infoY = 41;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(...cobaltBlue);
  doc.text("FROM", 14, infoY);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(...navyDark);
  doc.text(settings.garageName || "Cars Club", 14, infoY + 5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...grayMid);
  let compY = infoY + 10;
  if (settings.phone)     { doc.text(`Ph: ${settings.phone}`, 14, compY);     compY += 4; }
  if (settings.address)   { doc.text(settings.address, 14, compY);             compY += 4; }
  if (settings.gstNumber) { doc.text(`GST: ${settings.gstNumber}`, 14, compY); }

  // ── 4. BILLED TO (customer) ── right column ─────────────────────────────────
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(...cobaltBlue);
  doc.text("BILLED TO", 116, infoY);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(...navyDark);
  doc.text(customerInfo.name || "—", 116, infoY + 5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...grayMid);
  let custY = infoY + 10;
  if (customerInfo.phone) {
    doc.text(`Ph: ${customerInfo.phone}`, 116, custY);
    custY += 4;
  }
  if (customerInfo.vehicleName) {
    doc.text(`Vehicle: ${customerInfo.vehicleName}`, 116, custY);
    custY += 4;
  }
  if (customerInfo.vehicleNumber) {
    doc.text(`Reg No: ${customerInfo.vehicleNumber.toUpperCase()}`, 116, custY);
  }

  // ── Second hairline before table ────────────────────────────────────────────
  doc.setDrawColor(...borderColor);
  doc.setLineWidth(0.4);
  doc.line(14, 68, 196, 68);

  // ── 5. ITEMS TABLE ──────────────────────────────────────────────────────────
  const tableData = items.map((item, i) => [
    i + 1,
    item.description + (item.note ? `\n(${item.note})` : ""),
    `Rs. ${Number(item.amount).toLocaleString("en-IN")}`
  ]);

  autoTable(doc, {
    startY: 72,
    head: [["#", "Description", "Amount"]],
    body: tableData,
    theme: "plain",
    headStyles: {
      fillColor: cobaltBlue,
      textColor: [255, 255, 255],
      fontStyle: "bold",
      fontSize: 8.5,
      cellPadding: { top: 5, right: 4, bottom: 5, left: 4 },
    },
    bodyStyles: {
      fontSize: 9,
      textColor: navyDark,
      cellPadding: { top: 5, right: 4, bottom: 5, left: 4 },
    },
    alternateRowStyles: {
      fillColor: grayLight,
    },
    columnStyles: {
      0: { cellWidth: 13, halign: "center" },
      1: { cellWidth: "auto" },
      2: { cellWidth: 38, halign: "right" },
    },
    tableLineColor: borderColor,
    tableLineWidth: 0.3,
    didDrawPage(data) {
      // Footer on every page
      const pageH = doc.internal.pageSize.height;
      doc.setDrawColor(...borderColor);
      doc.setLineWidth(0.4);
      doc.line(14, pageH - 18, 196, pageH - 18);
      doc.setFontSize(8);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(...grayMid);
      doc.text("Thank you for visiting Cars Club.", 14, pageH - 12);
    }
  });

  // ── 6. TOTAL BOX (right-aligned) ────────────────────────────────────────────
  const finalY = doc.lastAutoTable.finalY ?? 72;
  const boxTop = finalY + 8;
  const boxH   = 16;

  // Light gray box
  doc.setFillColor(...grayLight);
  doc.setDrawColor(...borderColor);
  doc.setLineWidth(0.3);
  doc.rect(118, boxTop, 78, boxH, "FD");

  // Cobalt blue left accent bar
  doc.setFillColor(...cobaltBlue);
  doc.rect(118, boxTop, 2.5, boxH, "F");

  // "TOTAL AMOUNT" label
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(...cobaltBlue);
  doc.text("TOTAL AMOUNT", 124, boxTop + 6.5);

  // Amount value
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(...navyDark);
  doc.text(`Rs. ${totalAmount.toLocaleString("en-IN")}`, 193, boxTop + 12, { align: "right" });

  // ── 7. OUTPUT ───────────────────────────────────────────────────────────────
  if (action === "open") {
    const blob = doc.output("blob");
    const url  = URL.createObjectURL(blob);
    window.open(url, "_blank", "noopener,noreferrer");
  } else {
    doc.save(`Cars-Club-Invoice-${billNumber}.pdf`);
  }
}

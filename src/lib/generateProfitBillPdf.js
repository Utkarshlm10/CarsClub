import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { getSettings } from "./settingsStorage";

export default function generateProfitBillPdf({ customerInfo, items, totalProfit, billNumber, action = "download" }) {
  const settings = getSettings();
  const doc = new jsPDF();
  
  // Brand Colors
  const brandGreen = [0, 135, 90];
  const grayDark = [23, 43, 77];
  const grayMedium = [107, 119, 140];
  const grayLight = [244, 245, 247];

  // Header Background
  doc.setFillColor(...brandGreen);
  doc.rect(0, 0, 210, 30, 'F');

  // Header Text
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont("helvetica", "bold");
  doc.text(settings.garageName || "Garage Name", 14, 18);
  
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text("Internal Profit Tracking", 14, 24);

  // Center or adjust company details? 
  // Let's place it right before the badge, or simply below the subtitle.
  doc.setFontSize(8);
  let detailX = 14;
  let detailY = 28;
  const details = [];
  if (settings.phone) details.push(`Ph: ${settings.phone}`);
  if (settings.address) details.push(settings.address);
  if (settings.gstNumber) details.push(`GST: ${settings.gstNumber}`);
  
  if (details.length > 0) {
    doc.text(details.join(" | "), detailX, detailY);
  }
  
  // Internal Badge top right
  doc.setFillColor(255, 255, 255);
  doc.roundedRect(150, 12, 45, 8, 2, 2, 'F');
  doc.setTextColor(...brandGreen);
  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  doc.text("INTERNAL USE ONLY", 152, 17);

  // Invoice Details
  doc.setTextColor(...grayDark);
  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  doc.text("PROFIT REPORT", 145, 45);
  
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...grayMedium);
  doc.text(`Bill No: ${billNumber}`, 145, 52);
  doc.text(`Date: ${new Date(customerInfo.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`, 145, 58);

  // Customer Information (Minimal)
  doc.setFillColor(...grayLight);
  doc.rect(14, 40, 100, 35, 'F');
  
  doc.setTextColor(...grayDark);
  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  doc.text("ASSOCIATED CUSTOMER", 18, 48);
  
  doc.setFont("helvetica", "normal");
  doc.text(`Name: ${customerInfo.name || "-"}`, 18, 55);
  doc.text(`Vehicle: ${[customerInfo.vehicleName, customerInfo.vehicleNumber].filter(Boolean).join(" - ") || "-"}`, 18, 62);

  // Internal Warning
  doc.setTextColor(220, 38, 38); // Red color for internal warning
  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  doc.text("DO NOT SHARE WITH CUSTOMER. CONTAINS INTERNAL PROFIT MARGINS.", 14, 80);

  // Table Data
  const tableData = items.map((item, index) => [
    index + 1,
    item.description + (item.note ? `\n(${item.note})` : ""),
    `Rs. ${Number(item.profit).toLocaleString()}`
  ]);

  // Table
  autoTable(doc, {
    startY: 85,
    head: [['#', 'Description', 'Profit']],
    body: tableData,
    theme: 'grid',
    headStyles: {
      fillColor: brandGreen,
      textColor: 255,
      fontStyle: 'bold',
    },
    columnStyles: {
      0: { cellWidth: 15, halign: 'center' },
      1: { cellWidth: 125 },
      2: { cellWidth: 40, halign: 'right' },
    },
    styles: {
      fontSize: 10,
      cellPadding: 4,
    },
    didDrawPage: function (data) {
      // Footer
      const str = "For internal use only. Keep this for business tracking.";
      doc.setFontSize(10);
      doc.setTextColor(...grayMedium);
      doc.text(str, data.settings.margin.left, doc.internal.pageSize.height - 10);
    }
  });

  // Total Profit
  const finalY = doc.lastAutoTable.finalY || 85;
  
  doc.setFillColor(...brandGreen);
  doc.rect(130, finalY + 10, 64, 15, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text("Total Profit:", 135, finalY + 19);
  doc.text(`Rs. ${totalProfit.toLocaleString()}`, 165, finalY + 19, { align: 'left' });

  if (action === "open") {
    const blob = doc.output("blob");
    const url = URL.createObjectURL(blob);
    window.open(url, "_blank", "noopener,noreferrer");
  } else {
    doc.save(`Cars-Club-Profit-Bill-${billNumber}.pdf`);
  }
}

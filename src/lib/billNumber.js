import { getLocalDateString } from "./dateUtils";

export function generateNextBillNumber(existingBills, billPrefix = "CC") {
  const dateStr = getLocalDateString().replace(/-/g, ""); // YYYYMMDD
  const prefix = `${billPrefix}-${dateStr}-`;
  
  const todayBills = existingBills.filter(b => b.billNumber && b.billNumber.startsWith(prefix));
  
  if (todayBills.length === 0) {
    return `${prefix}001`;
  }
  
  let maxNum = 0;
  todayBills.forEach(b => {
    const parts = b.billNumber.split('-');
    if (parts.length >= 3) {
      const numStr = parts[parts.length - 1];
      const num = parseInt(numStr, 10);
      if (!isNaN(num) && num > maxNum) {
        maxNum = num;
      }
    }
  });
  
  const nextNum = maxNum + 1;
  return `${prefix}${nextNum.toString().padStart(3, '0')}`;
}

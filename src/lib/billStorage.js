export const STORAGE_KEY = "auto_best_bills";

export const getBills = () => {
  if (typeof window === "undefined") return [];
  const billsStr = localStorage.getItem(STORAGE_KEY);
  return billsStr ? JSON.parse(billsStr) : [];
};

export const saveBill = (bill) => {
  if (typeof window === "undefined") return;
  const bills = getBills();
  
  const snapshot = {
    id: bill.id || crypto.randomUUID(),
    billNumber: bill.billNumber,
    date: bill.date,
    createdAt: bill.createdAt || new Date().toISOString(),
    customerName: bill.customerName,
    phone: bill.phone,
    vehicleName: bill.vehicleName,
    vehicleNumber: bill.vehicleNumber,
    items: bill.items.map(i => ({
      id: i.id,
      description: i.description,
      note: i.note,
      amount: Number(i.amount) || 0,
      profit: Number(i.profit) || 0
    })),
    totalAmount: Number(bill.totalAmount) || 0,
    totalProfit: Number(bill.totalProfit) || 0
  };

  const existingIndex = bills.findIndex((b) => b.billNumber === snapshot.billNumber);

  if (existingIndex >= 0) {
    bills[existingIndex] = snapshot;
  } else {
    bills.push(snapshot);
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(bills));
  return snapshot;
};

export const deleteBill = (id) => {
  if (typeof window === "undefined") return;
  const bills = getBills();
  const updatedBills = bills.filter((b) => b.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedBills));
};

export const deleteCustomerBills = (customerKey) => {
  if (typeof window === "undefined") return;
  const bills = getBills();
  const updatedBills = bills.filter((b) => {
    const key =
      b.phone?.trim() ||
      b.vehicleNumber?.trim() ||
      `${b.customerName || "Unknown"}-${b.vehicleName || ""}` ||
      b.id;
    return key !== customerKey;
  });
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedBills));
  return updatedBills;
};

export const clearBills = () => {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STORAGE_KEY);
};

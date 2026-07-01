import api from "../api/axios.js";

export const downloadTransactionsCSV = async () => {
  const response = await api.get("/transactions/export/csv", { responseType: "blob" });
  const url = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", `transactions-${Date.now()}.csv`);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};

export const downloadTransactionsPDF = async () => {
  const response = await api.get("/transactions/export/pdf", { responseType: "blob" });
  const url = window.URL.createObjectURL(new Blob([response.data], { type: "application/pdf" }));
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", `financial-report-${Date.now()}.pdf`);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};

export const CATEGORIES = [
  "Food", "Transport", "Shopping", "Bills",
  "Education", "Health", "Entertainment", "Salary", "Other",
];

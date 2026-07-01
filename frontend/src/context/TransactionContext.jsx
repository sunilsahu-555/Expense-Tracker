import { createContext, useContext, useState, useCallback } from "react";
import api from "../api/axios.js";
import toast from "react-hot-toast";

const TransactionContext = createContext();

export const TransactionProvider = ({ children }) => {
  const [transactions, setTransactions] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(false);

  const fetchTransactions = useCallback(async (filters = {}) => {
    setLoading(true);
    try {
      const { data } = await api.get("/transactions", { params: filters });
      setTransactions(data.data);
      setPagination(data.pagination);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load transactions");
    } finally {
      setLoading(false);
    }
  }, []);

  const addTransaction = async (payload) => {
    const { data } = await api.post("/transactions", payload);
    toast.success("Transaction added");
    return data.data;
  };

  const editTransaction = async (id, payload) => {
    const { data } = await api.put(`/transactions/${id}`, payload);
    toast.success("Transaction updated");
    return data.data;
  };

  const removeTransaction = async (id) => {
    await api.delete(`/transactions/${id}`);
    setTransactions((prev) => prev.filter((t) => t._id !== id));
    toast.success("Transaction deleted");
  };

  return (
    <TransactionContext.Provider
      value={{
        transactions,
        pagination,
        loading,
        fetchTransactions,
        addTransaction,
        editTransaction,
        removeTransaction,
      }}
    >
      {children}
    </TransactionContext.Provider>
  );
};

export const useTransactions = () => useContext(TransactionContext);

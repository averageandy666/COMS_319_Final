import { createContext, useContext, useState, useEffect } from "react";

const PurchaseHistoryContext = createContext();

export const PurchaseHistoryProvider = ({ children }) => {
  const [purchaseHistory, setPurchaseHistory] = useState([]);

  // Load purchase history from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("purchaseHistory");
    if (saved) {
      setPurchaseHistory(JSON.parse(saved));
    }
  }, []);

  // Save to localStorage whenever history changes
  useEffect(() => {
    if (purchaseHistory.length > 0) {
      localStorage.setItem("purchaseHistory", JSON.stringify(purchaseHistory));
    }
  }, [purchaseHistory]);

  const addToPurchaseHistory = (item) => {
    setPurchaseHistory((prev) => {
      // Check if this EXACT item already exists (same orderId, productId, and size)
      const exists = prev.some(
        (historyItem) =>
          historyItem.orderId === item.orderId &&
          historyItem.productId === item.productId &&
          historyItem.size === item.size
      );

      if (exists) {
        // Update purchase date if already exists
        return prev.map((historyItem) =>
          historyItem.orderId === item.orderId &&
          historyItem.productId === item.productId &&
          historyItem.size === item.size
            ? { ...historyItem, purchaseDate: item.purchaseDate }
            : historyItem
        );
      }

      // Add new item - this allows multiple items from the same order
      return [...prev, item];
    });
  };

  const clearHistory = () => {
    setPurchaseHistory([]);
    localStorage.removeItem("purchaseHistory");
  };

  const value = {
    purchaseHistory,
    addToPurchaseHistory,
    clearHistory,
  };

  return (
    <PurchaseHistoryContext.Provider value={value}>
      {children}
    </PurchaseHistoryContext.Provider>
  );
};

export const usePurchaseHistory = () => {
  const context = useContext(PurchaseHistoryContext);
  if (!context) {
    throw new Error(
      "usePurchaseHistory must be used within PurchaseHistoryProvider"
    );
  }
  return context;
};

import { useState } from "react";
import { Link } from "react-router-dom";
import { usePurchaseHistory } from "../Contexts/PurchaseHistory";
import axios from "axios";
import { getUserId } from "../utils/userUtils";

export default function OrderAgain() {
  const { purchaseHistory, clearHistory } = usePurchaseHistory();
  const [addingToCart, setAddingToCart] = useState({});

  const handleAddToCart = async (item, index) => {
    setAddingToCart((prev) => ({ ...prev, [index]: true }));

    try {
      const userId = getUserId();

      await axios.post(`http://localhost:5000/api/cart/${userId}/items`, {
        productId: item.productId,
        size: item.size,
        quantity: 1,
      });

      alert(`Added ${item.name} to cart!`);

      // Dispatch event to update cart count in header if you have one
      window.dispatchEvent(new Event("cartUpdated"));
    } catch (err) {
      console.error("Error adding to cart:", err);
      alert("Failed to add item to cart. Please try again.");
    } finally {
      setAddingToCart((prev) => ({ ...prev, [index]: false }));
    }
  };

  return (
    <div className="pt-24 min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-4xl font-bold">Order Again</h1>
          {purchaseHistory.length > 0 && (
            <button
              onClick={clearHistory}
              className="text-red-600 hover:text-red-700 text-sm"
            >
              Clear History
            </button>
          )}
        </div>
        <p className="text-gray-600 mb-8">
          Quickly reorder items from your purchase history. Click "Add to Cart"
          to buy again.
        </p>

        {purchaseHistory.length === 0 ? (
          <div className="bg-white border rounded-lg p-8 text-center">
            <p className="text-gray-600 mb-4">
              You haven't purchased anything yet.
            </p>
            <div className="flex gap-4 justify-center">
              <Link
                to="/gear?category=mens"
                className="bg-black text-white px-6 py-2 rounded hover:bg-gray-700 transition"
              >
                Shop Men's Suits
              </Link>
              <Link
                to="/gear?category=womens"
                className="bg-black text-white px-6 py-2 rounded hover:bg-gray-700 transition"
              >
                Shop Women's Suits
              </Link>
              <Link
                to="/gear?category=gear"
                className="bg-black text-white px-6 py-2 rounded hover:bg-gray-700 transition"
              >
                Shop Gear
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {purchaseHistory.map((item, index) => (
              <div
                key={`${item.orderId}-${item.productId}-${index}`}
                className="bg-white border rounded-lg shadow hover:shadow-lg transition"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-64 object-contain bg-gray-100 rounded-t"
                />
                <div className="p-4">
                  <h3 className="font-semibold text-lg mb-2">{item.name}</h3>
                  <p className="text-gray-600 text-sm mb-2">
                    Last purchased:{" "}
                    {new Date(item.purchaseDate).toLocaleDateString()}
                  </p>
                  <p className="text-gray-600 text-sm mb-2">
                    Size: {item.size}
                  </p>
                  <p className="text-xl font-bold text-gray-800 mb-4">
                    ${item.price.toFixed(2)}
                  </p>
                  <button
                    onClick={() => handleAddToCart(item, index)}
                    disabled={addingToCart[index]}
                    className="w-full bg-black text-white py-2 rounded font-semibold hover:bg-gray-700 transition disabled:bg-gray-400"
                  >
                    {addingToCart[index] ? "Adding..." : "Add to Cart"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-8 text-center">
          <p className="text-gray-600">
            Looking for something else?{" "}
            <Link
              to="/gear"
              className="text-black hover:underline font-semibold"
            >
              Browse all products
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

// components/Basket.jsx
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";

export default function Basket() {
  const navigate = useNavigate();
  const {
    cartItems,
    loading,
    removeFromCart,
    updateQuantity,
    clearCart,
    calculateSubtotal,
    calculateShipping,
    calculateTotal
  } = useCart();

  const handleCheckout = () => {
    if (cartItems.length === 0) {
      alert("Your basket is empty!");
      return;
    }
    navigate("/checkout");
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center">
        <p>Loading basket...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-24">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold">Shopping Basket</h1>
          {cartItems.length > 0 && (
            <button
              onClick={clearCart}
              className="text-red-600 hover:text-red-700 text-sm"
            >
              Clear Basket
            </button>
          )}
        </div>

        {cartItems.length === 0 ? (
          <div className="bg-white border rounded-lg p-8 text-center">
            <p className="text-gray-600 mb-4">Your basket is empty</p>
            <button
              onClick={() => navigate("/gear")}
              className="bg-black text-white px-6 py-2 rounded hover:bg-gray-800 transition"
            >
              Start Shopping
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Basket Items */}
            <div className="lg:col-span-2 space-y-4">
              {cartItems.map((item) => (
                <div
                  key={item._id}
                  className="bg-white border rounded-lg p-4 flex gap-4"
                >
                  <img
                    src={item.image}
                    alt={item.product_name}
                    className="w-24 h-24 object-cover rounded"
                  />

                  <div className="flex-1">
                    <h3 className="font-semibold text-lg mb-2">
                      {item.product_name}
                    </h3>
                    <p className="text-gray-600 mb-1">Size: {item.size}</p>
                    <p className="text-gray-600 mb-2">
                      ${item.price.toFixed(2)} each
                    </p>

                    <div className="flex items-center gap-3">
                      <label className="text-sm text-gray-600">Quantity:</label>
                      <div className="flex items-center border rounded">
                        <button
                          onClick={() =>
                            updateQuantity(item._id, item.quantity - 1)
                          }
                          className="px-3 py-1 hover:bg-gray-100"
                        >
                          -
                        </button>
                        <span className="px-4 py-1 border-x">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() =>
                            updateQuantity(item._id, item.quantity + 1)
                          }
                          className="px-3 py-1 hover:bg-gray-100"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="font-bold text-lg mb-4">
                      ${(item.price * item.quantity).toFixed(2)}
                    </p>
                    <button
                      onClick={() => removeFromCart(item._id)}
                      className="text-red-600 hover:text-red-700 text-sm"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="bg-white border rounded-lg p-6 sticky top-24">
                <h2 className="text-2xl font-semibold mb-4">Order Summary</h2>

                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal:</span>
                    <span>${calculateSubtotal().toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Shipping:</span>
                    <span className="text-green-600">
                      {calculateShipping() === 0 ? "FREE" : "$5.99"}
                    </span>
                  </div>
                  <div className="border-t pt-2 mt-2">
                    <div className="flex justify-between font-bold text-lg">
                      <span>Total:</span>
                      <span>${calculateTotal().toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                {calculateSubtotal() < 75 && (
                  <p className="text-sm text-blue-600 mb-4">
                    Add ${(75 - calculateSubtotal()).toFixed(2)} more for free
                    shipping!
                  </p>
                )}

                <button
                  onClick={handleCheckout}
                  className="w-full bg-black text-white py-3 rounded font-semibold hover:bg-gray-800 transition mb-3"
                >
                  Proceed to Checkout
                </button>

                <button
                  onClick={() => navigate("/gear")}
                  className="w-full bg-white text-black border-2 border-black py-3 rounded font-semibold hover:bg-gray-100 transition"
                >
                  Continue Shopping
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
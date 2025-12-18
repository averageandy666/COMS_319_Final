// components/Checkout.jsx
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

export default function Checkout() {
  const navigate = useNavigate();
  const { cartItems, clearCart, calculateSubtotal, calculateShipping, calculateTotal } = useCart();
  const { user } = useAuth();

  const [processing, setProcessing] = useState(false);
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [orderDetails, setOrderDetails] = useState(null);

  const [sameAsBilling, setSameAsBilling] = useState(false);
  const [formData, setFormData] = useState({
    cardNumber: "",
    cvv: "",
    expirationDate: "",
    cardholderName: "",
    billingAddress: "",
    billingCity: "",
    billingState: "",
    billingZip: "",
    shippingAddress: "",
    shippingCity: "",
    shippingState: "",
    shippingZip: "",
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    // Auto-fill shipping if same as billing is checked
    if (sameAsBilling) {
      setFormData(prev => ({
        ...prev,
        shippingAddress: prev.billingAddress,
        shippingCity: prev.billingCity,
        shippingState: prev.billingState,
        shippingZip: prev.billingZip,
      }));
    }
  }, [sameAsBilling, formData.billingAddress, formData.billingCity, formData.billingState, formData.billingZip]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Clear errors as user types
    setErrors((prev) => {
      const newErrors = { ...prev };
      delete newErrors[name];
      return newErrors;
    });
  };

  const handleSameAsBillingChange = (e) => {
    setSameAsBilling(e.target.checked);
  };

  const validate = () => {
    const e = {};

    // Card validation
    if (
      !formData.cardNumber ||
      formData.cardNumber.replace(/\s/g, "").length < 13
    ) {
      e.cardNumber = "Enter valid card number";
    }
    if (!formData.cvv || formData.cvv.length !== 3) {
      e.cvv = "Enter valid 3-digit CVV";
    }
    if (!formData.cardholderName) {
      e.cardholderName = "Cardholder name required";
    }
    if (!formData.expirationDate) {
      e.expirationDate = "Expiration date required";
    }

    // Billing address validation
    if (!formData.billingAddress) e.billingAddress = "Billing address required";
    if (!formData.billingCity) e.billingCity = "City required";
    if (!formData.billingState) e.billingState = "State required";
    if (!formData.billingZip) e.billingZip = "ZIP code required";

    // Shipping address validation (if different from billing)
    if (!sameAsBilling) {
      if (!formData.shippingAddress)
        e.shippingAddress = "Shipping address required";
      if (!formData.shippingCity) e.shippingCity = "City required";
      if (!formData.shippingState) e.shippingState = "State required";
      if (!formData.shippingZip) e.shippingZip = "ZIP code required";
    }

    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate form
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    if (cartItems.length === 0) {
      alert("Your basket is empty!");
      return;
    }

    setProcessing(true);

    try {
      // Prepare shipping address
      const shippingAddress = sameAsBilling
        ? {
            address: formData.billingAddress,
            city: formData.billingCity,
            state: formData.billingState,
            zip: formData.billingZip,
          }
        : {
            address: formData.shippingAddress,
            city: formData.shippingCity,
            state: formData.shippingState,
            zip: formData.shippingZip,
          };

      // Create order data
      const orderData = {
        userId: user?._id || null, // null for guest users
        items: cartItems.map(item => ({
          productId: item.productId,
          product_name: item.product_name,
          price: item.price,
          image: item.image,
          size: item.size,
          quantity: item.quantity
        })),
        total: calculateTotal(),
        subtotal: calculateSubtotal(),
        shipping: calculateShipping(),
        paymentInfo: {
          cardholderName: formData.cardholderName,
          cardLast4: formData.cardNumber.slice(-4),
        },
        billingAddress: {
          address: formData.billingAddress,
          city: formData.billingCity,
          state: formData.billingState,
          zip: formData.billingZip,
        },
        shippingAddress: shippingAddress,
        status: 'completed',
        orderDate: new Date().toISOString()
      };

      // Send checkout request to backend
      const response = await fetch("http://localhost:5000/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(orderData),
      });

      if (response.ok) {
        const orderResponse = await response.json();
        
        // Store order details for popup
        setOrderDetails(orderResponse.order);
        setShowSuccessPopup(true);
        
        // Clear the cart after successful checkout
        await clearCart();
        
        // If user is logged in, the purchase is already saved in their database
        // For guest users, we could optionally store in localStorage for temporary history
        if (!user) {
          // Store guest purchase in localStorage
          const guestPurchases = JSON.parse(localStorage.getItem('guestPurchases') || '[]');
          guestPurchases.push({
            ...orderResponse.order,
            isGuest: true
          });
          localStorage.setItem('guestPurchases', JSON.stringify(guestPurchases));
        }
      } else {
        throw new Error("Failed to process order");
      }
    } catch (err) {
      console.error("Checkout error:", err);
      alert("Failed to process checkout. Please try again.");
    } finally {
      setProcessing(false);
    }
  };

  const handleClosePopup = () => {
    setShowSuccessPopup(false);
    navigate("/order-again");
  };

  // REMOVED the loading check that was causing the error
  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen pt-24 bg-gray-50">
        <div className="max-w-2xl mx-auto px-4 py-8">
          <div className="bg-white border rounded-lg p-8 text-center">
            <h2 className="text-2xl font-bold mb-4">Your basket is empty</h2>
            <p className="text-gray-600 mb-6">
              Add some items before checking out
            </p>
            <button
              onClick={() => navigate("/gear")}
              className="bg-black text-white px-6 py-2 rounded hover:bg-gray-800 transition"
            >
              Start Shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold mb-8">Checkout</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Checkout Form */}
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Card Information */}
              <div className="bg-white border rounded-lg p-6">
                <h3 className="text-xl font-semibold mb-4">Card Information</h3>

                <div className="space-y-4">
                  <div>
                    <label className="block font-medium mb-2">
                      Card Number *
                    </label>
                    <input
                      name="cardNumber"
                      type="text"
                      value={formData.cardNumber}
                      onChange={handleChange}
                      placeholder="1234 5678 9012 3456"
                      className="w-full border rounded-lg p-3"
                    />
                    {errors.cardNumber && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors.cardNumber}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block font-medium mb-2">CVV *</label>
                      <input
                        name="cvv"
                        type="text"
                        maxLength="3"
                        value={formData.cvv}
                        onChange={handleChange}
                        placeholder="123"
                        className="w-full border rounded-lg p-3"
                      />
                      {errors.cvv && (
                        <p className="text-red-500 text-sm mt-1">
                          {errors.cvv}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block font-medium mb-2">
                        Expiration Date *
                      </label>
                      <input
                        name="expirationDate"
                        type="month"
                        value={formData.expirationDate}
                        onChange={handleChange}
                        className="w-full border rounded-lg p-3"
                      />
                      {errors.expirationDate && (
                        <p className="text-red-500 text-sm mt-1">
                          {errors.expirationDate}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block font-medium mb-2">
                      Cardholder Name *
                    </label>
                    <input
                      name="cardholderName"
                      type="text"
                      value={formData.cardholderName}
                      onChange={handleChange}
                      placeholder="John Doe"
                      className="w-full border rounded-lg p-3"
                    />
                    {errors.cardholderName && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors.cardholderName}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Billing Address */}
              <div className="bg-white border rounded-lg p-6">
                <h3 className="text-xl font-semibold mb-4">Billing Address</h3>

                <div className="space-y-4">
                  <div>
                    <label className="block font-medium mb-2">
                      Street Address *
                    </label>
                    <input
                      name="billingAddress"
                      type="text"
                      value={formData.billingAddress}
                      onChange={handleChange}
                      placeholder="123 Main St"
                      className="w-full border rounded-lg p-3"
                    />
                    {errors.billingAddress && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors.billingAddress}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block font-medium mb-2">City *</label>
                      <input
                        name="billingCity"
                        type="text"
                        value={formData.billingCity}
                        onChange={handleChange}
                        className="w-full border rounded-lg p-3"
                      />
                      {errors.billingCity && (
                        <p className="text-red-500 text-sm mt-1">
                          {errors.billingCity}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block font-medium mb-2">State *</label>
                      <input
                        name="billingState"
                        type="text"
                        value={formData.billingState}
                        onChange={handleChange}
                        maxLength="2"
                        placeholder="IA"
                        className="w-full border rounded-lg p-3"
                      />
                      {errors.billingState && (
                        <p className="text-red-500 text-sm mt-1">
                          {errors.billingState}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block font-medium mb-2">
                        ZIP Code *
                      </label>
                      <input
                        name="billingZip"
                        type="text"
                        value={formData.billingZip}
                        onChange={handleChange}
                        placeholder="50010"
                        className="w-full border rounded-lg p-3"
                      />
                      {errors.billingZip && (
                        <p className="text-red-500 text-sm mt-1">
                          {errors.billingZip}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Shipping Address */}
              <div className="bg-white border rounded-lg p-6">
                <h3 className="text-xl font-semibold mb-4">Shipping Address</h3>

                <div className="mb-4">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={sameAsBilling}
                      onChange={handleSameAsBillingChange}
                      className="mr-2"
                    />
                    Same as billing address
                  </label>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block font-medium mb-2">
                      Street Address *
                    </label>
                    <input
                      name="shippingAddress"
                      type="text"
                      value={formData.shippingAddress}
                      onChange={handleChange}
                      placeholder="123 Main St"
                      disabled={sameAsBilling}
                      className="w-full border rounded-lg p-3 disabled:bg-gray-100"
                    />
                    {errors.shippingAddress && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors.shippingAddress}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block font-medium mb-2">City *</label>
                      <input
                        name="shippingCity"
                        type="text"
                        value={formData.shippingCity}
                        onChange={handleChange}
                        disabled={sameAsBilling}
                        className="w-full border rounded-lg p-3 disabled:bg-gray-100"
                      />
                      {errors.shippingCity && (
                        <p className="text-red-500 text-sm mt-1">
                          {errors.shippingCity}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block font-medium mb-2">State *</label>
                      <input
                        name="shippingState"
                        type="text"
                        value={formData.shippingState}
                        onChange={handleChange}
                        maxLength="2"
                        placeholder="IA"
                        disabled={sameAsBilling}
                        className="w-full border rounded-lg p-3 disabled:bg-gray-100"
                      />
                      {errors.shippingState && (
                        <p className="text-red-500 text-sm mt-1">
                          {errors.shippingState}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block font-medium mb-2">
                        ZIP Code *
                      </label>
                      <input
                        name="shippingZip"
                        type="text"
                        value={formData.shippingZip}
                        onChange={handleChange}
                        placeholder="50010"
                        disabled={sameAsBilling}
                        className="w-full border rounded-lg p-3 disabled:bg-gray-100"
                      />
                      {errors.shippingZip && (
                        <p className="text-red-500 text-sm mt-1">
                          {errors.shippingZip}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={processing}
                className="w-full bg-black text-white py-4 rounded-lg font-semibold hover:bg-gray-800 transition disabled:bg-gray-400"
              >
                {processing
                  ? "Processing..."
                  : `Place Order - $${calculateTotal().toFixed(2)}`}
              </button>
            </form>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white border rounded-lg p-6 sticky top-24">
              <h2 className="text-2xl font-semibold mb-4">Order Summary</h2>

              <div className="space-y-3 mb-4">
                {cartItems.map((item) => (
                  <div key={item._id} className="flex gap-3">
                    <img
                      src={item.image}
                      alt={item.product_name}
                      className="w-16 h-16 object-cover rounded"
                    />
                    <div className="flex-1">
                      <p className="font-medium text-sm">{item.product_name}</p>
                      <p className="text-gray-600 text-xs">Size: {item.size}</p>
                      <p className="text-gray-600 text-xs">
                        Qty: {item.quantity}
                      </p>
                    </div>
                    <p className="font-semibold text-sm">
                      ${(item.price * item.quantity).toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="border-t pt-4 space-y-2">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal:</span>
                  <span>${calculateSubtotal().toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Shipping:</span>
                  <span
                    className={
                      calculateShipping() === 0 ? "text-green-600" : ""
                    }
                  >
                    {calculateShipping() === 0
                      ? "FREE"
                      : `$${calculateShipping().toFixed(2)}`}
                  </span>
                </div>
                <div className="border-t pt-2 mt-2">
                  <div className="flex justify-between font-bold text-lg">
                    <span>Total:</span>
                    <span>${calculateTotal().toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Success Popup */}
      {showSuccessPopup && orderDetails && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white p-8 rounded-lg shadow-xl max-w-md mx-4">
            <div className="text-center">
              <div className="text-6xl mb-4">🎉</div>
              <h2 className="text-2xl font-bold mb-4">
                Order Placed Successfully!
              </h2>
              <div className="text-left space-y-2 mb-6">
                <p>
                  <strong>Order ID:</strong> {orderDetails.orderNumber || orderDetails._id?.slice(-8) || 'N/A'}
                </p>
                <p>
                  <strong>Total:</strong> ${orderDetails.total?.toFixed(2) || '0.00'}
                </p>
                <p>
                  <strong>Items:</strong> {orderDetails.items?.length || 0} item(s)
                </p>
              </div>
              <button
                onClick={handleClosePopup}
                className="w-full bg-black text-white px-6 py-3 rounded font-semibold hover:bg-gray-800 transition"
              >
                View Order History
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
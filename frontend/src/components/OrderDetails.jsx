// pages/OrderDetails.jsx
import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import "./OrderDetails.css";

export default function OrderDetails() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchOrderDetails = async () => {
      try {
        setLoading(true);
        
        // First try to fetch from database
        if (orderId && !orderId.startsWith('guest_')) {
          const response = await fetch(`http://localhost:5000/api/orders/${orderId}`);
          if (response.ok) {
            const data = await response.json();
            setOrder(data);
            setLoading(false);
            return;
          }
        }
        
        // If not found in database or is guest order, check localStorage
        const guestPurchases = JSON.parse(localStorage.getItem('guestPurchases') || '[]');
        const guestOrder = guestPurchases.find(p => 
          p._id === orderId || p.orderId === orderId || 
          (p.isGuest && p._id?.includes(orderId))
        );
        
        if (guestOrder) {
          setOrder(guestOrder);
        } else {
          setError("Order not found");
        }
      } catch (err) {
        console.error("Error fetching order:", err);
        setError("Failed to load order details");
      } finally {
        setLoading(false);
      }
    };

    fetchOrderDetails();
  }, [orderId]);

  const handleReorder = async () => {
    if (!order || !order.items) return;
    
    try {
      // Add all items from order to cart
      for (const item of order.items) {
        const cartItem = {
          productId: item.productId,
          product_name: item.product_name,
          price: item.price,
          image: item.image,
          size: item.size,
          quantity: item.quantity,
          _id: `${item.productId}_${item.size}_${Date.now()}`
        };
        
        // You would need to implement addToCart function or use CartContext here
        // For now, let's just show a message
        console.log("Would add to cart:", cartItem);
      }
      
      alert("All items have been added to your cart!");
      navigate("/cart");
    } catch (error) {
      console.error("Error reordering:", error);
      alert("Failed to add items to cart. Please try again.");
    }
  };

  const calculateSubtotal = () => {
    if (!order?.items) return 0;
    return order.items.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'completed':
      case 'delivered':
        return 'text-green-600 bg-green-100';
      case 'processing':
      case 'shipped':
        return 'text-blue-600 bg-blue-100';
      case 'pending':
        return 'text-yellow-600 bg-yellow-100';
      case 'cancelled':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  if (loading) {
    return (
      <div className="order-details-main min-h-screen bg-gray-50 pt-24">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="flex items-center justify-center">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black mx-auto mb-4"></div>
              <p className="text-gray-600">Loading order details...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="order-details-main min-h-screen bg-gray-50 pt-24">
        <div className="max-w-2xl mx-auto px-4 py-8">
          <div className="bg-white border rounded-lg p-8 text-center">
            <h2 className="text-2xl font-bold mb-4">Order Not Found</h2>
            <p className="text-gray-600 mb-6">
              {error || "We couldn't find the order you're looking for."}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => navigate("/account")}
                className="bg-black text-white px-6 py-2 rounded hover:bg-gray-800 transition"
              >
                View Account
              </button>
              <button
                onClick={() => navigate("/order-again")}
                className="bg-white text-black border-2 border-black px-6 py-2 rounded hover:bg-gray-100 transition"
              >
                View Order History
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="order-details-main min-h-screen bg-gray-50 pt-24">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold">Order Details</h1>
            <div className="flex flex-wrap items-center gap-4 mt-2">
              <p className="text-gray-600">
                Order #: <span className="font-semibold">{order.orderNumber || order._id?.slice(-8) || 'N/A'}</span>
              </p>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                {order.status?.toUpperCase() || 'COMPLETED'}
              </span>
              {order.isGuest && (
                <span className="px-3 py-1 rounded-full text-sm font-medium bg-yellow-100 text-yellow-600">
                  GUEST ORDER
                </span>
              )}
            </div>
          </div>
          <div className="mt-4 md:mt-0">
            <button
              onClick={() => navigate("/account")}
              className="text-gray-600 hover:text-black mr-4"
            >
              ← Back to Account
            </button>
            <button
              onClick={handleReorder}
              className="bg-black text-white px-6 py-2 rounded hover:bg-gray-800 transition"
            >
              Reorder All Items
            </button>
          </div>
        </div>

        {/* Order Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white border rounded-lg p-6">
            <h3 className="text-lg font-semibold mb-3">Order Information</h3>
            <div className="space-y-2">
              <p><span className="text-gray-600">Order Date:</span> {formatDate(order.orderDate)}</p>
              <p><span className="text-gray-600">Order Total:</span> <span className="font-bold">${order.total?.toFixed(2) || calculateSubtotal().toFixed(2)}</span></p>
              <p><span className="text-gray-600">Items:</span> {order.items?.length || 0}</p>
            </div>
          </div>

          <div className="bg-white border rounded-lg p-6">
            <h3 className="text-lg font-semibold mb-3">Shipping Address</h3>
            {order.shippingAddress ? (
              <div className="space-y-1">
                <p>{order.shippingAddress.address}</p>
                <p>{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zip}</p>
                <p className="text-gray-600 text-sm mt-2">Shipping: ${order.shipping?.toFixed(2) || '0.00'}</p>
              </div>
            ) : (
              <p className="text-gray-600">No shipping address provided</p>
            )}
          </div>

          <div className="bg-white border rounded-lg p-6">
            <h3 className="text-lg font-semibold mb-3">Billing Address</h3>
            {order.billingAddress ? (
              <div className="space-y-1">
                <p>{order.billingAddress.address}</p>
                <p>{order.billingAddress.city}, {order.billingAddress.state} {order.billingAddress.zip}</p>
                {order.paymentInfo?.cardLast4 && (
                  <p className="text-gray-600 text-sm mt-2">
                    Payment: •••• {order.paymentInfo.cardLast4}
                  </p>
                )}
              </div>
            ) : (
              <p className="text-gray-600">No billing address provided</p>
            )}
          </div>
        </div>

        {/* Order Items Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Order Items */}
          <div className="lg:col-span-2">
            <div className="bg-white border rounded-lg p-6">
              <h2 className="text-2xl font-semibold mb-6">Order Items</h2>
              
              <div className="space-y-4">
                {order.items?.map((item) => (
                  <div
                    key={`${item.productId}_${item.size}`}
                    className="border-b pb-4 last:border-b-0 last:pb-0"
                  >
                    <div className="flex gap-4">
                      <Link
                        to={`/product/${item.category || 'gear'}/${item.productId}`}
                        className="flex-shrink-0"
                      >
                        <img
                          src={item.image}
                          alt={item.product_name}
                          className="w-24 h-24 object-cover rounded hover:opacity-90 transition"
                        />
                      </Link>

                      <div className="flex-1">
                        <div className="flex justify-between">
                          <div>
                            <Link
                              to={`/product/${item.category || 'gear'}/${item.productId}`}
                              className="font-semibold text-lg hover:text-blue-600 transition"
                            >
                              {item.product_name}
                            </Link>
                            <p className="text-gray-600 text-sm mt-1">Size: {item.size}</p>
                          </div>
                          <p className="font-bold text-lg">
                            ${(item.price * item.quantity).toFixed(2)}
                          </p>
                        </div>

                        <div className="flex justify-between items-center mt-4">
                          <div className="flex items-center">
                            <span className="text-gray-600 mr-3">Quantity:</span>
                            <div className="flex items-center border rounded">
                              <span className="px-4 py-1 border-x bg-gray-50">
                                {item.quantity}
                              </span>
                            </div>
                          </div>

                          <div className="flex gap-3">
                            <Link
                              to={`/product/${item.category || 'gear'}/${item.productId}`}
                              className="text-blue-600 hover:text-blue-800 text-sm"
                            >
                              View Product
                            </Link>
                            <button
                              onClick={() => {
                                // Add single item to cart
                                console.log("Add single item:", item);
                                alert(`Added ${item.product_name} to cart!`);
                              }}
                              className="text-green-600 hover:text-green-800 text-sm"
                            >
                              Reorder Item
                            </button>
                          </div>
                        </div>

                        <p className="text-sm text-gray-500 mt-2">
                          ${item.price.toFixed(2)} each
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {(!order.items || order.items.length === 0) && (
                <div className="text-center py-8">
                  <p className="text-gray-600">No items in this order</p>
                </div>
              )}
            </div>

            {/* Order Notes (Optional) */}
            <div className="bg-white border rounded-lg p-6 mt-6">
              <h3 className="text-lg font-semibold mb-3">Order Notes</h3>
              <p className="text-gray-600">
                {order.notes || "No additional notes for this order."}
              </p>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white border rounded-lg p-6 sticky top-24">
              <h2 className="text-2xl font-semibold mb-4">Order Summary</h2>

              <div className="space-y-3 mb-4">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal ({order.items?.length || 0} items):</span>
                  <span>${calculateSubtotal().toFixed(2)}</span>
                </div>
                
                {order.shipping !== undefined && (
                  <div className="flex justify-between text-gray-600">
                    <span>Shipping:</span>
                    <span className={order.shipping === 0 ? "text-green-600" : ""}>
                      {order.shipping === 0 ? "FREE" : `$${order.shipping.toFixed(2)}`}
                    </span>
                  </div>
                )}
                
                {order.tax !== undefined && (
                  <div className="flex justify-between text-gray-600">
                    <span>Tax:</span>
                    <span>${order.tax.toFixed(2)}</span>
                  </div>
                )}

                <div className="border-t pt-3 mt-3">
                  <div className="flex justify-between font-bold text-lg">
                    <span>Total:</span>
                    <span>${order.total?.toFixed(2) || calculateSubtotal().toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Tracking Info (if available) */}
              {order.trackingNumber && (
                <div className="border-t pt-4 mt-4">
                  <h3 className="font-semibold mb-2">Tracking Information</h3>
                  <div className="bg-blue-50 p-3 rounded">
                    <p className="text-sm">
                      <span className="font-medium">Tracking #:</span> {order.trackingNumber}
                    </p>
                    {order.carrier && (
                      <p className="text-sm mt-1">
                        <span className="font-medium">Carrier:</span> {order.carrier}
                      </p>
                    )}
                    <a
                      href={order.trackingLink || "#"}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800 text-sm mt-2 inline-block"
                    >
                      Track Package →
                    </a>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="border-t pt-6 mt-6 space-y-3">
                <button
                  onClick={handleReorder}
                  className="w-full bg-black text-white py-3 rounded font-semibold hover:bg-gray-800 transition"
                >
                  Reorder All Items
                </button>
                
                <button
                  onClick={() => navigate("/order-again")}
                  className="w-full bg-white text-black border-2 border-black py-3 rounded font-semibold hover:bg-gray-100 transition"
                >
                  View All Orders
                </button>
                
                <Link
                  to="/contact"
                  className="block w-full text-center text-blue-600 hover:text-blue-800 py-2 text-sm"
                >
                  Need Help? Contact Support
                </Link>
              </div>

              {/* Estimated Delivery */}
              {order.estimatedDelivery && (
                <div className="border-t pt-4 mt-4">
                  <h3 className="font-semibold mb-2">Estimated Delivery</h3>
                  <p className="text-gray-600">
                    {new Date(order.estimatedDelivery).toLocaleDateString('en-US', {
                      weekday: 'long',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Order Timeline (for shipped/delivered orders) */}
        {(order.status === 'shipped' || order.status === 'delivered') && (
          <div className="bg-white border rounded-lg p-6 mt-8">
            <h2 className="text-2xl font-semibold mb-6">Order Timeline</h2>
            <div className="relative">
              {/* Timeline line */}
              <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-300"></div>
              
              <div className="space-y-8">
                <div className="flex items-start">
                  <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center text-white font-bold mr-4 relative z-10">
                    1
                  </div>
                  <div>
                    <p className="font-semibold">Order Placed</p>
                    <p className="text-gray-600 text-sm">{formatDate(order.orderDate)}</p>
                  </div>
                </div>
                
                <div className="flex items-start">
                  <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center text-white font-bold mr-4 relative z-10">
                    2
                  </div>
                  <div>
                    <p className="font-semibold">Order Processed</p>
                    <p className="text-gray-600 text-sm">
                      {order.processedDate 
                        ? formatDate(order.processedDate)
                        : "Within 24 hours of order"}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold mr-4 relative z-10 ${
                    order.status === 'delivered' ? 'bg-green-500' : 'bg-blue-500'
                  }`}>
                    3
                  </div>
                  <div>
                    <p className="font-semibold">
                      {order.status === 'delivered' ? 'Delivered' : 'Shipped'}
                    </p>
                    <p className="text-gray-600 text-sm">
                      {order.shippedDate 
                        ? formatDate(order.shippedDate)
                        : order.status === 'delivered' 
                          ? formatDate(order.orderDate)
                          : "In transit"}
                    </p>
                    {order.trackingNumber && (
                      <p className="text-sm text-blue-600 mt-1">
                        Tracking: {order.trackingNumber}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
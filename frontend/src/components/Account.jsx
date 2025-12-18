// pages/Account.jsx
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { Link } from 'react-router-dom';
import "./Account.css";

export default function Account() {
    const { user, logout } = useAuth();
    const { cartItems, loading: cartLoading } = useCart();
    const { wishlistItems, loading: wishlistLoading, removeFromWishlist } = useWishlist();
    const [purchaseHistory, setPurchaseHistory] = useState([]);
    const [loading, setLoading] = useState(true);

    // Fetch purchase history from database
    useEffect(() => {
        const fetchPurchaseHistory = async () => {
            if (user?._id) {
                try {
                    const response = await fetch(`http://localhost:5000/api/orders/user/${user._id}`);
                    if (response.ok) {
                        const data = await response.json();
                        setPurchaseHistory(data);
                    }
                } catch (error) {
                    console.error('Error fetching purchase history:', error);
                }
            } else {
                // For guest users, check localStorage
                const guestPurchases = localStorage.getItem('guestPurchases');
                if (guestPurchases) {
                    try {
                        setPurchaseHistory(JSON.parse(guestPurchases));
                    } catch (error) {
                        console.error('Error parsing guest purchases:', error);
                    }
                }
            }
            setLoading(false);
        };

        fetchPurchaseHistory();
    }, [user]);

    // Calculate cart total
    const calculateCartTotal = () => {
        return cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
    };

    // Calculate wishlist total value
    const calculateWishlistTotal = () => {
        return wishlistItems.reduce((total, item) => total + item.price, 0);
    };

    return (
        <div className="account-main-container min-h-screen bg-gray-50 py-8">
            <div className="account-secondary-container container mx-auto px-4">
                <h1 className="text-3xl font-bold mb-8">My Account</h1>

                {/* Profile Information */}
                <div className="account-info-top bg-white rounded-lg shadow-md p-6 mb-8">
                    <h2 className="text-xl font-semibold mb-4">Profile Information</h2>
                    <div className="space-y-3">
                        <div className="flex items-center">
                            <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center text-white text-2xl font-bold mr-4">
                                {user?.email?.charAt(0).toUpperCase() || 'G'}
                            </div>
                            <div>
                                <p className="text-lg font-medium">{user?.email || 'Guest User'}</p>
                                {user?.createdAt && (
                                    <p className="text-gray-600">Member since {new Date(user.createdAt).toLocaleDateString()}</p>
                                )}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                            <div>
                                <label className="block text-gray-600 text-sm mb-1">Email</label>
                                <p className="font-medium">{user?.email || 'Not available for guest users'}</p>
                            </div>
                            <div>
                                <label className="block text-gray-600 text-sm mb-1">Date of Birth</label>
                                <p className="font-medium">
                                    {user?.dateOfBirth ? new Date(user.dateOfBirth).toLocaleDateString() : 'Not set'}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Shopping Cart Preview */}
                <div className="account-info-top bg-white rounded-lg shadow-md p-6 mb-8">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-semibold">Shopping Cart</h2>
                        <Link className="text-blue-600 hover:text-blue-800" to="/cart">
                            View Full Cart
                        </Link>
                    </div>

                    {cartLoading ? (
                        <div className="bg-gray-50 p-4 rounded">
                            <p className="text-gray-600">Loading cart...</p>
                        </div>
                    ) : cartItems.length === 0 ? (
                        <div className="bg-gray-50 p-4 rounded">
                            <p className="text-gray-600">Your cart is currently empty</p>
                            <Link to="/gear" className="text-blue-600 hover:text-blue-800 mt-2 inline-block">
                                Start Shopping
                            </Link>
                        </div>
                    ) : (
                        <div className="bg-white border rounded-lg p-4">
                            <div className="space-y-3 max-h-64 overflow-y-auto account-cart-scroll">
                                {cartItems.slice(0, 3).map((item) => (
                                    <div key={item._id} className="flex items-center border-b pb-3 last:border-b-0 last:pb-0">
                                        <Link to={`/product/${item.category || 'gear'}/${item.productId}`} className="flex-shrink-0 mr-4">
                                            <img
                                                src={item.image}
                                                alt={item.product_name}
                                                className="w-16 h-16 object-cover rounded hover:opacity-90 transition"
                                            />
                                        </Link>
                                        <div className="flex-1">
                                            <Link
                                                to={`/product/${item.category || 'gear'}/${item.productId}`}
                                                className="font-medium text-sm hover:text-blue-600 transition"
                                            >
                                                {item.product_name}
                                            </Link>
                                            <p className="text-gray-600 text-xs">Size: {item.size}</p>
                                            <p className="text-gray-600 text-xs">Qty: {item.quantity}</p>
                                        </div>
                                        <p className="font-semibold text-sm">
                                            ${(item.price * item.quantity).toFixed(2)}
                                        </p>
                                    </div>
                                ))}
                                {cartItems.length > 3 && (
                                    <div className="text-center pt-2">
                                        <p className="text-gray-500 text-sm">
                                            +{cartItems.length - 3} more items in cart
                                        </p>
                                    </div>
                                )}
                            </div>
                            <div className="mt-4 pt-4 border-t">
                                <div className="flex justify-between font-semibold">
                                    <span>Cart Total:</span>
                                    <span>${calculateCartTotal().toFixed(2)}</span>
                                </div>
                                <div className="mt-3 flex justify-between">
                                    <Link
                                        to="/cart"
                                        className="text-blue-600 hover:text-blue-800 text-sm"
                                    >
                                        Edit Cart
                                    </Link>
                                    <Link
                                        to="/checkout"
                                        className="bg-black text-white px-4 py-2 rounded text-sm hover:bg-gray-800 transition"
                                    >
                                        Checkout
                                    </Link>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Wishlist Preview */}
                <div className="account-info-top bg-white rounded-lg shadow-md p-6 mb-8">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-semibold">Wishlist</h2>
                        <Link className="text-blue-600 hover:text-blue-800" to="/wishlist">
                            View Full Wishlist
                        </Link>
                    </div>

                    {wishlistLoading ? (
                        <div className="bg-gray-50 p-4 rounded">
                            <p className="text-gray-600">Loading wishlist...</p>
                        </div>
                    ) : wishlistItems.length === 0 ? (
                        <div className="bg-gray-50 p-4 rounded">
                            <p className="text-gray-600">Your wishlist is currently empty</p>
                            <Link to="/gear" className="text-blue-600 hover:text-blue-800 mt-2 inline-block">
                                Browse Products
                            </Link>
                        </div>
                    ) : (
                        <div className="bg-white border rounded-lg p-4">
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                                {wishlistItems.slice(0, 3).map((item) => (
                                    <div key={item.productId} className="relative">
                                        <Link to={`/product/${item.category || 'gear'}/${item.productId}`}>
                                            <img
                                                src={item.image}
                                                alt={item.product_name}
                                                className="w-full h-32 object-cover rounded hover:opacity-90 transition"
                                            />
                                            <div className="absolute top-2 right-2">
                                                <button
                                                    onClick={(e) => {
                                                        e.preventDefault();
                                                        e.stopPropagation();
                                                        removeFromWishlist(item.productId);
                                                    }}
                                                    className="bg-red-600 text-white p-1 rounded-full hover:bg-red-700 transition"
                                                >
                                                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                                        <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                                                    </svg>
                                                </button>
                                            </div>
                                        </Link>
                                        <div className="mt-2">
                                            <Link
                                                to={`/product/${item.category || 'gear'}/${item.productId}`}
                                                className="text-sm font-medium truncate block hover:text-blue-600 transition"
                                            >
                                                {item.product_name}
                                            </Link>
                                            <p className="text-sm text-gray-600">${item.price.toFixed(2)}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            {wishlistItems.length > 3 && (
                                <div className="text-center pt-4 border-t mt-4">
                                    <p className="text-gray-500 text-sm">
                                        +{wishlistItems.length - 3} more items in wishlist
                                    </p>
                                </div>
                            )}
                            <div className="mt-4 flex justify-between">
                                <Link
                                    to="/wishlist"
                                    className="text-blue-600 hover:text-blue-800 text-sm"
                                >
                                    View Full Wishlist
                                </Link>
                                <Link
                                    to="/gear"
                                    className="bg-black text-white px-4 py-2 rounded text-sm hover:bg-gray-800 transition"
                                >
                                    Add More Items
                                </Link>
                            </div>
                            <div className="mt-2 text-sm text-gray-600">
                                <p>Wishlist value: ${calculateWishlistTotal().toFixed(2)}</p>
                            </div>
                        </div>
                    )}
                </div>

                {/* Purchase History */}
                <div className="account-info-top bg-white rounded-lg shadow-md p-6 mb-8">
                    <h2 className="text-xl font-semibold mb-4">Purchase History</h2>
                    {loading ? (
                        <div className="bg-gray-50 p-4 rounded">
                            <p className="text-gray-600">Loading purchase history...</p>
                        </div>
                    ) : purchaseHistory.length === 0 ? (
                        <div className="bg-gray-50 p-4 rounded">
                            <p className="text-gray-600">No purchases yet</p>
                            <Link to="/gear" className="text-blue-600 hover:text-blue-800 mt-2 inline-block">
                                Start Shopping
                            </Link>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {purchaseHistory.slice(0, 5).map((order) => (
                                <div key={order._id || order.orderId} className="border rounded-lg p-4">
                                    <div className="flex justify-between items-start mb-2">
                                        <div>
                                            <p className="font-semibold">Order #{order.orderNumber || order._id?.slice(-8) || 'N/A'}</p>
                                            <p className="text-sm text-gray-600">
                                                {new Date(order.orderDate).toLocaleDateString()}
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-bold">${order.total?.toFixed(2) || '0.00'}</p>
                                            <p className={`text-xs ${order.status === 'completed' ? 'text-green-600' : 'text-yellow-600'}`}>
                                                {order.status || 'completed'}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="text-sm text-gray-600 mb-2">
                                        <p>Items: {order.items?.length || 0}</p>
                                        {order.isGuest && <p className="text-yellow-600 text-xs">Guest Purchase</p>}
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <Link
                                            to={`/order/${order._id || order.orderId}`}
                                            className="text-blue-600 hover:text-blue-800 text-sm"
                                        >
                                            View Details
                                        </Link>
                                        <Link
                                            to="/order-again"
                                            className="text-green-600 hover:text-green-800 text-sm"
                                        >
                                            Order Again
                                        </Link>
                                    </div>
                                </div>
                            ))}
                            {purchaseHistory.length > 5 && (
                                <div className="text-center">
                                    <Link
                                        to="/order-again"
                                        className="text-blue-600 hover:text-blue-800"
                                    >
                                        View All Purchase History
                                    </Link>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Account Actions */}
                <div className="account-info-top bg-white rounded-lg shadow-md p-6">
                    <div className="border-t pt-6">
                        {user ? (
                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
                                <div>
                                    <button
                                        onClick={logout}
                                        className="bg-red-600 text-white px-6 py-2 rounded hover:bg-red-700 transition"
                                    >
                                        Logout
                                    </button>
                                    <p className="text-sm text-gray-600 mt-2">
                                        Signed in as {user.email}
                                    </p>
                                </div>
                                <div className="flex flex-wrap gap-3">
                                    <Link
                                        to="/settings"
                                        className="text-gray-600 hover:text-black text-sm"
                                    >
                                        Account Settings
                                    </Link>
                                    <Link
                                        to="/order-again"
                                        className="text-gray-600 hover:text-black text-sm"
                                    >
                                        Order History
                                    </Link>
                                    <Link
                                        to="/returns"
                                        className="text-gray-600 hover:text-black text-sm"
                                    >
                                        Returns & Refunds
                                    </Link>
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                <div>
                                    <h3 className="font-semibold mb-2">Benefits of creating an account:</h3>
                                    <ul className="text-sm text-gray-600 space-y-1">
                                        <li>✓ Save your purchase history</li>
                                        <li>✓ Access saved wishlists across devices</li>
                                        <li>✓ Faster checkout with saved addresses</li>
                                        <li>✓ Track orders and receive notifications</li>
                                        <li>✓ Exclusive member discounts</li>
                                    </ul>
                                </div>
                                <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-3">
                                    <Link
                                        to="/login"
                                        className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 transition text-center"
                                    >
                                        Login to Your Account
                                    </Link>
                                    <Link
                                        to="/signup"
                                        className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700 transition text-center"
                                    >
                                        Create New Account
                                    </Link>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Quick Stats (Optional) */}
                {(user && (cartItems.length > 0 || wishlistItems.length > 0 || purchaseHistory.length > 0)) && (
                    <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="bg-white rounded-lg shadow p-6 text-center">
                            <div className="text-3xl font-bold text-blue-600">{cartItems.length}</div>
                            <p className="text-gray-600 mt-2">Items in Cart</p>
                            <p className="text-sm text-gray-500 mt-1">${calculateCartTotal().toFixed(2)} total</p>
                        </div>
                        <div className="bg-white rounded-lg shadow p-6 text-center">
                            <div className="text-3xl font-bold text-pink-600">{wishlistItems.length}</div>
                            <p className="text-gray-600 mt-2">Saved Wishlist Items</p>
                            <p className="text-sm text-gray-500 mt-1">${calculateWishlistTotal().toFixed(2)} value</p>
                        </div>
                        <div className="bg-white rounded-lg shadow p-6 text-center">
                            <div className="text-3xl font-bold text-green-600">{purchaseHistory.length}</div>
                            <p className="text-gray-600 mt-2">Total Orders</p>
                            <p className="text-sm text-gray-500 mt-1">
                                ${purchaseHistory.reduce((total, order) => total + (order.total || 0), 0).toFixed(2)} spent
                            </p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
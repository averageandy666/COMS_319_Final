import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useWishlist } from "../context/WishlistContext";
import { useCart } from "../context/CartContext";

export default function Wishlist() {
    const navigate = useNavigate();
    const {
        wishlistItems,
        loading,
        removeFromWishlist,
        moveToCart,
        clearWishlist,
        loadWishlist
    } = useWishlist();

    const { addToCart } = useCart();
    const [addingToCart, setAddingToCart] = useState({});

    useEffect(() => {
        loadWishlist();
    }, []);

    const handleRemoveItem = async (productId) => {
        await removeFromWishlist(productId);
    };

    const handleMoveToCart = async (productId, item) => {
        setAddingToCart(prev => ({ ...prev, [productId]: true }));

        try {
            const result = await moveToCart(productId, 1, item.size);

            if (result.success && result.item) {
                await addToCart(result.item);

                await removeFromWishlist(productId);

                alert(`${item.product_name} moved to cart!`);
            }
        } catch (error) {
            console.error('Error moving to cart:', error);
            alert('Failed to move item to cart. Please try again.');
        } finally {
            setAddingToCart(prev => ({ ...prev, [productId]: false }));
        }
    };
    const addToDatabaseWishlist = async (item) => {
        try {
            const response = await fetch(`http://localhost:5000/api/wishlist/${user._id}/items`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(item)
            });

            const data = await response.json();
            console.log('Database wishlist response:', data);

            if (response.ok) {
                await loadWishlistFromDatabase();
                return { success: true, message: 'Item added to wishlist' };
            } else {
               
                return {
                    success: false,
                    message: data.error || data.message || 'Failed to add to wishlist'
                };
            }
        } catch (error) {
            console.error('Error adding to database wishlist:', error);
            return { success: false, message: 'Network error. Please try again.' };
        }
    };

    const handleMoveAllToCart = async () => {
        if (wishlistItems.length === 0) return;

        const confirmed = window.confirm(`Move all ${wishlistItems.length} items to cart?`);
        if (!confirmed) return;

        try {
            for (const item of wishlistItems) {
                const result = await moveToCart(item.productId, 1, item.size);
                if (result.success && result.item) {
                    await addToCart(result.item);
                }
            }

            await clearWishlist();

            alert(`All ${wishlistItems.length} items moved to cart!`);
            navigate('/cart');
        } catch (error) {
            console.error('Error moving all to cart:', error);
            alert('Failed to move items to cart. Please try again.');
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen pt-24 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black mx-auto mb-4"></div>
                    <p>Loading wishlist...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 pt-24">
            <div className="max-w-7xl mx-auto px-4 py-8">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-4xl font-bold">My Wishlist</h1>
                        <p className="text-gray-600 mt-2">
                            {wishlistItems.length} {wishlistItems.length === 1 ? 'item' : 'items'}
                        </p>
                    </div>

                    {wishlistItems.length > 0 && (
                        <div className="flex gap-3">
                            <button
                                onClick={handleMoveAllToCart}
                                className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700 transition"
                            >
                                Move All to Cart
                            </button>
                            <button
                                onClick={() => {
                                    if (window.confirm("Are you sure you want to clear your wishlist?")) {
                                        clearWishlist();
                                    }
                                }}
                                className="text-red-600 hover:text-red-700 text-sm"
                            >
                                Clear Wishlist
                            </button>
                        </div>
                    )}
                </div>

                {wishlistItems.length === 0 ? (
                    <div className="bg-white border rounded-lg p-8 text-center">
                        <div className="text-6xl mb-4 text-gray-300">❤️</div>
                        <h2 className="text-2xl font-bold mb-4">Your wishlist is empty</h2>
                        <p className="text-gray-600 mb-6">
                            Save items you love to your wishlist. Review them anytime and easily move them to your cart.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <button
                                onClick={() => navigate("/gear")}
                                className="bg-black text-white px-6 py-2 rounded hover:bg-gray-800 transition"
                            >
                                Start Shopping
                            </button>
                            <button
                                onClick={() => navigate("/order-again")}
                                className="bg-white text-black border-2 border-black px-6 py-2 rounded hover:bg-gray-100 transition"
                            >
                                Shop Previous Orders
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                        {/* Wishlist Items */}
                        <div className="lg:col-span-3">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {wishlistItems.map((item) => (
                                    <div
                                        key={item.productId}
                                        className="bg-white border rounded-lg overflow-hidden hover:shadow-lg transition"
                                    >
                                        <Link to={`/product/${item.category || 'gear'}/${item.productId}`}>
                                            <img
                                                src={item.image}
                                                alt={item.product_name}
                                                className="w-full h-64 object-cover hover:opacity-90 transition"
                                            />
                                        </Link>

                                        <div className="p-4">
                                            <Link
                                                to={`/product/${item.category || 'gear'}/${item.productId}`}
                                                className="font-semibold text-lg hover:text-blue-600 transition line-clamp-2"
                                            >
                                                {item.product_name}
                                            </Link>

                                            <p className="text-gray-600 text-sm mt-1">
                                                Size: {item.size || 'One Size'}
                                            </p>

                                            <p className="font-bold text-lg mt-2">
                                                ${item.price.toFixed(2)}
                                            </p>

                                            <div className="flex gap-2 mt-4">
                                                <button
                                                    onClick={() => handleMoveToCart(item.productId, item)}
                                                    disabled={addingToCart[item.productId]}
                                                    className="flex-1 bg-black text-white py-2 rounded hover:bg-gray-800 transition disabled:bg-gray-400"
                                                >
                                                    {addingToCart[item.productId] ? (
                                                        <span className="flex items-center justify-center">
                                                            <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></span>
                                                            Adding...
                                                        </span>
                                                    ) : (
                                                        'Move to Cart'
                                                    )}
                                                </button>

                                                <button
                                                    onClick={() => handleRemoveItem(item.productId)}
                                                    className="p-2 text-red-600 hover:text-red-700 hover:bg-red-50 rounded transition"
                                                    title="Remove from wishlist"
                                                >
                                                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                                        <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                                                    </svg>
                                                </button>
                                            </div>

                                            {item.stock_status && (
                                                <p className={`text-sm mt-2 ${item.stock_status.toLowerCase().includes('in stock')
                                                        ? 'text-green-600'
                                                        : 'text-red-600'
                                                    }`}>
                                                    {item.stock_status}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Wishlist Summary */}
                        <div className="lg:col-span-1">
                            <div className="bg-white border rounded-lg p-6 sticky top-24">
                                <h2 className="text-2xl font-semibold mb-4">Wishlist Summary</h2>

                                <div className="space-y-2 mb-4">
                                    <div className="flex justify-between text-gray-600">
                                        <span>Items:</span>
                                        <span>{wishlistItems.length}</span>
                                    </div>

                                    <div className="flex justify-between text-gray-600">
                                        <span>Total Value:</span>
                                        <span>
                                            ${wishlistItems.reduce((total, item) => total + item.price, 0).toFixed(2)}
                                        </span>
                                    </div>

                                    <div className="border-t pt-2 mt-2">
                                        <div className="flex justify-between font-bold text-lg">
                                            <span>Average Price:</span>
                                            <span>
                                                ${(wishlistItems.length > 0
                                                    ? wishlistItems.reduce((total, item) => total + item.price, 0) / wishlistItems.length
                                                    : 0
                                                ).toFixed(2)}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <button
                                    onClick={handleMoveAllToCart}
                                    className="w-full bg-green-600 text-white py-3 rounded font-semibold hover:bg-green-700 transition mb-3"
                                >
                                    Move All to Cart
                                </button>

                                <button
                                    onClick={() => navigate("/gear")}
                                    className="w-full bg-white text-black border-2 border-black py-3 rounded font-semibold hover:bg-gray-100 transition"
                                >
                                    Continue Shopping
                                </button>

                                {/* Share Wishlist Feature (Optional) */}
                                <div className="border-t pt-4 mt-4">
                                    <h3 className="font-semibold mb-2">Share Your Wishlist</h3>
                                    <p className="text-gray-600 text-sm mb-3">
                                        Let friends and family know what you'd love to receive!
                                    </p>
                                    <button
                                        onClick={() => {
                                            const wishlistUrl = `${window.location.origin}/wishlist/share/${Date.now()}`;
                                            navigator.clipboard.writeText(wishlistUrl);
                                            alert('Wishlist link copied to clipboard!');
                                        }}
                                        className="w-full bg-blue-600 text-white py-2 rounded text-sm hover:bg-blue-700 transition"
                                    >
                                        Copy Shareable Link
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Recently Viewed (Optional) */}
                {wishlistItems.length > 0 && (
                    <div className="mt-12">
                        <h2 className="text-2xl font-bold mb-6">You might also like</h2>
                        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                            {/* Add recently viewed or recommended products here */}
                            <div className="text-center text-gray-500">
                                <p className="text-sm">Browse more products to see recommendations</p>
                                <button
                                    onClick={() => navigate("/gear")}
                                    className="text-blue-600 hover:text-blue-800 text-sm mt-2"
                                >
                                    Browse Products →
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
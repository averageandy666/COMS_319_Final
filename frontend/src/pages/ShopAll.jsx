import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";

export default function ShopAll() {
  const [searchParams] = useSearchParams();
  const category = searchParams.get("category");

  // All products - you'll want to populate this with your actual product data
  const [allProducts] = useState([
    // Men's Suits
    {
      id: 1,
      name: "Men's Competition Suit",
      price: 89.99,
      category: "mens",
      image: "/assets/myotherimages/mens-suit-1.png",
      description: "High-performance racing suit",
    },
    {
      id: 2,
      name: "Men's Training Suit",
      price: 45.99,
      category: "mens",
      image: "/assets/myotherimages/mens-suit-2.png",
      description: "Durable training swimsuit",
    },
    // Women's Suits
    {
      id: 3,
      name: "Women's Competition Suit",
      price: 95.99,
      category: "womens",
      image: "/assets/myotherimages/womens-suit-1.png",
      description: "Elite racing swimsuit",
    },
    {
      id: 4,
      name: "Women's Training Suit",
      price: 49.99,
      category: "womens",
      image: "/assets/myotherimages/womens-suit-2.png",
      description: "Chlorine-resistant training suit",
    },
    // Swim Gear
    {
      id: 5,
      name: "Racing Goggles",
      price: 29.99,
      category: "gear",
      image: "/assets/myotherimages/goggles.png",
      description: "Anti-fog competition goggles",
    },
    {
      id: 6,
      name: "Swim Cap",
      price: 12.99,
      category: "gear",
      image: "/assets/myotherimages/cap.png",
      description: "Silicone swim cap",
    },
    {
      id: 7,
      name: "Training Fins",
      price: 34.99,
      category: "gear",
      image: "/assets/myotherimages/fins.png",
      description: "Improve technique and speed",
    },
    {
      id: 8,
      name: "Kickboard",
      price: 19.99,
      category: "gear",
      image: "/assets/myotherimages/kickboard.png",
      description: "Essential training tool",
    },
  ]);

  // Filter products based on category
  const filteredProducts = category
    ? allProducts.filter((product) => product.category === category)
    : allProducts;

  // Get page title based on category
  const getPageTitle = () => {
    if (category === "mens") return "Men's Suits";
    if (category === "womens") return "Women's Suits";
    if (category === "gear") return "Swim Gear";
    return "Shop All Products";
  };

  const handleAddToCart = (product) => {
    alert(`Added ${product.name} to cart!`);
    // TODO: Implement cart functionality
    console.log("Adding to cart:", product);
  };

  return (
    <div className="pt-24 min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-4">{getPageTitle()}</h1>
          <p className="text-gray-600">
            {category === "mens" &&
              "High-performance suits for competitive male swimmers"}
            {category === "womens" &&
              "Professional racing suits for competitive female swimmers"}
            {category === "gear" &&
              "Essential training and competition equipment"}
            {!category && "Browse our complete collection of swimwear and gear"}
          </p>
        </div>

        {/* Category Filter Buttons */}
        <div className="flex gap-3 mb-8 flex-wrap">
          <a
            href="/shop-all"
            className={`px-4 py-2 rounded border-2 transition ${
              !category
                ? "bg-blue-600 text-white border-blue-600"
                : "bg-white text-gray-700 border-gray-300 hover:border-blue-600"
            }`}
          >
            All Products
          </a>

          <a
            href="/shop-all?category=mens"
            className={`px-4 py-2 rounded border-2 transition ${
              category === "mens"
                ? "bg-blue-600 text-white border-blue-600"
                : "bg-white text-gray-700 border-gray-300 hover:border-blue-600"
            }`}
          >
            Men's Suits
          </a>

          <a
            href="/shop-all?category=womens"
            className={`px-4 py-2 rounded border-2 transition ${
              category === "womens"
                ? "bg-blue-600 text-white border-blue-600"
                : "bg-white text-gray-700 border-gray-300 hover:border-blue-600"
            }`}
          >
            Women's Suits
          </a>

          <a
            href="/shop-all?category=gear"
            className={`px-4 py-2 rounded border-2 transition ${
              category === "gear"
                ? "bg-blue-600 text-white border-blue-600"
                : "bg-white text-gray-700 border-gray-300 hover:border-blue-600"
            }`}
          >
            Swim Gear
          </a>
        </div>

        {/* Products Grid */}
        {filteredProducts.length === 0 ? (
          <div className="bg-white border rounded-lg p-8 text-center">
            <p className="text-gray-600">No products found in this category.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                className="bg-white border rounded-lg shadow hover:shadow-lg transition"
              >
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-64 object-contain bg-gray-100 rounded-t"
                />
                <div className="p-4">
                  <h3 className="font-semibold text-lg mb-2">{product.name}</h3>
                  <p className="text-gray-600 text-sm mb-3">
                    {product.description}
                  </p>
                  <p className="text-xl font-bold text-gray-800 mb-4">
                    ${product.price.toFixed(2)}
                  </p>
                  <button
                    onClick={() => handleAddToCart(product)}
                    className="w-full bg-blue-600 text-white py-2 rounded font-semibold hover:bg-blue-700 transition"
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

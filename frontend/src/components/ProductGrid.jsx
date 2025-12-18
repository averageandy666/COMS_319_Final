import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import ProductCard from "./ProductCard";
import { fetchProducts, fetchProductsByCategory } from "../api";

export default function ProductGrid({ showAll = false }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();
  const params = new URLSearchParams(location.search);
  const category = params.get("category");

  const getPageInfo = () => {
    if (showAll && !category) {
      return {
        title: "Shop All Products",
        description:
          "Browse our complete collection of swimwear and gear for all your aquatic needs.",
      };
    }
    switch (category) {
      case "mens":
        return {
          title: "Men's Suits Catalog",
          description:
            "Select from a variety of men's swim wear, suitable for everyone's needs from casual to competitive.",
        };
      case "womens":
        return {
          title: "Women's Suits Catalog",
          description:
            "Explore our range of women's swimwear — from training to racing, built for performance and comfort.",
        };
      case "gear":
        return {
          title: "Swim Gear Catalog",
          description:
            "Find high-quality gear to enhance every lap — goggles, caps, fins, and more.",
        };
      default:
        return {
          title: "Products",
          description: "Browse our collection.",
        };
    }
  };

  const pageInfo = getPageInfo();

  useEffect(() => {
    const loadProducts = async () => {
      try {
        setLoading(true);
        setError(null);

        let response;

        if (showAll && !category) {
          response = await fetchProducts();
        } else if (category) {
          response = await fetchProductsByCategory(category);
        } else {
          response = await fetchProducts();
        }

        if (!response.data || response.data.length === 0) {
          setProducts([]);
          return;
        }

        const transformedProducts = response.data.map((product) => ({
          ...product,
          _id: product._id,
          name: product.product_name,
          main_img: product.main_img,
          alt: product.main_img_alt_text || product.product_name,
          category: product.category,
          id: product._id,
          product_name: product.product_name,
          link_to_json_file: `${product.category}/${product._id}`,
        }));

        setProducts(transformedProducts);
      } catch (err) {
        console.error("Error loading products:", err);
        setError("Failed to load products. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    loadProducts();
  }, [category, showAll]);

  const handleProductClick = (productId, productCategory) => {
    const categoryToUse = productCategory || category;
    navigate(`/product/${categoryToUse}/${productId}`);
  };

  const handleAddToBasket = (e, product) => {
    e.stopPropagation();
    // Add your basket logic here
    console.log("Adding to basket:", product);
    // Example: You might want to dispatch to a context or call an API
    // addToCart(product);
  };

  if (loading) {
    return (
      <div className="text-center py-10" style={{ marginTop: "180px" }}>
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-3">Loading products from database...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-10" style={{ marginTop: "180px" }}>
        <div className="alert alert-danger" role="alert">
          {error}
          <div className="mt-2">
            <button
              className="btn btn-sm btn-outline-danger"
              onClick={() => window.location.reload()}
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="text-center py-10" style={{ marginTop: "180px" }}>
        <h3>No products found</h3>
        <p className="text-gray-500">Try selecting a different category</p>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 pb-24">
      <div className="bg-white py-1 mb-24">
        <h1
          className="mx-auto text-center font-light mb-12"
          style={{
            marginTop: "180px",
            width: "50%",
            fontSize: "60px",
            fontWeight: 350,
          }}
        >
          {pageInfo.title}
        </h1>
        <p
          className="mx-auto text-center text-gray-500 mb-36"
          style={{
            width: "40%",
            fontSize: "25px",
            fontWeight: 200,
          }}
        >
          {pageInfo.description}
        </p>

        {showAll && (
          <div className="flex gap-3 mb-8 justify-center flex-wrap">
            <a
              href="/gear"
              className={`px-4 py-2 rounded border-2 transition ${
                !category
                  ? "bg-black text-white border-black"
                  : "bg-white text-gray-700 border-gray-300 hover:border-black"
              }`}
            >
              All Products
            </a>
            <a
              href="/gear?category=mens"
              className={`px-4 py-2 rounded border-2 transition ${
                category === "mens"
                  ? "bg-black text-white border-black"
                  : "bg-white text-gray-700 border-gray-300 hover:border-black"
              }`}
            >
              Men's Suits
            </a>
            <a
              href="/gear?category=womens"
              className={`px-4 py-2 rounded border-2 transition ${
                category === "womens"
                  ? "bg-black text-white border-black"
                  : "bg-white text-gray-700 border-gray-300 hover:border-black"
              }`}
            >
              Women's Suits
            </a>
            <a
              href="/gear?category=gear"
              className={`px-4 py-2 rounded border-2 transition ${
                category === "gear"
                  ? "bg-black text-white border-black"
                  : "bg-white text-gray-700 border-gray-300 hover:border-black"
              }`}
            >
              Swim Gear
            </a>
          </div>
        )}
      </div>

      {/* Product Grid */}
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {products.map((product, idx) => (
            <div
              key={idx}
              className="bg-white border rounded shadow transition-all duration-200 hover:scale-105 hover:shadow-xl"
            >
              <div
                onClick={() => handleProductClick(product.id, product.category)}
                className="cursor-pointer"
              >
                <img
                  src={product.main_img}
                  alt={product.alt}
                  className="w-full h-64 object-cover rounded-t"
                />
                <div className="p-4">
                  <h5 className="text-lg font-medium mb-2">{product.name}</h5>
                  <p className="text-base text-gray-700 mb-2">
                    ${product.price}
                  </p>
                </div>
              </div>
              <div className="px-4 pb-4"></div>
            </div>
          ))}
        </div>

        <div className="mt-8 text-center text-gray-500">
          Showing {products.length} product{products.length !== 1 ? "s" : ""}
          {category &&
            ` in ${category.charAt(0).toUpperCase() + category.slice(1)}`}
        </div>
      </div>
    </div>
  );
}

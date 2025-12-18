import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { useCart } from "../context/CartContext";
import "./ProductPage.css";
import { useWishlist } from '../context/WishlistContext';

const ProductPage = () => {
  const { productId } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [addingToCart, setAddingToCart] = useState(false);
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const [wishlistLoading, setWishlistLoading] = useState(false);

  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const [selectedSize, setSelectedSize] = useState(null);
  const [quantity, setQuantity] = useState("1");

  const carouselRef = useRef(null);
  const sliderRef = useRef(null);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const response = await axios.get(
          `http://localhost:5000/api/products/${productId}`
        );
        setProduct(response.data);
        setLoading(false);
      } catch (err) {
        console.error("Error fetching product:", err);
        setError("Failed to load product");
        setLoading(false);
      }
    };

    if (productId) {
      fetchProduct();
    }
  }, [productId]);

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!product) return;

      const images = [
        product.main_img,
        ...product.img_list.map((img) => img.imglink),
      ];

      if (e.key === "ArrowLeft") {
        e.preventDefault();
        const newIndex =
          currentImageIndex === 0 ? images.length - 1 : currentImageIndex - 1;
        setCurrentImageIndex(newIndex);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        const newIndex =
          currentImageIndex === images.length - 1 ? 0 : currentImageIndex + 1;
        setCurrentImageIndex(newIndex);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentImageIndex, product]);

  const handleCarouselNav = (index) => {
    setCurrentImageIndex(index);

    if (sliderRef.current) {
      const slideWidth = sliderRef.current.offsetWidth;
      sliderRef.current.scrollTo({
        left: index * slideWidth,
        behavior: "smooth",
      });
    }
  };

  const handleWishlistToggle = async () => {
    if (!product) return;

    setWishlistLoading(true);

    try {
      const productId = product._id;
      const isCurrentlyInWishlist = isInWishlist(productId);

      if (isCurrentlyInWishlist) {
        await removeFromWishlist(productId);
        alert(`${product.product_name} removed from wishlist!`);
      } else {
        const wishlistItem = {
          productId: product._id,
          product_name: product.product_name,
          price: product.price,
          image: product.main_img,
          size: selectedSize || 'One Size',
          category: product.category || 'gear'
        };

        const result = await addToWishlist(wishlistItem);
        console.log('Add to wishlist result:', result);

        if (result && result.success === false) {
          alert(result.message || 'Item is already in wishlist');
        } else {
          alert(`${product.product_name} added to wishlist!`);
        }
      }
    } catch (error) {
      console.error('Error toggling wishlist:', error);
      alert('Failed to update wishlist. Please try again.');
    } finally {
      setWishlistLoading(false);
    }
  };

  useEffect(() => {
    if (sliderRef.current) {
      const slideWidth = sliderRef.current.offsetWidth;
      sliderRef.current.scrollLeft = currentImageIndex * slideWidth;
    }
  }, [currentImageIndex]);

  useEffect(() => {
    const slider = sliderRef.current;
    if (!slider) return;

    const handleScroll = () => {
      if (slider.scrollLeft % slider.offsetWidth === 0) {
        const index = Math.round(slider.scrollLeft / slider.offsetWidth);
        setCurrentImageIndex(index);
      }
    };

    slider.addEventListener("scroll", handleScroll);
    return () => slider.removeEventListener("scroll", handleScroll);
  }, []);

  const handleSizeSelect = (size) => {
    setSelectedSize(size);
  };

  const handleQuantityChange = (value) => {
    if (value === "" || /^\d+$/.test(value)) {
      const numValue = parseInt(value, 10);
      if (value === "") {
        setQuantity("");
      } else if (!isNaN(numValue) && numValue >= 1 && numValue <= 50) {
        setQuantity(value);
      }
    }
  };

  const incrementQuantity = () => {
    const numValue = parseInt(quantity, 10);
    if (isNaN(numValue)) {
      setQuantity("1");
    } else if (numValue < 50) {
      setQuantity(String(numValue + 1));
    }
  };

  const decrementQuantity = () => {
    const numValue = parseInt(quantity, 10);
    if (isNaN(numValue) || numValue <= 1) {
      setQuantity("1");
    } else {
      setQuantity(String(numValue - 1));
    }
  };

  const handleQuantityBlur = () => {
    const numValue = parseInt(quantity, 10);
    if (isNaN(numValue) || numValue < 1) {
      setQuantity("1");
    } else if (numValue > 50) {
      setQuantity("50");
    }
  };

  // UPDATED: Add to cart using CartContext
  const handleAddToCart = async () => {
    if (!selectedSize) {
      alert("Please select a size");
      return;
    }

    setAddingToCart(true);

    try {
      // Create cart item object
      const cartItem = {
        productId: product._id,
        product_name: product.product_name,
        price: product.price,
        image: product.main_img,
        size: selectedSize,
        quantity: parseInt(quantity, 10),
        _id: `${product._id}_${selectedSize}_${Date.now()}` // Generate unique ID for localStorage
      };

      // Use CartContext to add item
      await addToCart(cartItem);

      alert(
        `Added ${quantity} ${product.product_name} (Size: ${selectedSize}) to cart!`
      );

    } catch (err) {
      console.error("Error adding to cart:", err);
      alert("Failed to add item to cart. Please try again.");
    } finally {
      setAddingToCart(false);
    }
  };

  if (loading) {
    return (
      <div className="product-page-main-container">
        <div className="loading-spinner">Loading product...</div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="product-page-main-container">
        <div className="error-message">
          <h2>Product not found</h2>
          <button onClick={() => navigate("/")}>Return to Home</button>
        </div>
      </div>
    );
  }

  const allImages = [
    { src: product.main_img, alt: product.main_img_alt_text },
    ...product.img_list.map((img) => ({ src: img.imglink, alt: img.alttext })),
  ];

  return (
    <div className="product-page-main-container">
      <div className="product-page-view-buy">
        <ul id="product-page-carousel-nav" ref={carouselRef}>
          {allImages.map((img, index) => (
            <li key={index} className="product-page-carousel-nav-button">
              <button
                onClick={() => handleCarouselNav(index)}
                data-index={index}
                style={{
                  border:
                    currentImageIndex === index
                      ? "2px solid black"
                      : "1px solid rgb(198, 198, 198)",
                  padding: "2px",
                  background: "none",
                  cursor: "pointer",
                }}
              >
                <img
                  src={img.src}
                  alt={img.alt}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    display: "block",
                  }}
                />
              </button>
            </li>
          ))}
        </ul>

        <ul
          id="product-page-carousel-slider"
          ref={sliderRef}
          style={{
            overflowX: "auto",
            scrollBehavior: "smooth",
            scrollbarWidth: "none",
            msOverflowStyle: "none",
          }}
        >
          {allImages.map((img, index) => (
            <li
              key={index}
              className="product-page-carousel-slider-item"
              style={{
                minWidth: "100%",
                boxSizing: "border-box",
              }}
            >
              <img
                src={img.src}
                alt={img.alt}
                style={{
                  width: "100%",
                  height: "auto",
                  display: "block",
                }}
              />
            </li>
          ))}
        </ul>

        <div id="product-page-buy-area">
          <h1 className="product-page-buy-area-name">{product.product_name}</h1>
          <h2 className="product-page-buy-area-price">${product.price}</h2>

          <div className="product-page-buy-area-pseudo"></div>

          <h2 className="product-page-buy-area-size-text">Size</h2>

          <div className="product-page-buy-area-size-selector">
            {product.available_sizes
              .reduce((rows, size, index) => {
                if (index % 6 === 0) rows.push([]);
                rows[rows.length - 1].push(size);
                return rows;
              }, [])
              .map((row, rowIndex) => (
                <div
                  key={rowIndex}
                  className="product-page-buy-area-size-selector-row"
                >
                  {row.map((size) => (
                    <button
                      key={size}
                      className="product-page-buy-area-size-selector-button"
                      onClick={() => handleSizeSelect(size)}
                      style={{
                        border:
                          selectedSize === size
                            ? "2px solid black"
                            : "1px solid rgb(206, 206, 206)",
                        color:
                          selectedSize === size
                            ? "white"
                            : "rgb(110, 110, 110)",
                        backgroundColor:
                          selectedSize === size ? "black" : "white",
                        fontWeight: selectedSize === size ? "bold" : "normal",
                      }}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              ))}
          </div>

          <h2 className="product-page-buy-area-quanitity-text">Quantity</h2>

          <div className="product-page-buy-area-select-and-buy">
            <button
              id="product-page-buy-area-decrease-button"
              onClick={decrementQuantity}
            >
              -
            </button>

            <input
              id="product-page-buy-area-quantity-field"
              type="text"
              value={quantity}
              onChange={(e) => handleQuantityChange(e.target.value)}
              onBlur={handleQuantityBlur}
              onKeyDown={(e) => {
                if (
                  !/[0-9]/.test(e.key) &&
                  ![
                    "Backspace",
                    "Tab",
                    "ArrowLeft",
                    "ArrowRight",
                    "Delete",
                  ].includes(e.key)
                ) {
                  e.preventDefault();
                }
              }}
            />

            <button
              id="product-page-buy-area-increase-button"
              onClick={incrementQuantity}
            >
              +
            </button>

            <button
              className="product-page-buy-area-add-cart-button"
              onClick={handleAddToCart}
              disabled={addingToCart}
            >
              {addingToCart ? "Adding..." : "Add To Cart"}
            </button>
          </div>

          <h3 className="product-page-buy-area-stock-status">
            {product.stock_status}
          </h3>

          <div className="product-page-wishlist-section mt-4">
            <button
              onClick={handleWishlistToggle}
              disabled={wishlistLoading}
              className={`product-page-wishlist-button flex items-center justify-center gap-2 w-full py-3 rounded font-semibold transition ${isInWishlist(product?._id)
                ? 'bg-red-100 text-red-700 hover:bg-red-200'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
            >
              {wishlistLoading ? (
                <>
                  <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-current"></span>
                  Processing...
                </>
              ) : isInWishlist(product?._id) ? (
                <>
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
                  </svg>
                  Remove from Wishlist
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                  Add to Wishlist
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="product-page-pseudo"></div>

      <div id="product-page-info">
        <h1 id="product-page-product-info-text">
          <b>Product Information</b>
        </h1>
        <div id="product-page-product-info">{product.description}</div>

        <h1 id="product-page-product-shipping-text">
          <b>Shipping & Returns</b>
        </h1>

        <div id="product-page-shipping-info">
          <h6>
            <b>Shipping</b>
          </h6>
          <ul className="product-page-shipping-return-list">
            <li>
              <b>Processing Time:</b> Orders are typically processed within 1-2
              business days.
            </li>
            <li>
              <b>Shipping Methods:</b> We offer standard and expedited shipping
              options at checkout.
            </li>
            <li>
              <b>Tracking:</b> A tracking number will be provided once your
              order is dispatched.
            </li>
            <li>
              <b>International Shipping:</b> We currently ship to select
              countries.
            </li>
          </ul>

          <h6>
            <b>Returns</b>
          </h6>
          <ul className="product-page-shipping-return-list">
            <li>
              <b>Eligibility:</b> Items may be returned within 30 days of
              delivery.
            </li>
            <li>
              <b>Return Process:</b> Contact our support team to initiate a
              return.
            </li>
            <li>
              <b>Refunds:</b> Refunds issued to original payment method within
              5-7 business days.
            </li>
            <li>
              <b>Exclusions:</b> Final sale items are not eligible for return
              unless defective.
            </li>
          </ul>

          <h6>
            <b>Damaged or Incorrect Items</b>
          </h6>
          <p style={{ fontSize: "16px" }}>
            If your order arrives damaged or incorrect, notify us within 7 days
            of delivery.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ProductPage;
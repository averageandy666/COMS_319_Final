// basketUtils.js - Helper functions for basket management

/**
 * Add an item to the basket
 * @param {Object} product - The product to add
 * @param {number} quantity - Quantity to add (default: 1)
 */
export function addToBasket(product, quantity = 1) {
  // Get existing basket
  const basket = JSON.parse(localStorage.getItem("basket") || "[]");
  
  // Check if product already exists in basket
  const existingIndex = basket.findIndex(
    item => item.name === product.name && item.category === product.category
  );
  
  if (existingIndex !== -1) {
    // Product exists, update quantity
    basket[existingIndex].quantity += quantity;
  } else {
    // New product, add to basket
    basket.push({
      name: product.name,
      price: product.price,
      image: product.main_img,
      category: product.category,
      quantity: quantity
    });
  }
  
  // Save to localStorage
  localStorage.setItem("basket", JSON.stringify(basket));
  
  // Dispatch custom event to update basket count in header
  window.dispatchEvent(new Event('storage'));
  
  return true;
}

/**
 * Get basket items
 * @returns {Array} Array of basket items
 */
export function getBasket() {
  return JSON.parse(localStorage.getItem("basket") || "[]");
}

/**
 * Get basket item count
 * @returns {number} Total number of items in basket
 */
export function getBasketCount() {
  const basket = getBasket();
  return basket.reduce((sum, item) => sum + item.quantity, 0);
}

/**
 * Clear the basket
 */
export function clearBasket() {
  localStorage.removeItem("basket");
  window.dispatchEvent(new Event('storage'));
}

/**
 * Remove item from basket by index
 * @param {number} index - Index of item to remove
 */
export function removeFromBasket(index) {
  const basket = getBasket();
  basket.splice(index, 1);
  localStorage.setItem("basket", JSON.stringify(basket));
  window.dispatchEvent(new Event('storage'));
}
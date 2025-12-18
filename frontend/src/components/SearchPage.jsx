import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './SearchPage.css';
import ProductCard from './ProductCard';
import { fetchProducts } from '../api';

function SearchPage() {
    const [products, setProducts] = useState([]);
    const [filteredProducts, setFilteredProducts] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [categories, setCategories] = useState({
        mens: false,
        womens: false,
        gear: false
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [sortOption, setSortOption] = useState('category');

    const navigate = useNavigate();

    // Sort options configuration
    const sortOptions = [
        { value: 'category', label: 'Category (A-Z)' },
        { value: 'category-desc', label: 'Category (Z-A)' },
        { value: 'name', label: 'Name (A-Z)' },
        { value: 'name-desc', label: 'Name (Z-A)' },
        { value: 'price-low', label: 'Price (Low to High)' },
        { value: 'price-high', label: 'Price (High to Low)' },
        { value: 'newest', label: 'Newest First' }
    ];

    // Sorting function
    const sortProducts = (productsToSort, option) => {
        const sortedProducts = [...productsToSort];

        switch (option) {
            case 'category':
                // Sort by category then name
                return sortedProducts.sort((a, b) => {
                    if (a.category === b.category) {
                        return (a.product_name || '').localeCompare(b.product_name || '');
                    }
                    return a.category.localeCompare(b.category);
                });

            case 'category-desc':
                // Sort by category Z-A then name
                return sortedProducts.sort((a, b) => {
                    if (a.category === b.category) {
                        return (a.product_name || '').localeCompare(b.product_name || '');
                    }
                    return b.category.localeCompare(a.category);
                });

            case 'name':
                // Sort by name A-Z
                return sortedProducts.sort((a, b) =>
                    (a.product_name || '').localeCompare(b.product_name || '')
                );

            case 'name-desc':
                // Sort by name Z-A
                return sortedProducts.sort((a, b) =>
                    (b.product_name || '').localeCompare(a.product_name || '')
                );

            case 'price-low':
                // Sort by price low to high
                return sortedProducts.sort((a, b) =>
                    (a.price || 0) - (b.price || 0)
                );

            case 'price-high':
                // Sort by price high to low
                return sortedProducts.sort((a, b) =>
                    (b.price || 0) - (a.price || 0)
                );

            case 'newest':
                // Assuming newer products have higher _id (MongoDB ObjectId)
                // For creation date, you'd need a createdAt field in your schema
                return sortedProducts.sort((a, b) =>
                    (b._id || '').localeCompare(a._id || '')
                );

            default:
                return sortedProducts;
        }
    };

    // Search algorithm functions (unchanged)
    const preprocessBadCharacter = (pattern) => {
        const badChar = Array(256).fill(-1);
        for (let i = 0; i < pattern.length; i++) {
            badChar[pattern.charCodeAt(i)] = i;
        }
        return badChar;
    };

    const boyerMooreSearch = (text, pattern, badChar) => {
        const n = text.length;
        const m = pattern.length;
        let shift = 0;

        while (shift <= n - m) {
            let j = m - 1;
            while (j >= 0 && pattern[j] === text[shift + j]) {
                j--;
            }
            if (j < 0) {
                return shift;
            } else {
                shift += Math.max(1, j - badChar[text.charCodeAt(shift + j)]);
            }
        }
        return -1;
    };

    const searchWords = (pattern, productList) => {
        if (!pattern || pattern.trim() === '') return productList;

        const normalizedPattern = pattern.toLowerCase();
        const badChar = preprocessBadCharacter(normalizedPattern);
        const results = [];

        productList.forEach(product => {
            const occurrence = boyerMooreSearch(
                (product.name || product.product_name || '').toLowerCase(),
                normalizedPattern,
                badChar
            );
            if (occurrence !== -1) {
                results.push({ ...product, position: occurrence });
            }
        });

        results.sort((a, b) => a.position - b.position);
        return results;
    };

    // Fetch products from MongoDB backend
    useEffect(() => {
        const fetchProductsFromDB = async () => {
            try {
                setLoading(true);
                setError(null);

                const response = await fetchProducts();

                if (!response.data || response.data.length === 0) {
                    setError('No products found in database');
                    setProducts([]);
                    setFilteredProducts([]);
                    return;
                }

                // Transform MongoDB data
                const allProducts = response.data.map(product => ({
                    ...product,
                    name: product.product_name,
                    main_img: product.main_img,
                    alt: product.main_img_alt_text || product.product_name,
                    link_to_json_file: `${product.category}/${product._id}`,
                    category: product.category,
                    id: product._id,
                    product_name: product.product_name
                }));

                const sortedProducts = sortProducts(allProducts, sortOption);

                setProducts(sortedProducts);
                setFilteredProducts(sortedProducts);

            } catch (err) {
                console.error('Error fetching products:', err);
                setError(`Failed to load products: ${err.message}`);
            } finally {
                setLoading(false);
            }
        };

        fetchProductsFromDB();
    }, []);

    useEffect(() => {
        let results = products;

        if (searchTerm.trim() !== '') {
            results = searchWords(searchTerm, products);
        }

        const selectedCategories = Object.keys(categories).filter(cat => categories[cat]);
        if (selectedCategories.length > 0 && selectedCategories.length < 3) {
            results = results.filter(product => selectedCategories.includes(product.category));
        }

        // Apply sorting to filtered results
        const sortedResults = sortProducts(results, sortOption);

        setFilteredProducts(sortedResults);
    }, [searchTerm, categories, products, sortOption]);

    const handleSearchChange = (e) => {
        setSearchTerm(e.target.value);
    };

    const handleCategoryChange = (category) => {
        setCategories(prev => ({
            ...prev,
            [category]: !prev[category]
        }));
    };

    const handleSortChange = (e) => {
        setSortOption(e.target.value);
    };

    const handleProductClick = (productId, category) => {
        navigate(`/product/${category}/${productId}`);
    };

    const renderProductRows = () => {
        if (loading) {
            return (
                <div className="text-center py-5">
                    <div className="spinner-border" role="status">
                        <span className="visually-hidden">Loading...</span>
                    </div>
                    <p className="mt-3">Loading products from database...</p>
                </div>
            );
        }

        if (error) {
            return (
                <div className="alert alert-danger text-center" role="alert">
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
            );
        }

        if (filteredProducts.length === 0) {
            return (
                <div className="text-center py-5">
                    <h3>No products found</h3>
                    <p>Try adjusting your search or filters</p>
                </div>
            );
        }

        const productsByCategory = {};
        filteredProducts.forEach(product => {
            if (!productsByCategory[product.category]) {
                productsByCategory[product.category] = [];
            }
            productsByCategory[product.category].push(product);
        });

        const categoryOrder = ['mens', 'womens', 'gear'];
        const sortedCategories = Object.keys(productsByCategory).sort((a, b) => {
            const indexA = categoryOrder.indexOf(a);
            const indexB = categoryOrder.indexOf(b);
            if (indexA !== -1 && indexB !== -1) return indexA - indexB;
            if (indexA !== -1) return -1;
            if (indexB !== -1) return 1;
            return a.localeCompare(b);
        });

        return (
            <div>
                {sortedCategories.map(category => (
                    <div key={category} className="category-section mb-5">
                        <div className="row row-cols-1 row-cols-md-3 g-4 mb-4">
                            {productsByCategory[category].map(product => (
                                <div key={product.id || product._id} className="col">
                                    <ProductCard
                                        _id={product._id}
                                        main_img={product.main_img}
                                        main_img_alt_text={product.main_img_alt_text}
                                        product_name={product.product_name}
                                        price={product.price}
                                        category={product.category}
                                        name={product.product_name}
                                        imageSrc={product.main_img}
                                        alt={product.main_img_alt_text || product.product_name}
                                        productLink={`${product.category}/${product._id}`}
                                        onProductClick={() => handleProductClick(product._id, product.category)}
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        );
    };

    return (
        <div>
            <div className="search-page-main-container">
                <div className="search-page-filters">
                    <div className="search-page-filters-title">
                        Advanced Search
                    </div>

                    <div className="search-page-search-filters">
                        <h2 className="search-page-filters-text">
                            Sort Products
                        </h2>
                        <select
                            className="search-page-sort-select"
                            value={sortOption}
                            onChange={handleSortChange}
                        >
                            {sortOptions.map(option => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                        <h2 className="search-page-filters-text">
                            Filter By Category
                        </h2>
                        <label className="search-page-category-selector">
                            <input
                                type="checkbox"
                                className="search-page-checkbox"
                                checked={categories.mens}
                                onChange={() => handleCategoryChange('mens')}
                            />
                            Mens
                        </label>
                        <label className="search-page-category-selector">
                            <input
                                type="checkbox"
                                className="search-page-checkbox"
                                checked={categories.womens}
                                onChange={() => handleCategoryChange('womens')}
                            />
                            Womens
                        </label>
                        <label className="search-page-category-selector">
                            <input
                                type="checkbox"
                                className="search-page-checkbox"
                                checked={categories.gear}
                                onChange={() => handleCategoryChange('gear')}
                            />
                            Gear
                        </label>
                    </div>


                </div>

                <div className="search-page-search-area">
                    <div className="search-page-search-area-input-wrapper">
                        <div className="search-page-search-area-text">
                            Search for your product!
                        </div>
                        <input
                            type="text"
                            className="search-page-search-area-input"
                            placeholder="Search products..."
                            value={searchTerm}
                            onChange={handleSearchChange}
                            disabled={loading}
                        />
                    </div>

                    <div id="search-page-search-area-results">
                        {renderProductRows()}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default SearchPage;
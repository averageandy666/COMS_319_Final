import "./ProductCard.css";

export default function ProductCard(props) {
    const handleClick = () => {
        const productId = props._id || props.id;
        const category = props.category;
        props.onProductClick(productId, category);
    };

    const imageSrc = props.imageSrc || props.main_img || "";
    const altText = props.alt || props.main_img_alt_text || props.product_name || "Product image";
    const productName = props.name || props.product_name || "Unnamed Product";
    const price = props.price || 0;
    
    return (
        <div className="product-card-container" onClick={handleClick} style={{ cursor: "pointer" }}>
            <img 
                src={imageSrc} 
                alt={altText} 
                className="card-img-top" 
            />
            <div className="product-card-info-container">
                <p className="product-card-name">{productName}</p>
                <p className="product-card-price">${price.toFixed(2)}</p>
            </div>
        </div>
    );
}
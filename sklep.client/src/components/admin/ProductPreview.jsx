import PropTypes from 'prop-types';
//import { useState, useEffect } from 'react';

const ProductPreview = ({ product, onClose }) => {
    if (!product) return null;

    console.log("Rendering preview for product:", product);

    return (
        <div className="product-preview">
            <button onClick={onClose}>Close Preview</button>
            <h2>{product.productName}</h2>
            <p>{product.productDescription}</p>
            <p>Price: {product.productPrice} PLN</p>
            <p>Quantity: {product.productQuantity}</p>
            <p>Manufacturer: {product.manufacturers?.manufacturerName}</p>
            <p>Category: {product.categories?.categoryName}</p>
            <h3>Specifications:</h3>
            <ul>
                {product.productSpecs && product.productSpecs.map((spec, index) => (
                    <li key={index}>{spec.specs?.specName}: {spec.specs?.specValue}</li>
                ))}
            </ul>
            <h3>Images:</h3>
            <div className="images">
                {product.productImages && product.productImages.map((image, index) => (
                    <div key={index} className="image-item">
                        <img src={image.productImagePath} alt={image.productImageDescription} style={{ maxWidth: '100%', height: 'auto' }} />
                        <p>{image.productImageDescription}</p>
                    </div>
                ))}
            </div>
        </div>
    );
};

ProductPreview.propTypes = {
    product: PropTypes.object,
    onClose: PropTypes.func.isRequired
};

export default ProductPreview;

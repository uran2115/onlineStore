import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import apiService from '../../services/apiService';

const ProductForm = ({ product, onSubmit }) => {
    const [productId] = useState(product?.productId || '');
    const [productName, setProductName] = useState(product?.productName || '');
    const [productDescription, setProductDescription] = useState(product?.productDescription || '');
    const [productPrice, setProductPrice] = useState(product?.productPrice || 0);
    const [productQuantity, setProductQuantity] = useState(product?.productQuantity || 0);
    const [manufacturerId, setManufacturerId] = useState(product?.manufacturers?.manufacturerId || '');
    const [categoryId, setCategoryId] = useState(product?.categories?.categoryId || '');
    const [productSpecs, setProductSpecs] = useState(product?.productSpecs?.length > 0 ? product.productSpecs.map(ps => ({
        productSpecId: ps.productSpecId || null,
        specId: ps.specId || null,               
        specName: ps.specs?.specName || '',
        specValue: Array.isArray(ps.specs?.specValue) ? ps.specs.specValue : [ps.specs?.specValue]
    })) : [{ specName: '', specValue: [''] }]);
    const [productImages, setProductImages] = useState(product?.productImages?.length > 0 ? product.productImages : [{ productImageDescription: '', productImagePath: '' }]);
    const [manufacturers, setManufacturers] = useState([]);
    const [categories, setCategories] = useState([]);

    useEffect(() => {
        fetchManufacturers();
        fetchCategories();
    }, []);

    useEffect(() => {
        const textarea = document.getElementById('productDescription');
        if (textarea) {
            textarea.style.height = 'auto';
            textarea.style.height = `${textarea.scrollHeight}px`;
        }
    }, [productDescription]);


    const fetchManufacturers = async () => {
        try {
            const response = await apiService.get('/manufacturer/GetAllManufacturers');
            setManufacturers(response.data);
        } catch (error) {
            console.error('Error fetching manufacturers:', error);
        }
    };

    const fetchCategories = async () => {
        try {
            const response = await apiService.get('/category/GetAllCategories');
            setCategories(response.data);
        } catch (error) {
            console.error('Error fetching categories:', error);
        }
    };

    const handleAddSpec = () => {
        setProductSpecs([...productSpecs, { specName: '', specValue: [''] }]);
    };

    const handleRemoveSpec = (index) => {
        const updatedSpecs = productSpecs.filter((_, i) => i !== index);
        setProductSpecs(updatedSpecs);
    };

    const handleSpecChange = (index, field, value) => {
        const updatedSpecs = productSpecs.map((spec, i) => i === index ? { ...spec, [field]: value } : spec);
        setProductSpecs(updatedSpecs);
    };

    const handleSpecValueChange = (specIndex, valueIndex, value) => {
        const updatedSpecs = productSpecs.map((spec, i) => {
            if (i === specIndex) {
                const updatedValues = spec.specValue.map((v, vi) => vi === valueIndex ? value : v);
                return { ...spec, specValue: updatedValues };
            }
            return spec;
        });
        setProductSpecs(updatedSpecs);
    };

    const handleAddSpecValue = (specIndex) => {
        const updatedSpecs = productSpecs.map((spec, i) => {
            if (i === specIndex) {
                return { ...spec, specValue: [...spec.specValue, ''] };
            }
            return spec;
        });
        setProductSpecs(updatedSpecs);
    };

    const handleRemoveSpecValue = (specIndex, valueIndex) => {
        const updatedSpecs = productSpecs.map((spec, i) => {
            if (i === specIndex) {
                const updatedValues = spec.specValue.filter((_, vi) => vi !== valueIndex);
                return { ...spec, specValue: updatedValues };
            }
            return spec;
        });
        setProductSpecs(updatedSpecs);
    };

    const handleAddImage = () => {
        setProductImages([...productImages, { productImageDescription: '', productImagePath: '' }]);
    };

    const handleRemoveImage = (index) => {
        const updatedImages = productImages.filter((_, i) => i !== index);
        setProductImages(updatedImages);
    };

    const handleImageChange = (index, field, value) => {
        const updatedImages = productImages.map((image, i) => i === index ? { ...image, [field]: value } : image);
        setProductImages(updatedImages);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const productData = {
            productId,
            productName,
            productDescription,
            productPrice,
            productQuantity,
            manufacturers: { manufacturerId, manufacturerName: manufacturers.find(m => m.manufacturerId === manufacturerId)?.manufacturerName },
            categories: { categoryId, categoryName: categories.find(c => c.categoryId === categoryId)?.categoryName },
            productSpecs: productSpecs.map(spec => ({
                productSpecId: spec.productSpecId || `ps-${Math.random().toString(36).substr(2, 9)}`, // Jeśli brak, generuje nowy unikalny identyfikator
                productId: productId,
                specId: spec.specId || `s-${Math.random().toString(36).substr(2, 9)}`, // Jeśli brak, generuje nowy unikalny identyfikator
                specs: {
                    specName: spec.specName,
                    specValue: spec.specValue,
                }
            })),
            productImages: productImages.map(image => ({
                productImageId: image.productImageId || `img-${Math.random().toString(36).substr(2, 9)}`,
                productImageDescription: image.productImageDescription,
                productImagePath: image.productImagePath
            }))
        };
        console.log("Data sent to API:", productData); // Logowanie do konsoli w celu weryfikacji struktury danych
        onSubmit(productData);
    };
    const handleDescriptionChange = (e) => {
        setProductDescription(e.target.value);
        e.target.style.height = 'auto';
        e.target.style.height = `${e.target.scrollHeight}px`;
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6 p-6 bg-white rounded-lg shadow-lg w-[90vw] max-w-[1200px] h-[80vh] overflow-y-auto">
            {/* Product Details */}
            <div className="space-y-4">
                <div>
                    <label>Nazwa Produktu</label>
                    <input
                        value={productName}
                        onChange={(e) => setProductName(e.target.value)}
                        className="w-full p-2 border rounded"
                    />
                </div>
                <div>
                    <label>Opis</label>
                    <textarea
                        id="productDescription"
                        value={productDescription}
                        onChange={handleDescriptionChange}
                        style={{ overflow: 'hidden' }}
                        className="w-full p-2 border rounded"
                    />
                </div>
                <div>
                    <label>Cena</label>
                    <input
                        type="number"
                        value={productPrice}
                        onChange={(e) => setProductPrice(parseFloat(e.target.value))}
                        className="w-full p-2 border rounded"
                    />
                </div>
                <div>
                    <label>Ilość w magazynie</label>
                    <input
                        type="number"
                        value={productQuantity}
                        onChange={(e) => setProductQuantity(parseInt(e.target.value, 10))}
                        className="w-full p-2 border rounded"
                    />
                </div>
                <div>
                    <label>Producent</label>
                    <select
                        value={manufacturerId}
                        onChange={(e) => setManufacturerId(e.target.value)}
                        className="w-full p-2 border rounded"
                    >
                        <option value="">Wybierz producenta</option>
                        {manufacturers.map((manufacturer) => (
                            <option key={manufacturer.manufacturerId} value={manufacturer.manufacturerId}>
                                {manufacturer.manufacturerName}
                            </option>
                        ))}
                    </select>
                </div>
                <div>
                    <label>Kategoria</label>
                    <select
                        value={categoryId}
                        onChange={(e) => setCategoryId(e.target.value)}
                        className="w-full p-2 border rounded"
                    >
                        <option value="">Wybierz kategorie</option>
                        {categories.map((category) => (
                            <option key={category.categoryId} value={category.categoryId}>
                                {category.categoryName}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Product Specifications */}
            <div className="space-y-4 border-t pt-4">
                <h3 className="text-lg font-medium">Specyfikacja</h3>
                {productSpecs.map((spec, specIndex) => (
                    <div key={specIndex} className="p-4 border rounded-lg shadow-md bg-gray-50">
                        <input
                            placeholder="Nazwa specyfikacji"
                            value={spec.specName}
                            onChange={(e) => handleSpecChange(specIndex, 'specName', e.target.value)}
                            className="w-full p-2 border rounded mb-2"
                        />
                        {spec.specValue.map((value, valueIndex) => (
                            <div key={valueIndex} className="flex items-center space-x-2 mb-2">
                                <input
                                    placeholder="Wartość specyfikacji"
                                    value={value}
                                    onChange={(e) => handleSpecValueChange(specIndex, valueIndex, e.target.value)}
                                    className="w-full p-2 border rounded"
                                />
                                <button
                                    type="button"
                                    onClick={() => handleRemoveSpecValue(specIndex, valueIndex)}
                                    className="px-3 py-2 bg-red-500 text-white rounded hover:bg-red-600 flex-shrink-0"
                                >
                                    Usuń wartość
                                </button>
                            </div>
                        ))}
                        <div className="flex justify-between items-center mt-4">
                            <button
                                type="button"
                                onClick={() => handleAddSpecValue(specIndex)}
                                className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                            >
                                Dodaj wartość
                            </button>
                            <button
                                type="button"
                                onClick={() => handleRemoveSpec(specIndex)}
                                className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 mx-auto mt-2"
                            >
                                Usuń specyfikacje
                            </button>
                        </div>
                    </div>
                ))}
                <button
                    type="button"
                    onClick={handleAddSpec}
                    className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 mt-4"
                >
                    Dodaj specyfikacje
                </button>
            </div>
            {/* Product Images */}
            <div className="space-y-4 border-t pt-4">
                <h3 className="text-lg font-medium">Zdjęcia</h3>
                {productImages.map((image, imageIndex) => (
                    <div key={imageIndex} className="p-4 border rounded-lg shadow-md bg-gray-50">
                        <input
                            placeholder="Nazwa"
                            value={image.productImageDescription}
                            onChange={(e) => handleImageChange(imageIndex, 'productImageDescription', e.target.value)}
                            className="w-full p-2 border rounded mb-2"
                        />
                        <input
                            placeholder="URL Zdjecia"
                            value={image.productImagePath}
                            onChange={(e) => handleImageChange(imageIndex, 'productImagePath', e.target.value)}
                            className="w-full p-2 border rounded mb-4"
                        />
                        <div className="flex justify-center">
                            <button
                                type="button"
                                onClick={() => handleRemoveImage(imageIndex)}
                                className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
                            >
                                Usuń
                            </button>
                        </div>
                    </div>
                ))}
                <button
                    type="button"
                    onClick={handleAddImage}
                    className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 mt-4"
                >
                    Dodaj zdjęcie
                </button>
            </div>

            {/* Submit Button */}
            <button
                type="submit"
                className="w-full py-2 bg-green-500 text-white rounded hover:bg-green-600"
            >
                Zapisz
            </button>
        </form>
    );

};

ProductForm.propTypes = {
    product: PropTypes.shape({
        productId: PropTypes.string,
        productName: PropTypes.string,
        productDescription: PropTypes.string,
        productPrice: PropTypes.number,
        productQuantity: PropTypes.number,
        manufacturers: PropTypes.shape({
            manufacturerId: PropTypes.string,
            manufacturerName: PropTypes.string
        }),
        categories: PropTypes.shape({
            categoryId: PropTypes.string,
            categoryName: PropTypes.string
        }),
        productSpecs: PropTypes.arrayOf(PropTypes.shape({
            productSpecId: PropTypes.string,
            specName: PropTypes.string,
            specValue: PropTypes.arrayOf(PropTypes.string)
        })),
        productImages: PropTypes.arrayOf(PropTypes.shape({
            productImageId: PropTypes.string,
            productImageDescription: PropTypes.string,
            productImagePath: PropTypes.string
        }))
    }),
    onSubmit: PropTypes.func.isRequired
};

export default ProductForm;

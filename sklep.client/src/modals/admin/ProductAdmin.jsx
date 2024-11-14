import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import AdminModal from '../../components/admin/AdminModal';
import apiService from '../../services/apiService';
import ProductForm from '../../components/admin/ProductForm';

const ProductAdmin = ({ showModal, setShowModal }) => {
    const [products, setProducts] = useState([]);
    const [filteredProducts, setFilteredProducts] = useState([]); // Przechowuje przefiltrowane produkty
    const [searchTerm, setSearchTerm] = useState(''); // Przechowuje termin wyszukiwania
    const [modalTitle, setModalTitle] = useState('');
    const [currentProduct, setCurrentProduct] = useState(null);
    const [viewMode, setViewMode] = useState('main'); // Kontroluje, czy jesteśmy w głównym widoku czy formularzu

    useEffect(() => {
        fetchProducts();
    }, []);

    useEffect(() => {
        handleSearch(); // Aktualizuj filtrowane produkty przy każdej zmianie searchTerm
    }, [searchTerm, products]);

    const fetchProducts = async () => {
        try {
            const response = await apiService.get('/product/GetProducts');
            setProducts(response.data);
            setFilteredProducts(response.data); // Inicjalnie przefiltrowane produkty są takie same jak wszystkie produkty
        } catch (error) {
            console.error('Error fetching products:', error);
        }
    };

    const openModal = (title, product = null) => {
        setModalTitle(title);
        setCurrentProduct(product);
        setViewMode('form'); // Przechodzimy do trybu formularza
    };

    const handleCloseModal = () => {
        if (viewMode === 'form') {
            setViewMode('main'); // Wracamy do głównego widoku
            setCurrentProduct(null);
        } else {
            setShowModal(false); // Zamykamy cały komponent ProductAdmin
        }
    };

    const handleAddOrUpdate = async (product) => {
        console.log("Product data being sent for update:", product);
        try {
            if (currentProduct && currentProduct.productId) {
                const response = await apiService.put(`/product/EditProduct/${currentProduct.productId}`, product);
                console.log('Response from server:', response.data);
            } else {
                const response = await apiService.post('/product/AddProduct', product);
                console.log('Response from server:', response.data);
            }
            fetchProducts();
            setViewMode('main');
            setCurrentProduct(null);
        } catch (error) {
            console.error('Error adding/updating product:', error);
            if (error.response) {
                console.error('Response data errors:', error.response.data.errors);
            }
        }
    };

    const handleDelete = async (id) => {
        try {
            await apiService.delete(`/product/DeleteProduct/${id}`);
            fetchProducts();
        } catch (error) {
            console.error('Error deleting product:', error);
        }
    };

    const handleSearch = () => {
        const lowerCaseSearchTerm = searchTerm.toLowerCase();
        const results = products.filter(product =>
            product.productName.toLowerCase().includes(lowerCaseSearchTerm) ||
            product.categories.categoryName.toLowerCase().includes(lowerCaseSearchTerm) ||
            product.manufacturers.manufacturerName.toLowerCase().includes(lowerCaseSearchTerm)
        );
        setFilteredProducts(results);
    };

    if (!showModal) return null;

    return (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
            <div className="bg-white p-8 rounded-lg shadow-lg w-[90vw] max-w-[1200px] max-h-[80vh] overflow-y-auto relative">
                {/* Przycisk zamknięcia */}
                <button
                    onClick={handleCloseModal}
                    className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 text-2xl font-bold"
                >
                    &times;
                </button>
                {viewMode === 'main' ? (
                    <>
                        <h1 className="text-2xl font-semibold mb-4">Produkty</h1>
                        <button
                            onClick={() => openModal('Dodaj produkt')}
                            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 mb-4"
                        >
                            Dodaj produkt
                        </button>

                        {/* Wyszukiwarka */}
                        <input
                            type="text"
                            placeholder="Szukaj po nazwie, kategorii lub producencie"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full p-2 mb-4 border rounded"
                        />

                        <div className="h-[350px] overflow-y-auto">
                            <ul className="space-y-2">
                                {filteredProducts.map(product => (
                                    <li key={product.productId} className="flex justify-between items-center p-2 bg-gray-100 rounded shadow">
                                        <span className="font-medium">{product.productName}</span>
                                        <div className="space-x-2">
                                            <button
                                                onClick={() => openModal('Edytuj produkt', product)}
                                                className="px-3 py-1 text-sm bg-yellow-500 text-white rounded hover:bg-yellow-600"
                                            >
                                                Edytuj
                                            </button>
                                            <button
                                                onClick={() => handleDelete(product.productId)}
                                                className="px-3 py-1 text-sm bg-red-500 text-white rounded hover:bg-red-600"
                                            >
                                                Usuń
                                            </button>
                                            
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </>
                ) : (
                    <AdminModal title={modalTitle} onClose={handleCloseModal}>
                        <ProductForm product={currentProduct} onSubmit={handleAddOrUpdate} onClose={handleCloseModal} />
                    </AdminModal>
                )}
            </div>
        </div>
    );
};

ProductAdmin.propTypes = {
    showModal: PropTypes.bool,
    setShowModal: PropTypes.func
};

export default ProductAdmin;

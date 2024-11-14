import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import apiService from '../services/apiService';
import AddToCartModal from '../modals/user/AddToCartModal';
import PropTypes from 'prop-types';
import { useAuth } from '../services/authContext';
import { addToCart } from '../services/cartService';

const SearchResultsPage = ({ onUpdateCartCount }) => {
    const location = useLocation();
    const navigate = useNavigate();
    const [products, setProducts] = useState([]);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const { isLoggedIn, roles, refreshUserRoles } = useAuth();
    const query = new URLSearchParams(location.search).get('query');
    const [currentPage, setCurrentPage] = useState(1);
    const productsPerPage = 8;
    const indexOfLastProduct = currentPage * productsPerPage;
    const indexOfFirstProduct = indexOfLastProduct - productsPerPage;
    const currentProducts = products.slice(indexOfFirstProduct, indexOfLastProduct);
    const totalPages = Math.ceil(products.length / productsPerPage);

    useEffect(() => {
        const fetchRolesAndProducts = async () => {
            try {
                await refreshUserRoles();
                const response = await apiService.get(`/product/search?query=${query}`);
                setProducts(response.data);
            } catch (error) {
                console.error('Error fetching search results or refreshing roles:', error);
            }
        };
        fetchRolesAndProducts();
    }, [query, refreshUserRoles]);

    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const changePage = (page) => {
        setCurrentPage(page);
        scrollToTop();
    };

    const nextPage = () => {
        if (currentPage < totalPages) {
            setCurrentPage(currentPage + 1);
            scrollToTop();
        }
    };

    const prevPage = () => {
        if (currentPage > 1) {
            setCurrentPage(currentPage - 1);
            scrollToTop();
        }
    };

    const sortSpecifications = (specs, specOrderMap) => {
        if (!specOrderMap || !specs) return specs;
        return specs
            .slice()
            .sort((a, b) => {
                const orderA = specOrderMap[a.specs.specName] ?? Number.MAX_SAFE_INTEGER;
                const orderB = specOrderMap[b.specs.specName] ?? Number.MAX_SAFE_INTEGER;
                return orderA - orderB;
            });
    };

    const handleAddToCart = async (product) => {
        try {
            await addToCart(product, 1, onUpdateCartCount, setSelectedProduct, setShowModal, isLoggedIn, roles, navigate);
        } catch (error) {
            console.error('Error adding product to cart:', error);
            alert('Nie udało się dodać produktu do koszyka.');
        }
    };

    const closeModal = () => {
        setShowModal(false);
    };

    const handleProductClick = (productId) => {
        navigate(`/product/${productId}`);
    };

    return (
        <div className="bg-background min-h-screen p-8 pt-32">
            <div className="flex items-center mb-6">
                <h1 className="text-2xl font-bold text-navbar mr-4">Wyniki wyszukiwania dla: {query}</h1>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 p-4">
                {currentProducts.map((product) => {
                    const sortedSpecs = sortSpecifications(product.productSpecs, product.specOrderMap);

                    return (
                        <div
                            key={product.productId}
                            className="relative border border-gray-300 rounded-lg p-4 text-center flex flex-col h-full hover:shadow-lg transition-shadow duration-300 ease-in-out group bg-cardWhite"
                            onClick={() => handleProductClick(product.productId)}
                        >
                            <div className="relative w-full h-64 bg-cardWhite flex items-center justify-center">
                                {product.productImages && product.productImages[0] ? (
                                    <img
                                        src={product.productImages[0].productImagePath}
                                        alt={product.productName}
                                        className="object-contain max-h-full"
                                    />
                                ) : (
                                    <p>Loading...</p>
                                )}
                            </div>

                            <div className="flex items-center mt-2">
                                {Array.from({ length: 5 }, (_, i) => (
                                    <svg
                                        key={i}
                                        xmlns="http://www.w3.org/2000/svg"
                                        fill={i < product.averageRating ? "currentColor" : "none"}
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                        className={`w-5 h-5 ${i < product.averageRating ? "text-yellow-500" : "text-gray-300"}`}
                                    >
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
                                    </svg>
                                ))}
                                <p className="ml-2 text-sm text-gray-600">
                                    {product.averageRating.toFixed(1)} ({product.reviewCount})
                                </p>
                            </div>

                            <div className="mt-4 h-12 text-left">
                                <h2 className="text-base font-semibold text-black">{product.productName}</h2>
                            </div>

                            <div className="text-left mt-3 h-28 overflow-hidden">
                                <ul>
                                    {sortedSpecs?.slice(0, 3).map((spec, index) => (
                                        <li key={index} className="flex">
                                            <span className="font-semibold mr-1 whitespace-nowrap text-black text-sm">{spec.specs.specName}:</span>
                                            <span className="truncate max-w-xs overflow-hidden text-ellipsis whitespace-nowrap text-black text-sm">{spec.specs.specValue[0]}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <div className="flex items-center justify-between mt-auto px-2 pb-2">
                                <p className="font-bold text-lg text-navbar">{product.productPrice.toFixed(2)} zł</p>

                                <button
                                    onClick={(e) => { e.stopPropagation(); handleAddToCart(product); }}
                                    className="border-2 border-green-500 text-green-500 bg-cardWhite p-1 rounded-lg absolute bottom-4 right-5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 ease-in-out hover:bg-green-500 hover:text-cardWhite"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-7 h-7">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007ZM8.625 10.5a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm7.5 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
                                    </svg>
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>
            <div className="flex justify-center items-center space-x-2 mt-6">
                <button
                    onClick={prevPage}
                    disabled={currentPage === 1}
                    className="px-3 py-1 bg-white rounded hover:bg-accentNew hover:text-white disabled:opacity-50"
                >
                    &lt;
                </button>
                {[...Array(totalPages).keys()].map((_, index) => (
                    <button
                        key={index}
                        onClick={() => changePage(index + 1)}
                        className={`px-3 py-1 rounded ${currentPage === index + 1 ? 'bg-accentNew text-white' : 'bg-white hover:bg-accentNew hover:text-white'}`}
                    >
                        {index + 1}
                    </button>
                ))}
                <button
                    onClick={nextPage}
                    disabled={currentPage === totalPages}
                    className="px-3 py-1 bg-white rounded hover:bg-accentNew hover:text-white disabled:opacity-50"
                >
                    &gt;
                </button>
            </div>

            {selectedProduct && (
                <AddToCartModal
                    product={selectedProduct}
                    show={showModal}
                    onClose={closeModal}
                    onContinueShopping={() => setShowModal(false)}
                    onGoToCart={() => navigate('/cart')}
                />
            )}
        </div>
    );
};

SearchResultsPage.propTypes = {
    onUpdateCartCount: PropTypes.func.isRequired
};

export default SearchResultsPage;

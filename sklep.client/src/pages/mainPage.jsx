import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import apiService from '../services/apiService';
import PropTypes from 'prop-types';
import AddToCartModal from '../modals/user/AddToCartModal'; // Modal confirmation
import { addToCart } from '../services/cartService';
import { useAuth } from '../services/authContext';

const MainPage = ({ onUpdateCartCount }) => {
    const [products, setProducts] = useState([]);
    const [error, setError] = useState(null);
    const [selectedProduct, setSelectedProduct] = useState(null); // For modal
    const [showModal, setShowModal] = useState(false); // Modal state
    const navigate = useNavigate();
    const { isLoggedIn, roles } = useAuth();

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const response = await apiService.get('/product/GetProducts');
                const data = response.data;
                const randomProducts = data.sort(() => 0.5 - Math.random()).slice(0, 8);
                setProducts(randomProducts);
            } catch (error) {
                console.error('Error fetching products:', error);
                setError('Error fetching products.');
            }
        };

        fetchProducts();
    }, []);

    const handleAddToCart = async (product) => {
        try {
            await addToCart(product, 1, onUpdateCartCount, setSelectedProduct, setShowModal, isLoggedIn, roles, navigate);
        } catch (error) {
            console.error('Error adding product to cart:', error);
            alert('Nie udało się dodać produktu do koszyka.');
        }
    };

    const handleProductClick = (productId) => {
        navigate(`/product/${productId}`);
    };

    const closeModal = () => {
        setShowModal(false);
    };

    // Funkcja sortująca specyfikacje według specOrder mapy
    const sortSpecifications = (specs, specOrderMap) => {
        if (!specOrderMap || !specs) return specs; // Jeśli nie ma mapy specOrder, nie sortuj
        return specs
            .slice() // Kopiowanie, aby nie mutować oryginalnych danych
            .sort((a, b) => {
                const orderA = specOrderMap[a.specs.specName] ?? Number.MAX_SAFE_INTEGER;
                const orderB = specOrderMap[b.specs.specName] ?? Number.MAX_SAFE_INTEGER;
                return orderA - orderB;
            });
    };

    const renderStars = (averageRating) => {
        const totalStars = 5;
        const filledStars = Math.floor(averageRating);
        const halfStar = averageRating % 1 !== 0;
        const emptyStars = totalStars - filledStars - (halfStar ? 1 : 0);

        return (
            <div className="flex items-center">
                {/* Pełne gwiazdki */}
                {Array(filledStars).fill(0).map((_, index) => (
                    <svg key={`filled-${index}`} xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24" className="w-5 h-5 text-yellow-500">
                        <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
                    </svg>
                ))}

                {/* Połowa gwiazdki */}
                {halfStar && (
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="w-5 h-5 text-yellow-500">
                        <defs>
                            <linearGradient id="halfGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                <stop offset="50%" style={{ stopColor: 'currentColor', stopOpacity: 1 }} />
                                <stop offset="50%" style={{ stopColor: 'transparent', stopOpacity: 1 }} />
                            </linearGradient>
                        </defs>
                        <path fill="url(#halfGradient)" d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
                    </svg>
                )}

                {/* Puste gwiazdki */}
                {Array(emptyStars).fill(0).map((_, index) => (
                    <svg key={`empty-${index}`} xmlns="http://www.w3.org/2000/svg" fill="none" stroke="currentColor" viewBox="0 0 24 24" className="w-5 h-5 text-gray-300">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
                    </svg>
                ))}
            </div>
        );
    };


    if (error) {
        return <div style={{ color: 'red' }}>{error}</div>;
    }

    return (
        <div className="bg-background min-h-screen p-8 pt-32">
            <h1 className="text-3xl text-navbar font-bold text-center mb-2">Polecane produkty!</h1>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 p-4">
                {products.map((product) => {
                    const sortedSpecs = sortSpecifications(product.productSpecs, product.specOrderMap);

                    return (
                        <div
                            key={product.productId}
                            className="relative border border-gray-300 rounded-lg p-4 text-center flex flex-col h-full hover:shadow-lg transition-shadow duration-300 ease-in-out group bg-cardWhite"
                            onClick={() => handleProductClick(product.productId)}
                        >
                            {/* Obrazek produktu */}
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

                            <div className="rating-section flex items-center mt-2">
                                {renderStars(product.averageRating)}
                                <p className="ml-2 text-sm text-gray-600">{product.averageRating.toFixed(1)} ({product.reviewCount})</p>
                            </div>

                            {/* Nazwa produktu */}
                            <div className="mt-4 h-12 text-left">
                                <h2 className="text-base font-semibold text-black">{product.productName}</h2>
                            </div>

                            {/* Specyfikacje */}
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
                                {/* Cena po lewej stronie */}
                                <p className="font-bold text-lg text-navbar">{product.productPrice.toFixed(2)} zł</p>

                                {/* Przycisk dodawania do koszyka po prawej stronie */}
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
            {/* Modal confirmation for adding to cart */}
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

MainPage.propTypes = {
    onUpdateCartCount: PropTypes.func.isRequired
};

export default MainPage;

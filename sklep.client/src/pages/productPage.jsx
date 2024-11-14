import { useParams, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import apiService from '../services/apiService';
import ReviewModal from '../modals/user/ReviewModal';
import { useAuth } from '../services/authContext';
import AddToCartModal from '../modals/user/AddToCartModal';
import { addToCart } from '../services/cartService';

const ProductPage = ({ onUpdateCartCount }) => {
    const { productId } = useParams();
    const [product, setProduct] = useState(null);
    const [quantity, setQuantity] = useState(1);
    const [error, setError] = useState(null);
    const [userReview, setUserReview] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [reviewPage, setReviewPage] = useState(0);
    const [showReviewModal, setShowReviewModal] = useState(false);
    const [showMore, setShowMore] = useState(true);
    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const { isLoggedIn, roles, refreshUserRoles } = useAuth();
    const navigate = useNavigate();
    const [showModal, setShowModal] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState(null);

    useEffect(() => {
        const initializePage = async () => {
            await refreshUserRoles();
            fetchProduct();
            fetchUserReview();
        };

        initializePage();
    }, [productId]);

    useEffect(() => {
        const checkUserRole = () => {
            if (roles && roles.includes('Client')) {
                console.log("User has Client role");
            } else {
                console.log("User does not have Client role or roles are not loaded yet");
            }
        };

        checkUserRole();
    }, [roles]);

    const fetchUserReview = async () => {
        try {
            const response = await apiService.get(`/review/GetUserReview/${productId}`);
            if (response.data.message !== "Review not found") {
                setUserReview(response.data); // Ustawienie recenzji użytkownika
            }
        } catch (error) {
            console.error('Error fetching user review:', error);
        }
    };
    const fetchProduct = async () => {
        try {
            const response = await apiService.get(`/product/GetProductById/${productId}`);
            const productData = response.data;

            // Natural sorting of images by name
            productData.productImages.sort((a, b) => naturalSort(a.productImageDescription, b.productImageDescription));

            setProduct(productData);
            fetchRecentReviews(0, true);
        } catch (error) {
            if (error.response && error.response.status !== 401) {
                console.error('Error fetching product:', error);
                setError('Error fetching product.');
            }
        }
    };

    const naturalSort = (a, b) => {
        return a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });
    };

    const fetchRecentReviews = async (page, reset = false) => {
        try {
            const response = await apiService.get(`/review/GetRecentReviews/${productId}/${page * 5}/5`);
            const newReviews = response.data;
            newReviews.sort((a, b) => new Date(b.createdDate) - new Date(a.createdDate));
            setReviews((prevReviews) => reset ? newReviews : [...prevReviews, ...newReviews]);
            setReviewPage(page);
            setShowMore(newReviews.length >= 5);
        } catch (error) {
            console.error('Error fetching reviews:', error);
        }
    };

    const fetchProductReviewsSummary = async () => {
        try {
            const response = await apiService.get(`/review/GetProductReviewsSummary/${productId}`);
            const { averageRating, reviewCount } = response.data;
            setProduct((prevProduct) => ({
                ...prevProduct,
                averageRating,
                reviewCount,
            }));
            console.log("Updated product summary:", { averageRating, reviewCount });
        } catch (error) {
            console.error('Error fetching product reviews summary:', error);
        }
    };

    const handleAddToCart = async () => {
        try {
            await addToCart(product, quantity, onUpdateCartCount, setSelectedProduct, setShowModal, isLoggedIn, roles, navigate);
        } catch (error) {
            console.error('Error adding product to cart:', error);
            alert('Nie udało się dodać produktu do koszyka.');
        }
    };

    const closeModal = () => {
        setShowModal(false);
    };

    const handleReviewSubmit = async (reviewData) => {
        if (!reviewData.reviewTitle || !reviewData.reviewContent || !reviewData.reviewRate) {
            console.error("All fields are required");
            return;
        }

        try {
            if (userReview) {
                await apiService.put(`/review/EditReviewById/${userReview.reviewId}`, { ...reviewData, productId });
            } else {
                await apiService.post('/review/AddReview', { ...reviewData, productId });
            }

            // Refresh reviews data
            await Promise.all([
                fetchUserReview(),
                fetchRecentReviews(0, true),
                fetchProductReviewsSummary(),
            ]);

            setShowReviewModal(false);
        } catch (error) {
            console.error('Error submitting review:', error);
        }
    };

    const handleDeleteReview = async () => {
        if (userReview) {
            try {
                await apiService.delete(`/review/DeleteReviewById/${userReview.reviewId}`);
                setUserReview(null); // Wyczyść opinię użytkownika

                // Odśwież dane po usunięciu
                await fetchUserReview(); // Aktualizuj opinię użytkownika
                await fetchRecentReviews(0, true); // Aktualizuj listę opinii
                await fetchProductReviewsSummary(); // Aktualizuj sekcję z podsumowaniem
            } catch (error) {
                console.error('Error deleting review:', error);
            }
        }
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

    const formatDate = (dateString) => {
        const date = new Date(dateString);

        // Dodaj 2 godziny do daty, aby wyrównać do czasu lokalnego
        date.setHours(date.getHours() + 2);

        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are zero-based
        const year = date.getFullYear();
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');

        return `${day}/${month}/${year} ${hours}:${minutes}`;
    };

    const scrollToFullSpecs = () => {
        const fullSpecsElement = document.getElementById("fullSpecs");
        const navbarHeight = 80; // dostosuj tę wartość do wysokości Twojego navbaru

        if (fullSpecsElement) {
            const targetPosition = fullSpecsElement.getBoundingClientRect().top + window.pageYOffset - navbarHeight;
            const startPosition = window.pageYOffset;
            const distance = targetPosition - startPosition;
            const duration = 1000; // czas trwania animacji w milisekundach (1000ms = 1s)
            let startTime = null;

            const smoothScroll = (currentTime) => {
                if (!startTime) startTime = currentTime;
                const timeElapsed = currentTime - startTime;
                const scrollAmount = easeInOutQuad(timeElapsed, startPosition, distance, duration);

                window.scrollTo(0, scrollAmount);

                if (timeElapsed < duration) {
                    requestAnimationFrame(smoothScroll);
                }
            };

            const easeInOutQuad = (t, b, c, d) => {
                t /= d / 2;
                if (t < 1) return c / 2 * t * t + b;
                t--;
                return -c / 2 * (t * (t - 2) - 1) + b;
            };

            requestAnimationFrame(smoothScroll);
        }
    };

    const scrollToReviews = () => {
        const reviewsElement = document.getElementById("opinie");
        const navbarHeight = 80; // dostosuj tę wartość do wysokości Twojego navbaru

        if (reviewsElement) {
            const targetPosition = reviewsElement.getBoundingClientRect().top + window.pageYOffset - navbarHeight;
            const startPosition = window.pageYOffset;
            const distance = targetPosition - startPosition;
            const duration = 1000; // czas trwania animacji w milisekundach (1000ms = 1s)
            let startTime = null;

            const smoothScroll = (currentTime) => {
                if (!startTime) startTime = currentTime;
                const timeElapsed = currentTime - startTime;
                const scrollAmount = easeInOutQuad(timeElapsed, startPosition, distance, duration);

                window.scrollTo(0, scrollAmount);

                if (timeElapsed < duration) {
                    requestAnimationFrame(smoothScroll);
                }
            };

            const easeInOutQuad = (t, b, c, d) => {
                t /= d / 2;
                if (t < 1) return c / 2 * t * t + b;
                t--;
                return -c / 2 * (t * (t - 2) - 1) + b;
            };

            requestAnimationFrame(smoothScroll);
        }
    };

    const showNextImage = () => {
        setCurrentImageIndex((prevIndex) => prevIndex + 1);
    };

    const showPrevImage = () => {
        setCurrentImageIndex((prevIndex) => prevIndex - 1);
    };

    const handleImageClick = (index) => {
        setCurrentImageIndex(index);
    };

    if (error) {
        return <div style={{ color: 'red' }}>{error}</div>;
    }

    if (!product) {
        return <div>Loading...</div>;
    }

    return (
        <div className="bg-background min-h-screen p-5 pt-32">
            {/* Kontener z białym tłem i odstępami po bokach */}
            <div className="max-w-7xl mx-auto bg-white shadow-lg rounded-lg p-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Sekcja 1: Obrazy produktu */}
                    <div className="flex flex-col items-center">
                        <div className="relative mb-4">
                            {product.productImages && product.productImages.length > 0 && (
                                <>
                                    <img
                                        src={product.productImages[currentImageIndex].productImagePath}
                                        alt={product.productImages[currentImageIndex].productImageDescription}
                                        className="w-106 h-106 object-contain"
                                    />
                                    {currentImageIndex > 0 && (
                                        <button
                                            onClick={showPrevImage}
                                            className="absolute top-1/2 left-0 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 cursor-pointer"
                                        >
                                            &#9664;
                                        </button>
                                    )}
                                    {currentImageIndex < product.productImages.length - 1 && (
                                        <button
                                            onClick={showNextImage}
                                            className="absolute top-1/2 right-0 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 cursor-pointer"
                                        >
                                            &#9654;
                                        </button>
                                    )}
                                </>
                            )}
                        </div>

                        {/* Miniaturki zdjęć */}
                        <div className="flex justify-center space-x-2">
                            {product.productImages && product.productImages.map((image, index) => (
                                <img
                                    key={index}
                                    src={image.productImagePath}
                                    alt={image.productImageDescription}
                                    onClick={() => handleImageClick(index)}
                                    className={`w-12 h-12 cursor-pointer ${currentImageIndex === index ? 'border-2 border-blue-500' : 'border'}`}
                                />
                            ))}
                        </div>
                    </div>

                    {/* Prawa strona: Podział na sekcje 2, 3 i 4 */}
                    <div className="flex flex-col space-y-6">
                        {/* Sekcja 2: Nazwa produktu i ocena */}
                        <div>
                            <h1 className="text-3xl font-bold mb-3">{product.productName}</h1>
                            <div onClick={scrollToReviews} className="rating-section flex items-center cursor-pointer">
                                {renderStars(product.averageRating)}
                                <p className="ml-2 text-sm text-gray-600">
                                    {product.averageRating.toFixed(1)} ({product.reviewCount} opinie)
                                </p>
                            </div>
                        </div>

                        {/* Prawa strona: Podział na sekcje 3 i 4 */}
                        <div className="flex space-x-4">
                            {/* Sekcja 3: Specyfikacja */}
                            <div className="w-3/5 max-w-xl mx-auto my-8 bg-white shadow-lg rounded-lg p-6">
                                <h2 className="text-2xl font-bold mb-4">Specyfikacja</h2>
                                <div className="bg-gray-100 shadow-md rounded-lg overflow-hidden">
                                    <table className="min-w-full bg-white table-auto border-t border-gray-200">
                                        <tbody>
                                            {product.productSpecs && product.productSpecs.slice(0, 4).map((spec, index) => (
                                                <tr key={index}>
                                                    <td className="w-1/4 px-2 py-2 text-gray-700 font-semibold align-top text-sm border-t border-gray-200">{spec.specs?.specName}</td>
                                                    <td className="w-3/4 px-2 py-2 text-gray-900 align-top border-t border-gray-200"> 
                                                        {Array.isArray(spec.specs?.specValue) ? (
                                                            <div className="whitespace-normal text-sm">
                                                                {spec.specs.specValue.slice(0, 4).map((value, idx) => (
                                                                    <div key={idx} className="block">{value}</div>
                                                                ))}
                                                            </div>
                                                        ) : (
                                                            <div className="text-sm">{spec.specs?.specValue}</div>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                    <div className="flex justify-center items-center cursor-pointer">
                                        <button
                                            className="text-gray-600 hover:bg-gray-200 hover:text-gray-800 flex items-center justify-center transition-all duration-300 w-full py-3 bg-gray-100 rounded"
                                            onClick={scrollToFullSpecs}
                                        >
                                            Przewiń do pełnej specyfikacji
                                            <svg
                                                xmlns="http://www.w3.org/2000/svg"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                                strokeWidth={1.5}
                                                stroke="currentColor"
                                                className="w-5 h-5 ml-1"
                                            >
                                                <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 5.25 7.5 7.5 7.5-7.5m-15 6 7.5 7.5 7.5-7.5" />
                                            </svg>
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Sekcja 4: Cena, ilość i przycisk dodania do koszyka */}
                            <div className="w-2/5 flex flex-col justify-between border-t max-w-xl mx-auto my-9 bg-white shadow-lg rounded-lg p-3">
                                <div className="pt-4">
                                    
                                    <div className="flex justify-end mb-2">
                                        <p className="text-3xl font-bold text-right">{product.productPrice.toFixed(2)} zł</p>
                                    </div>

                                    {/* Wybór ilości i przycisk Dodaj do koszyka */}
                                    <div className="flex items-center justify-between space-x-2 mb-4 sm:flex-nowrap flex-wrap">
                                        <label className="block text-sm font-semibold">
                                            <select
                                                value={quantity}
                                                onChange={(e) => setQuantity(parseInt(e.target.value, 10))}
                                                className="border border-gray-300 rounded-md p-1 text-sm"
                                            >
                                                {[...Array(9).keys()].map(x => x + 1).map(num => (
                                                    <option key={num} value={num}>{num}</option>
                                                ))}
                                            </select>
                                        </label>

                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleAddToCart();
                                            }}
                                            className="flex items-center bg-green-500 text-white py-2 px-2 rounded-md text-base font-semibold hover:bg-green-600 sm:w-auto w-full justify-center mt-2 sm:mt-0"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 mr-1">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007ZM8.625 10.5a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm7.5 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
                                            </svg>
                                            <span className="whitespace-nowrap">Dodaj do koszyka</span>
                                        </button>
                                    </div>
                                    {selectedProduct && (
                                        <AddToCartModal
                                            product={selectedProduct}
                                            show={showModal}
                                            onContinueShopping={() => setShowModal(false)}  // Zamknij modal
                                            onGoToCart={() => navigate('/cart')}  // Przejście do koszyka
                                        />
                                    )}

                                    <div className="flex items-center space-x-2">
                                        {/* Ikonka magazynu */}
                                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-navbar">
                                            <path d="M5.223 2.25c-.497 0-.974.198-1.325.55l-1.3 1.298A3.75 3.75 0 0 0 7.5 9.75c.627.47 1.406.75 2.25.75.844 0 1.624-.28 2.25-.75.626.47 1.406.75 2.25.75.844 0 1.623-.28 2.25-.75a3.75 3.75 0 0 0 4.902-5.652l-1.3-1.299a1.875 1.875 0 0 0-1.325-.549H5.223Z" />
                                            <path fillRule="evenodd" d="M3 20.25v-8.755c1.42.674 3.08.673 4.5 0A5.234 5.234 0 0 0 9.75 12c.804 0 1.568-.182 2.25-.506a5.234 5.234 0 0 0 2.25.506c.804 0 1.567-.182 2.25-.506 1.42.674 3.08.675 4.5.001v8.755h.75a.75.75 0 0 1 0 1.5H2.25a.75.75 0 0 1 0-1.5H3Zm3-6a.75.75 0 0 1 .75-.75h3a.75.75 0 0 1 .75.75v3a.75.75 0 0 1-.75.75h-3a.75.75 0 0 1-.75-.75v-3Zm8.25-.75a.75.75 0 0 0-.75.75v5.25c0 .414.336.75.75.75h3a.75.75 0 0 0 .75-.75v-5.25a.75.75 0 0 0-.75-.75h-3Z" clipRule="evenodd" />
                                        </svg>
                                        {/* Tekst z ilością w magazynie */}
                                        <p className="text-sm">Ilość w magazynie: {product.productQuantity}</p>
                                    </div>
                                    {/* Kategoria */}
                                    <div className="flex items-center space-x-2 mt-2">
                                        {/* Ikonka kategorii */}
                                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-navbar">
                                            <path fillRule="evenodd" d="M2.25 4.125c0-1.036.84-1.875 1.875-1.875h5.25c1.036 0 1.875.84 1.875 1.875V17.25a4.5 4.5 0 1 1-9 0V4.125Zm4.5 14.25a1.125 1.125 0 1 0 0-2.25 1.125 1.125 0 0 0 0 2.25Z" clipRule="evenodd" />
                                            <path d="M10.719 21.75h9.156c1.036 0 1.875-.84 1.875-1.875v-5.25c0-1.036-.84-1.875-1.875-1.875h-.14l-8.742 8.743c-.09.089-.18.175-.274.257ZM12.738 17.625l6.474-6.474a1.875 1.875 0 0 0 0-2.651L15.5 4.787a1.875 1.875 0 0 0-2.651 0l-.1.099V17.25c0 .126-.003.251-.01.375Z" />
                                        </svg>
                                        <p className="text-sm">Kategoria: {product.categories?.categoryName}</p>
                                    </div>

                                    {/* Producent */}
                                    <div className="flex items-center space-x-2 mt-2">
                                        {/* Ikonka producenta */}
                                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-navbar">
                                            <path fillRule="evenodd" d="M12 6.75a5.25 5.25 0 0 1 6.775-5.025.75.75 0 0 1 .313 1.248l-3.32 3.319c.063.475.276.934.641 1.299.365.365.824.578 1.3.64l3.318-3.319a.75.75 0 0 1 1.248.313 5.25 5.25 0 0 1-5.472 6.756c-1.018-.086-1.87.1-2.309.634L7.344 21.3A3.298 3.298 0 1 1 2.7 16.657l8.684-7.151c.533-.44.72-1.291.634-2.309A5.342 5.342 0 0 1 12 6.75ZM4.117 19.125a.75.75 0 0 1 .75-.75h.008a.75.75 0 0 1 .75.75v.008a.75.75 0 0 1-.75.75h-.008a.75.75 0 0 1-.75-.75v-.008Z" clipRule="evenodd" />
                                            <path d="m10.076 8.64-2.201-2.2V4.874a.75.75 0 0 0-.364-.643l-3.75-2.25a.75.75 0 0 0-.916.113l-.75.75a.75.75 0 0 0-.113.916l2.25 3.75a.75.75 0 0 0 .643.364h1.564l2.062 2.062 1.575-1.297Z" />
                                            <path fillRule="evenodd" d="m12.556 17.329 4.183 4.182a3.375 3.375 0 0 0 4.773-4.773l-3.306-3.305a6.803 6.803 0 0 1-1.53.043c-.394-.034-.682-.006-.867.042a.589.589 0 0 0-.167.063l-3.086 3.748Zm3.414-1.36a.75.75 0 0 1 1.06 0l1.875 1.876a.75.75 0 1 1-1.06 1.06L15.97 17.03a.75.75 0 0 1 0-1.06Z" clipRule="evenodd" />
                                        </svg>
                                        <p className="text-sm">Producent: {product.manufacturers?.manufacturerName}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </div>

            {/* Opis produktu */}
            <div className="max-w-7xl mx-auto bg-white shadow-lg rounded-lg p-8 my-8">
                <h2 className="text-3xl font-bold mb-4">Opis produktu</h2>
                <p>{product.productDescription}</p>
            </div>

            {/* Specyfikacja pełna */}
            <div id="fullSpecs" className="max-w-7xl mx-auto bg-white shadow-lg rounded-lg p-8 my-8">
                <h2 className="text-3xl font-bold mb-6">Specyfikacja</h2>
                <div className="bg-gray-100 shadow-md rounded-lg overflow-hidden">
                    <table className="min-w-full bg-white">
                        <tbody>
                            {product.productSpecs && product.productSpecs.map((spec, index) => (
                                <tr key={index} className={`${index % 2 === 0 ? 'bg-gray-100' : 'bg-white'}`}>
                                    <td className="w-1/2 px-8 py-2 text-gray-700 font-semibold align-top">{spec.specs?.specName}</td>
                                    <td className="w-1/2 px-4 py-2 text-gray-900 align-top">
                                        {Array.isArray(spec.specs?.specValue) ? (
                                            <div className="whitespace-normal">
                                                {spec.specs.specValue.map((value, idx) => (
                                                    <div key={idx} className="block">{value}</div>
                                                ))}
                                            </div>
                                        ) : (
                                            <div>{spec.specs?.specValue}</div>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
            {/* Recenzje */}
            <div id="opinie" className="max-w-7xl mx-auto bg-white shadow-lg rounded-lg p-8 my-8">
                {/* Tytuł sekcji */}
                <h3 className="text-3xl font-bold mb-2">Opinie</h3>
                <div className="flex flex-row justify-between items-start bg-white shadow-lg rounded-lg p-6 my-8 max-w-7xl mx-auto">

                    {/* Sekcja lewa - tytuł i ocena */}
                    <div className="flex flex-col items-start">
                        

                        {/* Średnia ocena i gwiazdki */}
                        <div className="flex flex-col items-start">
                            {/* Średnia ocena liczbowo */}
                            <div className="flex items-center">
                                <span className="text-4xl font-bold">{product.averageRating.toFixed(1)}</span>
                                <span className="text-gray-500 text-3xl ml-2">/5</span>
                            </div>
                            {/* Liczba opinii */}
                            <span className="text-gray-500 mt-1">({product.reviewCount} opinie)</span>
                            {/* Wizualizacja gwiazdek */}
                            <div className="flex mt-2">
                                {Array(5).fill(0).map((_, index) => {
                                    const isHalfStar = product.averageRating % 1 >= 0.5 && index === Math.floor(product.averageRating);

                                    return (
                                        <svg
                                            key={index}
                                            xmlns="http://www.w3.org/2000/svg"
                                            viewBox="0 0 24 24"
                                            className="w-8 h-8 text-yellow-500"
                                            fill={index < Math.floor(product.averageRating) ? "currentColor" : "none"}
                                            stroke={isHalfStar ? "currentColor" : "none"}
                                        >
                                            {isHalfStar ? (
                                                <defs>
                                                    <linearGradient id={`halfStar${index}`} x1="0%" y1="0%" x2="100%" y2="0%">
                                                        <stop offset="50%" style={{ stopColor: "currentColor", stopOpacity: 1 }} />
                                                        <stop offset="50%" style={{ stopColor: "transparent", stopOpacity: 1 }} />
                                                    </linearGradient>
                                                </defs>
                                            ) : null}
                                            <path
                                                d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"
                                                fill={isHalfStar ? `url(#halfStar${index})` : index < Math.floor(product.averageRating) ? "currentColor" : "none"}
                                                stroke="currentColor"
                                            />
                                        </svg>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    {/* Sekcja prawa - przycisk do otwarcia modalu */}
                    <div className="bg-gray-100 p-6 rounded-lg text-center max-w-xs">
                        <h4 className="text-xl font-bold mb-2">Masz ten produkt?</h4>
                        <p className="text-sm text-gray-600 mb-4">Oceń {product.productName} i pomóż innym w wyborze</p>
                        <button
                            onClick={() => setShowReviewModal(true)}
                            className="bg-black text-white py-2 px-4 rounded mt-2 w-full"
                        >
                            Dodaj opinię
                        </button>
                    </div>
                </div>
                <div className="max-w-7xl mx-auto my-8">
                    {/* Sprawdź, czy użytkownik wystawił opinię */}
                    {userReview ? (
                        <div className="bg-gray-100 p-6 rounded-lg shadow-lg">
                            <h4 className="text-xl font-bold mb-2">Twoja opinia:</h4>
                            <div className="flex items-center mb-2">
                                <div className="flex text-yellow-500">
                                    {Array(5).fill(0).map((_, index) => {
                                        const isHalfStar = userReview.reviewRate % 1 >= 0.5 && index === Math.floor(userReview.reviewRate);
                                        return (
                                            <svg
                                                key={index}
                                                xmlns="http://www.w3.org/2000/svg"
                                                viewBox="0 0 24 24"
                                                className="w-5 h-5"
                                                fill={index < Math.floor(userReview.reviewRate) ? "currentColor" : "none"}
                                                stroke={isHalfStar ? "currentColor" : "none"}
                                            >
                                                {isHalfStar ? (
                                                    <defs>
                                                        <linearGradient id={`userHalfStar${index}`} x1="0%" y1="0%" x2="100%" y2="0%">
                                                            <stop offset="50%" style={{ stopColor: "currentColor", stopOpacity: 1 }} />
                                                            <stop offset="50%" style={{ stopColor: "transparent", stopOpacity: 1 }} />
                                                        </linearGradient>
                                                    </defs>
                                                ) : null}
                                                <path
                                                    d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"
                                                    fill={isHalfStar ? `url(#userHalfStar${index})` : index < Math.floor(userReview.reviewRate) ? "currentColor" : "none"}
                                                    stroke="currentColor"
                                                />
                                            </svg>
                                        );
                                    })}
                                </div>
                                <span className="text-sm text-gray-500 ml-2">({userReview.reviewRate} / 5)</span>
                            </div>
                            <p className="text-lg font-semibold">{userReview.reviewTitle}</p>
                            <p className="text-gray-700 mt-2">{userReview.reviewContent}</p>
                            <p className="text-sm text-gray-500 mt-2">Opublikowano: {formatDate(userReview.createdDate)}</p>

                            {/* Przycisk do edycji i usuwania recenzji */}
                            <div className="flex space-x-4 mt-4">
                                <button
                                    onClick={() => setShowReviewModal(true)}
                                    className="text-blue-600 hover:underline"
                                >
                                    Edytuj opinię
                                </button>
                                <button
                                    onClick={handleDeleteReview}
                                    className="text-red-600 hover:underline"
                                >
                                    Usuń opinię
                                </button>
                            </div>
                        </div>
                    ) : null}
                </div>
                
                {/* Ostatnie recenzje */}
                <h3 className="text-2xl font-bold mt-8 mb-4">Opinie użytkowników:</h3>
                <ul>
                    {reviews.length > 0 ? reviews.map((rev, index) => (
                        <li key={index} className="bg-white p-6 rounded-lg shadow-lg mb-4">
                            <div className="flex items-center">
                                {/* Ikona użytkownika */}
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6 text-gray-500 mr-2">
                                    <path fillRule="evenodd" d="M18.685 19.097A9.723 9.723 0 0 0 21.75 12c0-5.385-4.365-9.75-9.75-9.75S2.25 6.615 2.25 12a9.723 9.723 0 0 0 3.065 7.097A9.716 9.716 0 0 0 12 21.75a9.716 9.716 0 0 0 6.685-2.653Zm-12.54-1.285A7.486 7.486 0 0 1 12 15a7.486 7.486 0 0 1 5.855 2.812A8.224 8.224 0 0 1 12 20.25a8.224 8.224 0 0 1-5.855-2.438ZM15.75 9a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0Z" clipRule="evenodd" />
                                </svg>
                                <span className="font-bold">{rev.author || "Anonimowy użytkownik"}</span>
                                <span className="ml-auto text-gray-500 text-sm">{formatDate(rev.createdDate)}</span>
                            </div>
                            <div className="flex items-center mt-2">
                                <div className="flex text-yellow-500">
                                    {/* Ikony gwiazdek z obsługą połówek */}
                                    {Array(5).fill(0).map((_, index) => {
                                        const isHalfStar = rev.reviewRate % 1 >= 0.5 && index === Math.floor(rev.reviewRate);
                                        return (
                                            <svg
                                                key={index}
                                                xmlns="http://www.w3.org/2000/svg"
                                                viewBox="0 0 24 24"
                                                className="w-4 h-4"
                                                fill={index < Math.floor(rev.reviewRate) ? "currentColor" : "none"}
                                                stroke={isHalfStar ? "currentColor" : "none"}
                                            >
                                                {isHalfStar ? (
                                                    <defs>
                                                        <linearGradient id={`halfStar${index}`} x1="0%" y1="0%" x2="100%" y2="0%">
                                                            <stop offset="50%" style={{ stopColor: "currentColor", stopOpacity: 1 }} />
                                                            <stop offset="50%" style={{ stopColor: "transparent", stopOpacity: 1 }} />
                                                        </linearGradient>
                                                    </defs>
                                                ) : null}
                                                <path
                                                    d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"
                                                    fill={isHalfStar ? `url(#halfStar${index})` : index < Math.floor(rev.reviewRate) ? "currentColor" : "none"}
                                                    stroke="currentColor"
                                                />
                                            </svg>
                                        );
                                    })}
                                </div>
                                <span className="text-gray-500 text-sm ml-2">({rev.reviewRate} / 5)</span>
                            </div>
                            {/* Tytuł opinii */}
                            <p className="text-lg font-semibold mt-4">{rev.reviewTitle}</p>
                            {/* Treść opinii */}
                            <p className="text-gray-700 mt-2">{rev.reviewContent}</p>
                        </li>
                    )) : <p>Brak recenzji.</p>}
                </ul>
                {showMore && reviews.length > 0 && (
                    <button className="text-blue-600 mt-4" onClick={() => fetchRecentReviews(reviewPage + 1)}>Pokaż więcej</button>
                )}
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
            
            {/* Modal recenzji */}
            <ReviewModal
                showModal={showReviewModal}
                setShowModal={setShowReviewModal}
                productId={productId}
                userReview={userReview}
                onReviewSubmit={handleReviewSubmit}
            />
        </div>
    );


};

ProductPage.propTypes = {
    onUpdateCartCount: PropTypes.func.isRequired
};

export default ProductPage;

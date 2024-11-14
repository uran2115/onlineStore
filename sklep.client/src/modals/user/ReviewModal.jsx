import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import apiService from '../../services/apiService';

const ReviewModal = ({ showModal, setShowModal, productId, userReview, onReviewSubmit }) => {
    const [reviewTitle, setReviewTitle] = useState('');
    const [reviewContent, setReviewContent] = useState('');
    const [reviewRate, setReviewRate] = useState(1);
    const [hoveredRate, setHoveredRate] = useState(0); // Dodane do obsługi podświetlenia gwiazdek
    const [productDetails, setProductDetails] = useState(null);

    useEffect(() => {
        const fetchProductDetails = async () => {
            try {
                const response = await apiService.get(`/product/GetProductById/${productId}`);
                setProductDetails(response.data);
            } catch (error) {
                console.error('Error fetching product details:', error);
            }
        };

        if (showModal) {
            fetchProductDetails();
        }

        if (userReview) {
            setReviewTitle(userReview.reviewTitle);
            setReviewContent(userReview.reviewContent);
            setReviewRate(userReview.reviewRate);
        } else {
            setReviewTitle('');
            setReviewContent('');
            setReviewRate(1);
        }
    }, [showModal, userReview, productId]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        const reviewData = { reviewTitle, reviewContent, reviewRate };

        try {
            onReviewSubmit(reviewData); // Wywołaj z danymi
            setShowModal(false);
        } catch (error) {
            console.error('Error submitting review:', error);
        }
    };

    const handleStarClick = (rate) => {
        setReviewRate(rate);
    };

    return (
        showModal && (
            <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
                <div className="bg-white rounded-lg w-full max-w-md p-6 shadow-lg relative">
                    {/* Close Button */}
                    <button
                        className="absolute top-2 right-2 text-gray-500 hover:text-gray-700"
                        onClick={() => setShowModal(false)}
                    >
                        &times;
                    </button>

                    {/* Produkt i nazwa */}
                    <div className="flex items-center mb-4">
                        {productDetails?.productImages?.[0] ? (
                            <img
                                src={productDetails.productImages[0].productImagePath}
                                alt={productDetails.productName}
                                className="w-20 h-20 object-contain mr-4" // Zwiększono rozmiar obrazka
                            />
                        ) : (
                            <div className="w-20 h-20 bg-gray-200 mr-4 flex items-center justify-center">
                                Brak zdjęcia
                            </div>
                        )}
                        <h2 className="text-lg font-semibold">{productDetails?.productName || 'Produkt'}</h2>
                    </div>

                    {/* Ocena gwiazdkowa */}
                    <div className="text-center mb-4">
                        <p className="font-semibold text-gray-700">Twoja ocena produktu</p>
                        <div className="flex justify-center mt-2">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <svg
                                    key={star}
                                    onClick={() => handleStarClick(star)}
                                    onMouseEnter={() => setHoveredRate(star)} // Ustawienie podświetlenia przy najechaniu
                                    onMouseLeave={() => setHoveredRate(0)} // Usunięcie podświetlenia po opuszczeniu
                                    xmlns="http://www.w3.org/2000/svg"
                                    fill={star <= (hoveredRate || reviewRate) ? 'gold' : 'none'}
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    className="w-8 h-8 cursor-pointer"
                                    style={{ stroke: star <= (hoveredRate || reviewRate) ? 'gold' : 'gray' }} // Szary border
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="1.5"
                                        d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"
                                    />
                                </svg>
                            ))}
                        </div>
                    </div>

                    {/* Formularz opinii */}
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <label className="block">
                            <span className="text-gray-700">Tytuł</span>
                            <input
                                type="text"
                                value={reviewTitle}
                                onChange={(e) => setReviewTitle(e.target.value)}
                                required
                                className="w-full mt-1 p-2 border border-gray-300 rounded-lg focus:ring focus:ring-opacity-50 focus:ring-blue-500"
                            />
                        </label>

                        <label className="block">
                            <span className="text-gray-700">Co sądzisz o tym produkcie?</span>
                            <textarea
                                value={reviewContent}
                                onChange={(e) => setReviewContent(e.target.value)}
                                required
                                rows="4"
                                className="w-full mt-1 p-2 border border-gray-300 rounded-lg focus:ring focus:ring-opacity-50 focus:ring-blue-500 resize-none"
                            ></textarea>
                        </label>

                        <button
                            type="submit"
                            className="w-full py-2 bg-navbar text-white font-semibold rounded-lg hover:bg-navbarhover transition duration-200"
                        >
                            {userReview ? 'Zaktualizuj recenzję' : 'Dodaj recenzję'}
                        </button>
                    </form>
                </div>
            </div>
        )
    );
};

ReviewModal.propTypes = {
    showModal: PropTypes.bool.isRequired,
    setShowModal: PropTypes.func.isRequired,
    productId: PropTypes.string.isRequired,
    userReview: PropTypes.object,
    onReviewSubmit: PropTypes.func.isRequired,
};

export default ReviewModal;

import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import apiService from '../services/apiService';
import UserDataModal from '../modals/user/UserDataModal';

const OrderConfirmationPage = () => {
    const [cartItems, setCartItems] = useState([]);
    const [totalPrice, setTotalPrice] = useState(0.00);
    const [userData, setUserData] = useState(null);
    const navigate = useNavigate();
    const [isUserDataModalOpen, setIsUserDataModalOpen] = useState(false);
    const { orderId } = useParams();
    const [showConfirmationModal, setShowConfirmationModal] = useState(false);

    useEffect(() => {
        fetchCart();
        fetchUserData();
    }, []);

    const handleUserDataChange = (updatedUserData) => {
        setUserData(updatedUserData);
    };

    const fetchCart = async () => {
        try {
            const response = await apiService.get('/cart/GetCart');
            const cart = response.data.cart;

            const updatedCartItems = await Promise.all(cart.map(async (item) => {
                const productDetails = await fetchProductDetails(item.productId);
                return {
                    ...item,
                    productImage: productDetails?.productImages?.[0]?.productImagePath || null,
                };
            }));

            setCartItems(updatedCartItems);
            setTotalPrice(response.data.totalPrice);
        } catch (error) {
            console.error('Error fetching cart:', error);
        }
    };

    const fetchProductDetails = async (productId) => {
        try {
            const response = await apiService.get(`/product/GetProductById/${productId}`);
            return response.data;
        } catch (error) {
            console.error('Error fetching product details:', error);
            return null;
        }
    };

    const fetchUserData = async () => {
        try {
            const response = await apiService.get('/userData/GetUserData');
            setUserData(response.data);
        } catch (error) {
            console.error('Error fetching user data:', error);
        }
    };

    const handleConfirmOrder = async () => {
        try {
            await apiService.post(`/order/ConfirmOrder/${orderId}`);
            setShowConfirmationModal(true);
        } catch (error) {
            console.error('Error confirming order:', error);
            alert('Error confirming order. Please try again.');
        }
    };

    const handleCloseModal = () => {
        setShowConfirmationModal(false);
        navigate('/'); // Przekierowanie na stronę główną
    };

    return (
        <div className="bg-background min-h-screen p-5 pt-32">
            <div className="p-8 bg-background max-w-5xl mx-auto flex flex-col md:flex-row gap-6">
                {/* Left side: User Data */}
                <div className="md:w-1/2 bg-gray-100 p-4 bg-white rounded-lg shadow-md relative h-44">
                    <h2 className="text-lg font-semibold mb-4">Adres dostawy</h2>
                    {userData ? (
                        <div>
                            <p className="font-bold">{userData.userFirstName} {userData.userSurname}</p>
                            <p>{userData.userStreet} {userData.userHomeNumber}</p>
                            <p>{userData.userPostalCode} {userData.userTown}</p>
                            <p>{userData.userCountry}</p>
                            <button
                                onClick={() => setIsUserDataModalOpen(true)}
                                className="absolute top-4 right-4 bg-white p-2 rounded-lg hover:bg-gray-200 flex items-center space-x-1"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-4 h-4">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232a3 3 0 014.243 4.243L7.5 21H3v-4.5l11.732-11.732z" />
                                </svg>
                                <span>Zmień</span>
                            </button>
                        </div>
                    ) : (
                        <p>Loading...</p>
                    )}
                </div>

                {/* Right side: Order Summary */}
                <div className="md:w-1/2 flex flex-col">
                    <div className="bg-white p-4 rounded-lg shadow-md overflow-y-auto max-h-60 mb-4">
                        <ul className="space-y-4">
                            {cartItems.map(item => (
                                <li key={item.cartProductId} className="flex items-center p-4 bg-white rounded-lg shadow-sm space-x-4">
                                    {item.productImage && (
                                        <img src={item.productImage} alt={item.productName} className="w-16 h-16 object-cover rounded mr-4" />
                                    )}
                                    <div className="flex-1">
                                        <h2 className="font-medium">{item.productName}</h2>
                                        <p className="text-gray-600">{item.productPrice.toFixed(2)} zł</p>
                                    </div>
                                    <p className="text-gray-600">{item.cartProductQuantity} szt.</p>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Total Price and Confirm Button */}
                    <div className="bg-white p-4 rounded-lg shadow-md">
                        <div className="flex justify-between items-center mb-4">
                            <p className="text-lg font-semibold">Do zapłaty:</p>
                            <p className="text-xl font-bold">{totalPrice.toFixed(2)} zł</p>
                        </div>
                        <button onClick={handleConfirmOrder} className="w-full py-2 bg-green-500 text-white rounded-lg hover:bg-green-600">
                            Potwierdź zamówienie
                        </button>
                    </div>
                </div>
                {showConfirmationModal && (
                    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
                        <div className="bg-white p-6 rounded-lg shadow-lg max-w-sm w-full text-center">
                            <div className="flex items-center justify-center mb-4">
                                <h2 className="text-2xl font-semibold">Zamówienie potwierdzone</h2>
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 text-green-500">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                                </svg>
                            </div>
                            <p className="text-lg">Twoje zamówienie zostało zrealizowane pomyślnie.</p>
                            <button
                                onClick={handleCloseModal}
                                className="mt-6 py-2 px-4 bg-green-500 text-white rounded-lg hover:bg-green-600"
                            >
                                Wróć do strony głównej
                            </button>
                        </div>
                    </div>
                )}
                {/* UserDataModal */}
                {isUserDataModalOpen && (
                    <UserDataModal
                        title="Edytuj dane adresowe"
                        isOpen={isUserDataModalOpen}
                        onRequestClose={() => setIsUserDataModalOpen(false)}
                        userData={userData}
                        onUserDataChange={handleUserDataChange}
                    />
                )}
            </div>
        </div>
    );

};

export default OrderConfirmationPage;

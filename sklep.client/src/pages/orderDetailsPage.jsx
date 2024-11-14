import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import apiService from '../services/apiService';

const OrderDetailsPage = () => {
    const { orderId } = useParams();
    const [order, setOrder] = useState(null);
    const [userData, setUserData] = useState(null); // Dodajemy stan dla danych użytkownika
    const navigate = useNavigate();

    useEffect(() => {
        fetchOrderDetails();
        fetchUserData(); // Pobieramy dane użytkownika
    }, [orderId]);

    const fetchOrderDetails = async () => {
        try {
            const response = await apiService.get(`/order/GetOrderById/${orderId}`);
            setOrder(response.data);
        } catch (error) {
            console.error('Error fetching order details:', error);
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

    const formatOrderDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('pl-PL', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        });
    };

    const handleProductClick = (productId) => {
        navigate(`/product/${productId}`);
    };

    if (!order) {
        return <p>Ładowanie danych zamówienia...</p>;
    }

    return (
        <div className="bg-background min-h-screen">
            <div className="container mx-auto bg-white p-8 pt-32 rounded-lg">
                <h1 className="text-2xl font-bold mb-2">Zamówienie nr {order.orderNumber}</h1>
                <p className="text-gray-600 mb-4">złożone {formatOrderDate(order.orderDateOfOrder)}</p>

                <h2 className="text-xl font-semibold mb-2">Adres dostawy</h2>
                <div className="md:w-1/4 bg-gray-50 p-4 rounded-lg shadow-md mb-6">
                    {userData ? (
                        <div>
                            <p className="font-bold">{userData.userFirstName} {userData.userSurname}</p>
                            <p>{userData.userStreet} {userData.userHomeNumber}</p>
                            <p>{userData.userPostalCode} {userData.userTown}</p>
                            <p>{userData.userCountry}</p>
                        </div>
                    ) : (
                        <p>Ładowanie danych odbiorcy...</p>
                    )}
                </div>

                <h2 className="text-xl font-semibold mb-2">Zamówienie</h2>
                <ul className="mb-6">
                    {order.orderProducts.map(product => (
                        <li
                            key={product.productId}
                            className="flex items-center justify-between py-4 border-b cursor-pointer"
                            onClick={() => handleProductClick(product.productId)}
                        >
                            <div className="flex items-center space-x-4">
                                <img
                                    src={product.productImagePath || 'placeholder_image_url'}
                                    alt={product.productName}
                                    className="w-16 h-16 object-cover rounded-lg"
                                />
                                <div>
                                    <p className="font-medium">{product.productName}</p>
                                </div>
                            </div>
                            <div className="text-right">
                                <p>{product.orderProductQuantity} szt.</p>
                                <p>{product.productPrice ? product.productPrice.toFixed(2) : "Brak danych"} zł</p>
                            </div>
                        </li>
                    ))}
                </ul>
                <div className="flex justify-between font-bold text-gray-900 mt-4">
                    <span>Razem:</span>
                    <span>{order.orderTotalPrice ? order.orderTotalPrice.toFixed(2) : "Brak danych"} zł</span>
                </div>
            </div>
        </div>
    );
};

export default OrderDetailsPage;

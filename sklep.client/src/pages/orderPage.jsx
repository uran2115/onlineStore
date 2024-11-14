import { useEffect, useState } from 'react';
import apiService from '../services/apiService';
import { useNavigate } from 'react-router-dom';

const OrdersPage = () => {
    const [orders, setOrders] = useState([]);
    const [sortedOrders, setSortedOrders] = useState([]);
    const [sortOrder, setSortOrder] = useState("desc");
    const [currentPage, setCurrentPage] = useState(1);
    const ordersPerPage = 5;
    const navigate = useNavigate();

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const response = await apiService.get('/order/GetUserOrders');
                const confirmedOrders = response.data.filter(order => order.orderStatus === 'Confirmed');
                setOrders(confirmedOrders);
                sortOrders(confirmedOrders, "desc"); // Sortowanie bazowe
            } catch (error) {
                console.error('Error fetching orders:', error);
            }
        };

        fetchOrders();
    }, []);

    const sortOrders = (orders, order) => {
        const sorted = [...orders].sort((a, b) => {
            const dateA = new Date(a.orderDateOfOrder);
            const dateB = new Date(b.orderDateOfOrder);
            return order === "asc" ? dateA - dateB : dateB - dateA;
        });
        setSortedOrders(sorted);
    };

    const handleSortChange = (e) => {
        const selectedOrder = e.target.value;
        setSortOrder(selectedOrder);
        sortOrders(orders, selectedOrder);
    };

    const formatOrderDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('pl-PL', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        });
    };

    const handleOrderClick = (orderId) => {
        navigate(`/order/${orderId}`);
    };

    // Paginacja
    const indexOfLastOrder = currentPage * ordersPerPage;
    const indexOfFirstOrder = indexOfLastOrder - ordersPerPage;
    const currentOrders = sortedOrders.slice(indexOfFirstOrder, indexOfLastOrder);
    const totalPages = Math.ceil(sortedOrders.length / ordersPerPage);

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

    return (
        <div className="bg-background min-h-screen">
            <div className="container mx-auto p-8 pt-32">
                <h1 className="text-2xl font-bold mb-6">Twoje Zamówienia</h1>
                <div className="flex items-center mb-6">
                    <label className="mr-2 text-lg font-semibold">Sortuj:</label>
                    <select
                        value={sortOrder}
                        onChange={handleSortChange}
                        className="border border-accentNew rounded px-2 py-1"
                    >
                        <option value="desc">Od najnowszego</option>
                        <option value="asc">Od najstarszego</option>
                    </select>
                </div>

                {currentOrders.length === 0 ? (
                    <p className="text-gray-700">Brak zamówień.</p>
                ) : (
                    currentOrders.map(order => (
                        <div
                            key={order.orderId}
                            onClick={() => handleOrderClick(order.orderId)}
                            className="flex items-center justify-between p-4 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 mb-4"
                        >
                            <div>
                                <h4 className="font-bold text-gray-800">Zakończone</h4>
                                <p className="text-gray-600">{formatOrderDate(order.orderDateOfOrder)}</p>
                                <p className="text-sm text-gray-500">nr {order.orderNumber}</p>
                                <p className="font-semibold text-gray-800 mt-2">{order.orderTotalPrice.toFixed(2)} zł</p>
                            </div>
                            <div className="flex space-x-2">
                                {order.orderProducts.map(product => (
                                    <img
                                        key={product.productId}
                                        src={product.productImagePath || 'placeholder_image_url'}
                                        alt={product.productName}
                                        className="w-20 h-20 object-cover rounded-lg"
                                    />
                                ))}
                            </div>
                        </div>
                    ))
                )}

                {/* Paginacja */}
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
            </div>
        </div>
    );
};

export default OrdersPage;

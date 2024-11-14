import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import apiService from '../services/apiService';
import { useAuth } from '../services/authContext';
import { useNavigate } from 'react-router-dom';
import { clearCart } from '../services/cartService';

const CartPage = ({ onUpdateCartCount }) => {
    const [cartItems, setCartItems] = useState([]);
    const [totalPrice, setTotalPrice] = useState(0.00);
    const [showClearCartModal, setShowClearCartModal] = useState(false);
    const { isLoggedIn, roles } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        fetchCart();
    }, []);

    const fetchCart = async () => {
        try {
            const response = await apiService.get('/cart/GetCart');
            const cart = response.data.cart;

            const aggregatedCart = cart.reduce((acc, item) => {
                const existingItem = acc.find(i => i.productId === item.productId);
                if (existingItem) {
                    existingItem.cartProductQuantity += item.cartProductQuantity;
                } else {
                    acc.push({ ...item });
                }
                return acc;
            }, []);

            const updatedCartItems = await Promise.all(aggregatedCart.map(async (item) => {
                const productDetails = await fetchProductDetails(item.productId);
                return {
                    ...item,
                    productImage: productDetails?.productImages?.[0]?.productImagePath || null,
                    isCustomQuantity: item.cartProductQuantity > 4,
                };
            }));

            setCartItems(updatedCartItems);
            calculateTotal(updatedCartItems);
        } catch (error) {
            if (error.response && error.response.status !== 401) {
                console.error('Error fetching cart:', error);
            }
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

    const handleClearCart = async () => {
        try {
            await clearCart(onUpdateCartCount);
            setCartItems([]);
            setTotalPrice(0);
        } catch (error) {
            console.error('Error clearing cart:', error);
        }
    };

    const handleQuantityChange = async (cartProductId, newQuantity, isCustom = false) => {
        if (newQuantity < 1 || newQuantity > 99) {
            alert('Quantity must be between 1 and 99');
            return;
        }

        try {
            await apiService.patch(`/cart/EditCartProduct/${cartProductId}`, { newQuantity }, {
                headers: {
                    'Content-Type': 'application/json',
                }
            });

            setCartItems(prevItems =>
                prevItems.map(item =>
                    item.cartProductId === cartProductId
                        ? {
                            ...item,
                            cartProductQuantity: newQuantity,
                            isCustomQuantity: isCustom,
                        }
                        : item
                )
            );

            calculateTotal(cartItems.map(item =>
                item.cartProductId === cartProductId
                    ? { ...item, cartProductQuantity: newQuantity }
                    : item
            ));
        } catch (error) {
            if (error.response && error.response.status !== 401) {
                console.error('Error updating cart product quantity:', error);
            }
        }
    };

    const calculateTotal = (updatedCartItems) => {
        const newTotal = updatedCartItems.reduce((acc, item) => acc + item.cartProductQuantity * item.productPrice, 0);
        setTotalPrice(newTotal);
        const totalItemsCount = updatedCartItems.reduce((sum, item) => sum + item.cartProductQuantity, 0);
        onUpdateCartCount(totalItemsCount);
    };

    const handleRemove = async (cartProductId) => {
        try {
            await apiService.delete(`/cart/RemoveFromCart/${cartProductId}`);
            fetchCart();
        } catch (error) {
            if (error.response && error.response.status !== 401) {
                console.error('Error removing cart product:', error);
            }
        }
    };

    const handleCheckout = async () => {
        if (!isLoggedIn) {
            navigate('/login');
        } else if (!roles.includes('Client')) {
            navigate('/userData');
        } else {
            try {
                const response = await apiService.post('/order/CreateOrder');
                const { orderId } = response.data;
                navigate(`/confirm-order/${orderId}`); // Przekierowanie do strony potwierdzenia z orderId
            } catch (error) {
                console.error('Error creating order:', error);
                alert('Error creating order. Please try again.');
            }
        }
    };

    const openClearCartModal = () => setShowClearCartModal(true);
    const closeClearCartModal = () => setShowClearCartModal(false);

    return (
        <div className="bg-background min-h-screen pt-32">
            <div className="max-w-6xl mx-auto px-4">
                <div className="flex justify-between items-center mb-2 w-2/3">
                    <h1 className="text-2xl font-bold flex-1">
                        Koszyk <span>({cartItems.reduce((sum, item) => sum + item.cartProductQuantity, 0)})</span>
                    </h1>
                    <button
                        onClick={openClearCartModal}
                        className="flex items-center text-black ml-auto mr-8 bg-background p-2 rounded-lg hover:bg-gray-300"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                        </svg>
                        <span>Wyczyść koszyk</span>
                    </button>
                </div>
                <div className="flex flex-col md:flex-row">
                    <div className="flex-1 space-y-4">
                        {cartItems.map(item => (
                            <div key={item.cartProductId} className="flex items-center bg-white p-4 rounded-lg shadow-sm space-x-4">
                                <img
                                    src={item.productImage}
                                    alt={item.productName}
                                    className="w-20 h-20 object-cover rounded-lg"
                                />
                                <div className="flex-1">
                                    <h2 className="text-lg font-semibold">{item.productName}</h2>
                                    <p className="text-gray-600">{item.productPrice.toFixed(2)} zł</p>
                                </div>
                                {item.isCustomQuantity ? (
                                    <input
                                        type="number"
                                        min="1"
                                        max="99"
                                        value={item.cartProductQuantity}
                                        onChange={(e) => handleQuantityChange(item.cartProductId, parseInt(e.target.value, 10), true)}
                                        onBlur={(e) => {
                                            const value = parseInt(e.target.value, 10);
                                            if (value >= 1 && value <= 4) {
                                                handleQuantityChange(item.cartProductId, value, false);
                                            } else if (value < 1 || value > 99) {
                                                alert('Quantity must be between 1 and 99');
                                                handleQuantityChange(item.cartProductId, 1, false);
                                            }
                                        }}
                                        className="w-16 p-2 border rounded"
                                        autoFocus
                                    />
                                ) : (
                                    <select
                                        value={item.cartProductQuantity <= 4 ? item.cartProductQuantity : "5+"}
                                        onChange={(e) => {
                                            const selectedValue = e.target.value;
                                            if (selectedValue === "5+") {
                                                setCartItems(prevItems =>
                                                    prevItems.map(i =>
                                                        i.cartProductId === item.cartProductId
                                                            ? { ...i, isCustomQuantity: true, cartProductQuantity: "" }
                                                            : i
                                                    )
                                                );
                                            } else {
                                                handleQuantityChange(item.cartProductId, parseInt(selectedValue, 10));
                                            }
                                        }}
                                        className="w-16 p-2 border rounded"
                                    >
                                        <option value={1}>1</option>
                                        <option value={2}>2</option>
                                        <option value={3}>3</option>
                                        <option value={4}>4</option>
                                        <option value="5+">5+</option>
                                    </select>
                                )}
                                <button onClick={() => handleRemove(item.cartProductId)} className="text-black hover:text-red-700">
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                                    </svg>
                                </button>
                            </div>
                        ))}
                    </div>

                    <div className="mt-6 md:mt-0 md:ml-6 md:w-1/3 bg-white p-4 rounded-lg shadow-sm h-40 overflow-auto">
                        <h2 className="text-lg font-semibold">Do zapłaty</h2>
                        <div className="flex justify-between mt-4">
                            <span className="text-gray-700">Łączna kwota:</span>
                            <span className="text-xl font-bold">{totalPrice.toFixed(2)} zł</span>
                        </div>
                        <button
                            onClick={handleCheckout}
                            className="w-full mt-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
                        >
                            Przejdź do podsumowania
                        </button>
                    </div>
                </div>

                {showClearCartModal && (
                    <div className="fixed inset-0 flex items-center justify-center bg-gray-900 bg-opacity-50 z-50">
                        <div className="bg-white p-6 rounded-lg shadow-lg max-w-sm w-full">
                            <div className="flex justify-between items-center mb-4">
                                <h2 className="text-lg font-semibold">Wyczyścić koszyk?</h2>
                                <button onClick={closeClearCartModal} className="text-gray-500 hover:text-gray-700">
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>
                            <p className="text-gray-600 mb-6">Usuniesz wszystkie produkty z koszyka. Pamiętaj, że tej akcji nie można cofnąć.</p>
                            <div className="flex justify-end space-x-4">
                                <button onClick={closeClearCartModal} className="text-gray-600 hover:text-gray-800">Anuluj</button>
                                <button
                                    onClick={() => {
                                        handleClearCart();
                                        closeClearCartModal();
                                    }}
                                    className="bg-red-600 text-white py-2 px-4 rounded-lg hover:bg-red-700"
                                >
                                    Wyczyść
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

CartPage.propTypes = {
    onUpdateCartCount: PropTypes.func.isRequired
};

export default CartPage;

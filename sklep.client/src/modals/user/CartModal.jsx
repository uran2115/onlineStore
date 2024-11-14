import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import AdminModal from '../../components/admin/AdminModal'; // Poprawiona ścieżka
import apiService from '../../services/apiService'; // Poprawiona ścieżka

const CartModal = ({ showModal, setShowModal, onUpdateCartCount }) => {
    const [cartItems, setCartItems] = useState([]);
    const [totalPrice, setTotalPrice] = useState(0.00);
    const [orderMessage, setOrderMessage] = useState('');
    const [orderId, setOrderId] = useState(null);

    useEffect(() => {
        if (showModal) {
            fetchCart();
        }
    }, [showModal]);

    const fetchCart = async () => {
        try {
            const response = await apiService.get('/cart/GetCart');
            setCartItems(response.data.cart);
            setTotalPrice(response.data.totalPrice);
            onUpdateCartCount(response.data.cart.reduce((sum, item) => sum + item.cartProductQuantity, 0));
        } catch (error) {
            console.error('Error fetching cart:', error);
        }
    };

    const handleQuantityChange = async (cartProductId, newQuantity) => {
        if (newQuantity < 1) {
            alert('Quantity must be at least 1');
            return;
        }

        try {
            await apiService.patch(`/cart/EditCartProduct/${cartProductId}`, { newQuantity }, {
                headers: {
                    'Content-Type': 'application/json',
                }
            });
            fetchCart();
        } catch (error) {
            console.error('Error updating cart product quantity:', error);
        }
    };

    const handleRemove = async (cartProductId) => {
        try {
            await apiService.delete(`/cart/RemoveFromCart/${cartProductId}`);
            fetchCart();
        } catch (error) {
            console.error('Error removing cart product:', error);
        }
    };

    const handlePlaceOrder = async () => {
        try {
            const response = await apiService.post('/order/CreateOrder');
            setOrderMessage(`Order created successfully! Order Number: ${response.data.orderNumber}`);
            setOrderId(response.data.orderId);
            fetchCart();
        } catch (error) {
            console.error('Error creating order:', error);
            setOrderMessage('Error creating order.');
        }
    };

    const handleConfirmOrder = async () => {
        if (!orderId) {
            setOrderMessage('No order to confirm.');
            return;
        }

        try {
            await apiService.post(`/order/ConfirmOrder/${orderId}`);
            setOrderMessage('Order confirmed successfully!');
            fetchCart();
        } catch (error) {
            console.error('Error confirming order:', error);
            setOrderMessage('Error confirming order.');
        }
    };

    return (
        <AdminModal title="Your Cart" onClose={() => setShowModal(false)}>
            <div>
                {orderMessage && <p>{orderMessage}</p>}
                {cartItems.length === 0 ? (
                    <p>Your cart is empty.</p>
                ) : (
                    <ul>
                        {cartItems.map(item => (
                            <li key={item.cartProductId}>
                                {item.productName} - {item.cartProductQuantity} x ${item.productPrice.toFixed(2)} = ${item.cartProductTotalPrice.toFixed(2)}
                                <input
                                    type="number"
                                    min="1"
                                    value={item.cartProductQuantity}
                                    onChange={(e) => handleQuantityChange(item.cartProductId, parseInt(e.target.value, 10))}
                                />
                                <button onClick={() => handleRemove(item.cartProductId)}>Remove</button>
                            </li>
                        ))}
                    </ul>
                )}
                <p>Total Price: ${totalPrice.toFixed(2)}</p>
                {cartItems.length > 0 && (
                    <>
                        <button onClick={handlePlaceOrder}>Place Order</button>
                        <button onClick={handleConfirmOrder}>Confirm Order</button>
                    </>
                )}
            </div>
        </AdminModal>
    );
};

CartModal.propTypes = {
    showModal: PropTypes.bool.isRequired,
    setShowModal: PropTypes.func.isRequired,
    onUpdateCartCount: PropTypes.func.isRequired
};

export default CartModal;

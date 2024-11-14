import apiService from './apiService';

export const addToCart = async (product, quantity = 1, onUpdateCartCount, setSelectedProduct, setShowModal, isLoggedIn, roles, navigate) => {
    if (!isLoggedIn) {
        navigate('/login');
        return;
    }

    if (!roles.includes('Client')) {
        navigate('/userData');
        return;
    }

    try {
        await apiService.post(`/cart/AddToCart/${product.productId}`, {
            cartProductQuantity: quantity
        });

        if (onUpdateCartCount) {
            const response = await apiService.get('/cart/GetCart');
            const cartCount = response.data.cart.reduce((sum, item) => sum + item.cartProductQuantity, 0);
            onUpdateCartCount(cartCount);
        }

        if (setSelectedProduct && setShowModal) {
            setSelectedProduct(product);
            setShowModal(true);
        }

        return { success: true };
    } catch (error) {
        console.error("Error adding product to cart:", error);
        throw error;
    }
};

// Funkcja do czyszczenia koszyka
export const clearCart = async (onUpdateCartCount) => {
    try {
        await apiService.delete('/cart/ClearCart');

        if (onUpdateCartCount) {
            onUpdateCartCount(0);
        }

        return { success: true };
    } catch (error) {
        console.error("Error clearing the cart:", error);
        throw error;
    }
};

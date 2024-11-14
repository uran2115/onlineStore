import PropTypes from 'prop-types';

const AddToCartModal = ({ product, show, onContinueShopping, onGoToCart }) => {
    if (!show) {
        return null;
    }

     return (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
            <div className="bg-white p-4 rounded-lg w-full max-w-lg shadow-lg">
                {/* Zielony ptaszek i komunikat */}
                <div className="flex items-center mb-4">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6 text-green-600">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                    <h2 className="text-xl font-semibold text-black ml-2">Produkt dodany do koszyka</h2>
                </div>

                {/* Szczegóły produktu */}
                <div className="flex items-center mb-6">
                    <img
                        src={product.productImages[0]?.productImagePath}
                        alt={product.productName}
                        className="w-24 h-24 object-contain mr-4"
                    />
                    <div>
                        <p className="font-semibold text-lg text-black">{product.productName}</p>
                        <p className="text-gray-600">{product.productPrice.toFixed(2)} zł</p>
                    </div>
                </div>

                {/* Przyciski */}
                <div className="flex justify-between items-center mt-4">
                    {/* Powrót do zakupów */}
                    <button onClick={onContinueShopping} className="flex items-center text-gray-600 hover:text-gray-800 bg-cardWhite">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 mr-1">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                        </svg>
                        Wróć do zakupów
                    </button>

                    {/* Przejdź do koszyka */}
                    <button
                        onClick={onGoToCart}
                        className="bg-green-600 text-white font-semibold py-2 px-4 rounded-lg flex items-center hover:bg-green-700"
                    >
                        Przejdź do koszyka
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 ml-1">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                        </svg>
                    </button>
                </div>
            </div>
        </div>
    );
};
AddToCartModal.propTypes = {
    product: PropTypes.object.isRequired,
    show: PropTypes.bool.isRequired,
    onContinueShopping: PropTypes.func.isRequired,
    onGoToCart: PropTypes.func.isRequired,
};

export default AddToCartModal;

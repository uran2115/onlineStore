import { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import PropTypes from 'prop-types';
import { useAuth } from '../../services/authContext';
import apiService from '../../services/apiService';

const Navbar = ({ cartCount, onUpdateCartCount }) => {
    const { isLoggedIn, userRole, logout } = useAuth();
    const [showCartPreview, setShowCartPreview] = useState(false);
    const [cartItems, setCartItems] = useState([]);
    const [showProfileDropdown, setShowProfileDropdown] = useState(false);
    const [categories, setCategories] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [showSearchModal, setShowSearchModal] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();
    const profileRef = useRef(null);
    const profileDropdownRef = useRef(null);
    const [isProfileDropdownVisible, setIsProfileDropdownVisible] = useState(false);
    const [isCartDropdownVisible, setIsCartDropdownVisible] = useState(false);

    useEffect(() => {
        if (isLoggedIn) {
            fetchCart();
        }
    }, [isLoggedIn]);

    useEffect(() => {
        setShowCartPreview(false);
        setShowProfileDropdown(false);
    }, [location]);

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const response = await apiService.get('/category/GetAllCategories');
                setCategories(response.data);
            } catch (error) {
                console.error('Error fetching categories:', error);
            }
        };

        fetchCategories();
    }, []);

    const fetchCart = async () => {
        try {
            const response = await apiService.get('/cart/GetCart');
            const cart = response.data.cart;

            // Łączenie produktów o tych samych ID
            const mergedCart = cart.reduce((acc, item) => {
                const existingItem = acc.find(cartItem => cartItem.productId === item.productId);
                if (existingItem) {
                    // Jeśli produkt już istnieje w koszyku, zwiększamy jego ilość
                    existingItem.cartProductQuantity += item.cartProductQuantity;
                } else {
                    // Jeśli produkt nie istnieje, dodajemy go do koszyka
                    acc.push(item);
                }
                return acc;
            }, []);

            // Pobierz szczegóły dla każdego produktu, aby uzyskać obrazki
            const updatedCartItems = await Promise.all(mergedCart.map(async (item) => {
                const productDetails = await fetchProductDetails(item.productId);
                return {
                    ...item,
                    productImage: productDetails?.productImages?.[0]?.productImagePath || null, // Pobierz pierwszy obrazek lub null
                };
            }));

            setCartItems(updatedCartItems);
            onUpdateCartCount(mergedCart.reduce((sum, item) => sum + item.cartProductQuantity, 0));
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

    const fetchSearchResults = async (query) => {
        try {
            const response = await apiService.get(`/product/search?query=${query}`);
            setSearchResults(response.data.slice(0, 5)); // Limitujemy wyniki do 5
        } catch (error) {
            console.error('Error fetching search results:', error);
        }
    };

    const handleSearch = (e) => {
        const query = e.target.value;
        setSearchQuery(query);
        if (query.length > 2) {
            fetchSearchResults(query);
            setShowSearchModal(true);
        } else {
            setShowSearchModal(false);
        }
    };

    const handleSearchKeyPress = (e) => {
        if (e.key === 'Enter') {
            navigate(`/search-results?query=${searchQuery}`);
            setShowSearchModal(false);
        }
    };

    const handleProductClick = (productId) => {
        navigate(`/product/${productId}`);
        setShowSearchModal(false);
    };

    const handleMouseEnterCart = () => {
        fetchCart();
        setShowCartPreview(true);
        setIsCartDropdownVisible(true);
    };

    const handleMouseLeaveCart = () => {
        setShowCartPreview(false);
        setIsCartDropdownVisible(false);
    };

    const handleMouseEnterProfile = () => {
        setShowProfileDropdown(true);
        setIsProfileDropdownVisible(true);
    };

    const handleMouseLeaveProfile = () => {
        setShowProfileDropdown(false);
        setIsProfileDropdownVisible(false);
    };

    useEffect(() => {
        // Ukryj dropdown po kliknięciu poza niego
        const handleClickOutside = (event) => {
            if (
                profileDropdownRef.current &&
                !profileDropdownRef.current.contains(event.target) &&
                profileRef.current &&
                !profileRef.current.contains(event.target)
            ) {
                setShowProfileDropdown(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const handleCartClick = () => {
        navigate('/cart');
    };

   

    const handleLogout = () => {
        logout();
    };

    return (
        <div className="fixed top-0 left-0 w-full z-50">
            <nav className="bg-navbar border-b shadow-sm">
                <div className="container mx-auto flex justify-between items-center py-1">
                    <div className="flex items-center space-x-20">
                        <Link to="/" className="text-2xl font-bold text-white">
                            <img src="/src/assets/logo.png" alt="Logo" className="w-21 h-14" />
                        </Link>
                        <div className="relative">
                            <input
                                type="text"
                                placeholder="Czego szukasz?"
                                value={searchQuery}
                                onChange={handleSearch}
                                onKeyPress={handleSearchKeyPress}
                                className="border border-gray-300 rounded-lg px-4 py-2 w-80 bg-white text-black"
                            />
                            <button
                                className="absolute right-0 top-0 p-2 bg-transparent"
                                onClick={() => handleSearchKeyPress({ key: 'Enter' })}
                            >
                                <svg className="w-6 h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-4.35-4.35M16 10a6 6 0 11-12 0 6 6 0 0112 0z"></path>
                                </svg>
                            </button>
                            {showSearchModal && (
                                <div className="absolute left-0 top-full bg-white shadow-lg rounded-lg mx-auto w-[600px] p-4 z-30">
                                    <h4 className="font-bold text-black mb-5">Wyniki wyszukiwania</h4>
                                    <ul className="divide-y divide-gray-200">
                                        {searchResults.length > 0 ? (
                                            searchResults.map((product) => (
                                                <li key={product.productId} onClick={() => handleProductClick(product.productId)} className="flex items-center space-x-4 py-2 hover:bg-gray-100 cursor-pointer">
                                                    {product.productImages && product.productImages[0] ? (
                                                        <img
                                                            src={product.productImages[0].productImagePath}
                                                            alt={product.productName}
                                                            className="w-12 h-12"
                                                        />
                                                    ) : (
                                                        <p>Brak obrazka</p>
                                                    )}
                                                    <div className="flex-1">
                                                        <p className="text-sm font-semibold text-gray-700">{product.productName}</p>
                                                        <p className="text-sm text-gray-600">{product.productPrice.toFixed(2)} zł</p>
                                                    </div>
                                                </li>
                                            ))
                                        ) : (
                                            <p>Brak wyników</p>
                                        )}
                                    </ul>
                                </div>
                            )}
                        </div>
                    </div>

                    <ul className="flex items-center space-x-6">
                        {isLoggedIn ? (
                            <>
                                {userRole === 'Admin' && (
                                    <li>
                                        <Link to="/admin" className="text-white rounded-lg px-6 py-3 block hover:bg-navbarhover hover:text-white bg-navbar">Admin Panel</Link>
                                    </li>
                                )}
                                <li
                                    onMouseEnter={handleMouseEnterCart}
                                    onMouseLeave={handleMouseLeaveCart}
                                    className="relative"
                                >
                                    <button onClick={handleCartClick} className={`relative bg-navbar text-white px-2 py-2 rounded-lg ${isCartDropdownVisible ? 'bg-navbarhover' : 'hover:bg-navbarhover'
                                        }`}>
                                        <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h18l-1.68 9.71a2 2 0 01-1.99 1.65H7.67a2 2 0 01-1.99-1.65L4 3zm0 0L5 17m1-3h12l1-4"></path>
                                        </svg>
                                        <span className="absolute -top-2 -right-2 bg-accentNew text-white rounded-full px-2 py-1 text-xs">
                                            {cartCount}
                                        </span>
                                    </button>
                                    {showCartPreview && (
                                        <div className="absolute right-0 mt-0 w-96 bg-navbarhover shadow-lg rounded-lg p-4 z-20">
                                            {cartItems.length === 0 ? (
                                                <p className="text-white">Twój koszyk jest pusty.</p>
                                            ) : (
                                                <>
                                                    <ul className="space-y-4 max-h-80 overflow-y-auto"> {/* Ograniczenie wysokości i przewijanie */}
                                                        {cartItems.map((item) => (
                                                            <li key={item.cartProductId} className="flex items-center space-x-4 border border-black bg-white rounded-lg p-2">
                                                                {/* Obrazek produktu */}
                                                                {item.productImage ? (
                                                                    <img
                                                                        src={item.productImage}
                                                                        alt={item.productName}
                                                                        className="w-16 h-16 object-cover"
                                                                    />
                                                                ) : (
                                                                    <p>Ładowanie...</p>
                                                                )}
                                                                <div>
                                                                    {/* Nazwa produktu */}
                                                                    <p className="text-navbar font-semibold">{item.productName}</p>
                                                                    {/* Ilość i cena */}
                                                                    <p className="text-navbarhover">{item.cartProductQuantity} x {item.productPrice.toFixed(2)} zł</p>
                                                                </div>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                    <button
                                                        onClick={handleCartClick}
                                                        className="mt-4 w-full bg-white text-navbar py-2 rounded-lg text-center hover:bg-navbar hover:text-white"
                                                    >
                                                        Przejdź do koszyka
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    )}
                                </li >
                                <div
                                    ref={profileRef}
                                    className="relative"
                                    onMouseEnter={handleMouseEnterProfile}
                                    onMouseLeave={handleMouseLeaveProfile}
                                >
                                    <button className={`relative bg-navbar text-white px-2 py-2 rounded-lg ${isProfileDropdownVisible ? 'bg-navbarhover ' : 'hover:bg-navbarhover'}`}>
                                        <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zM6 18c0-2.21 1.79-4 4-4h0c2.21 0 4 1.79 4 4H6z"></path>
                                        </svg>
                                    </button>
                                    {showProfileDropdown && (
                                        <div
                                            ref={profileDropdownRef}
                                            className="absolute right-0 top-full mt-0 w-48 bg-navbarhover shadow-lg rounded-lg p-4 z-20"
                                        >
                                            <ul className="space-y-2">
                                                <li>
                                                    <Link to="/profile" className="block text-white rounded-lg px-2 hover:bg-navbar hover:text-white">Profil</Link>
                                                </li>
                                                <li>
                                                    <Link to="/userdata" className="block text-white rounded-lg px-2 hover:bg-navbar hover:text-white">Dane użytkownika</Link>
                                                </li>
                                                <li>
                                                    <Link to="/orders" className="block text-white rounded-lg px-2 hover:bg-navbar hover:text-white">Zamówienia</Link>
                                                </li>
                                                <li>
                                                    <button onClick={handleLogout} className="block mt-4 w-full bg-white py-2 rounded-lg text-navbar text-center hover:text-white hover:bg-navbar">Wyloguj</button>
                                                </li>
                                            </ul>
                                        </div>
                                    )}
                                </div>
                            </>
                        ) : (
                            <>
                                <li>
                                        <Link to="/login" className="text-white rounded-lg px-6 py-3 block hover:bg-navbarhover hover:text-white bg-navbar">Zaloguj się</Link>
                                </li>
                            </>
                        )}
                    </ul>
                </div>
            </nav>

            <nav className="bg-accentNew">
                <div className="container mx-auto py-3">
                    <ul className="flex space-x-2">
                        {categories.map(category => (
                            <li key={category.categoryId}>
                                <Link to={`/products?category=${category.categoryName}`} className="text-white hover:bg-navbar px-2 py-2 rounded-lg hover:text-white">
                                    {category.categoryName}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>
            </nav>

            
        </div>
    );
};

Navbar.propTypes = {
    cartCount: PropTypes.number.isRequired,
    onUpdateCartCount: PropTypes.func.isRequired,
};

export default Navbar;

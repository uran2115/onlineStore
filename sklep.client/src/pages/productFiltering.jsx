import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import apiService from '../services/apiService';
import FilterModal from '../modals/user/FilterModal';
import AddToCartModal from '../modals/user/AddToCartModal';
import { addToCart } from '../services/cartService';
import PropTypes from 'prop-types';
import { useAuth } from '../services/authContext';

const ProductFiltering = ({ onUpdateCartCount = () => { } }) => {
    const [products, setProducts] = useState([]);
    const [filteredProducts, setFilteredProducts] = useState([]);
    const [error, setError] = useState(null);
    const [manufacturers, setManufacturers] = useState([]);
    const [filteredManufacturers, setFilteredManufacturers] = useState([]);
    const [selectedManufacturers, setSelectedManufacturers] = useState([]);
    const [specifications, setSpecifications] = useState({});
    const [selectedSpecifications, setSelectedSpecifications] = useState({});
    const [activeSpecifications, setActiveSpecifications] = useState({});
    const [priceRange, setPriceRange] = useState({ min: '', max: '' });
    const [filtersToApply, setFiltersToApply] = useState({
        selectedManufacturers: [],
        selectedSpecifications: {},
        priceRange: { min: '', max: '' }
    });
    const [showModal, setShowModal] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();
    const query = new URLSearchParams(location.search);
    const category = query.get('category');
    const [selectedProduct, setSelectedProduct] = useState(null); // For modal
    const [showModalCart, setShowModalCart] = useState(false); // For modal visibility
    const { isLoggedIn, roles } = useAuth();
    const [currentPage, setCurrentPage] = useState(1);
    const productsPerPage = 6;
    const indexOfLastProduct = currentPage * productsPerPage;
    const indexOfFirstProduct = indexOfLastProduct - productsPerPage;
    const currentProducts = filteredProducts.slice(indexOfFirstProduct, indexOfLastProduct);
    const totalPages = Math.ceil(filteredProducts.length / productsPerPage);
    const [expandedSpecs, setExpandedSpecs] = useState({});
    const [showAllManufacturers, setShowAllManufacturers] = useState(false);

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const response = await apiService.get('/product/GetProducts');
                const data = response.data;
                const filtered = data.filter(product => product.categories.categoryName === category);

                if (filtered.length > 0) {
                    const manufacturerCounts = filtered.reduce((acc, product) => {
                        const manufacturer = product.manufacturers.manufacturerName;
                        if (acc[manufacturer]) {
                            acc[manufacturer] += 1;
                        } else {
                            acc[manufacturer] = 1;
                        }
                        return acc;
                    }, {});
                    setManufacturers(Object.entries(manufacturerCounts).map(([name]) => ({ name })));
                    setFilteredManufacturers(Object.entries(manufacturerCounts).map(([name]) => ({ name, disabled: false })));

                    const specOrderMap = filtered[0].specOrderMap || {};

                    const specificationsObj = {};
                    filtered.forEach(product => {
                        product.productSpecs.forEach(spec => {
                            if (!specificationsObj[spec.specs.specName]) {
                                specificationsObj[spec.specs.specName] = [];
                            }
                            specificationsObj[spec.specs.specName] = [
                                ...new Set([
                                    ...specificationsObj[spec.specs.specName],
                                    ...spec.specs.specValue
                                ])
                            ];
                        });
                    });

                    const sortedSpecifications = Object.keys(specificationsObj).sort((a, b) => {
                        const orderA = specOrderMap[a] !== undefined ? specOrderMap[a] : Infinity;
                        const orderB = specOrderMap[b] !== undefined ? specOrderMap[b] : Infinity;
                        return orderA - orderB;
                    }).reduce((obj, key) => {
                        obj[key] = specificationsObj[key];
                        return obj;
                    }, {});

                    setSpecifications(sortedSpecifications);

                    const limitedSpecifications = Object.keys(sortedSpecifications)
                        .slice(0, 4)
                        .reduce((obj, key) => {
                            obj[key] = sortedSpecifications[key];
                            return obj;
                        }, {});

                    setActiveSpecifications(limitedSpecifications);
                }

                setProducts(filtered);
                setFilteredProducts(filtered);
            } catch (error) {
                console.error('Error fetching products:', error);
                setError('Error fetching products.');
            }
        };

        fetchProducts();
    }, [category]);

    const toggleSpecExpansion = (specName) => {
        setExpandedSpecs((prev) => ({
            ...prev,
            [specName]: !prev[specName],
        }));
    };

    const toggleShowAllManufacturers = () => {
        setShowAllManufacturers((prev) => !prev);
    };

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

    const sortSpecifications = (specs, specOrderMap) => {
        if (!specOrderMap || !specs) return specs; // Jeśli nie ma mapy specOrder, nie sortuj
        return specs
            .slice() // Kopiowanie, aby nie mutować oryginalnych danych
            .sort((a, b) => {
                const orderA = specOrderMap[a.specs.specName] ?? Number.MAX_SAFE_INTEGER;
                const orderB = specOrderMap[b.specs.specName] ?? Number.MAX_SAFE_INTEGER;
                return orderA - orderB;
            });
    };

    const applyPreliminaryFiltering = () => {
        let filtered = products;

        if (selectedManufacturers.length > 0) {
            filtered = filtered.filter(product =>
                selectedManufacturers.includes(product.manufacturers.manufacturerName)
            );
        }

        Object.keys(selectedSpecifications).forEach(specName => {
            const selectedValues = selectedSpecifications[specName];
            if (selectedValues && selectedValues.length > 0) {
                filtered = filtered.filter(product =>
                    product.productSpecs.some(spec =>
                        spec.specs.specName === specName && selectedValues.includes(spec.specs.specValue[0])
                    )
                );
            }
        });

        if (priceRange?.min || priceRange?.max) {
            filtered = filtered.filter(product => {
                const price = product.productPrice;
                return (!priceRange.min || price >= priceRange.min) && (!priceRange.max || price <= priceRange.max);
            });
        }

        const sections = ['Producer', ...Object.keys(specifications)];

        const newActiveSpecifications = { ...activeSpecifications };
        const newFilteredManufacturers = manufacturers.map(m => ({ ...m, disabled: false }));

        sections.forEach(section => {
            let tempFiltered = products;

            if (selectedManufacturers.length > 0 && section !== 'Producer') {
                tempFiltered = tempFiltered.filter(product =>
                    selectedManufacturers.includes(product.manufacturers.manufacturerName)
                );
            }

            Object.keys(selectedSpecifications).forEach(specName => {
                if (specName !== section) {
                    const selectedValues = selectedSpecifications[specName];
                    if (selectedValues && selectedValues.length > 0) {
                        tempFiltered = tempFiltered.filter(product =>
                            product.productSpecs.some(spec =>
                                spec.specs.specName === specName && selectedValues.includes(spec.specs.specValue[0])
                            )
                        );
                    }
                }
            });

            if (priceRange?.min || priceRange?.max) {
                tempFiltered = tempFiltered.filter(product => {
                    const price = product.productPrice;
                    return (!priceRange.min || price >= priceRange.min) && (!priceRange.max || price <= priceRange.max);
                });
            }

            if (section === 'Producer') {
                const availableManufacturers = new Set(tempFiltered.map(product => product.manufacturers.manufacturerName));
                newFilteredManufacturers.forEach(m => {
                    m.disabled = !availableManufacturers.has(m.name);
                });
            } else {
                if (specifications[section]) {
                    const availableSpecs = new Set();
                    tempFiltered.forEach(product => {
                        const spec = product.productSpecs.find(ps => ps.specs.specName === section);
                        if (spec && spec.specs.specValue) {
                            spec.specs.specValue.forEach(value => availableSpecs.add(value));
                        }
                    });
                    newActiveSpecifications[section] = specifications[section]
                        .map(value => ({ value, disabled: !availableSpecs.has(value) }))
                        .sort((a, b) => a.disabled - b.disabled);
                }
            }
        });

        setFilteredManufacturers(newFilteredManufacturers);
        setActiveSpecifications(newActiveSpecifications);
    };

    const preliminaryFilter = () => {
        applyPreliminaryFiltering();
    };

    const applyFilters = () => {
        let filtered = products;

        if (filtersToApply.selectedManufacturers.length > 0) {
            filtered = filtered.filter(product =>
                filtersToApply.selectedManufacturers.includes(product.manufacturers.manufacturerName)
            );
        }

        Object.keys(filtersToApply.selectedSpecifications).forEach(specName => {
            const selectedValues = filtersToApply.selectedSpecifications[specName];
            if (selectedValues && selectedValues.length > 0) {
                filtered = filtered.filter(product =>
                    product.productSpecs.some(spec =>
                        spec.specs.specName === specName && selectedValues.includes(spec.specs.specValue[0])
                    )
                );
            }
        });

        if (filtersToApply.priceRange?.min || filtersToApply.priceRange?.max) {
            filtered = filtered.filter(product => {
                const price = product.productPrice;
                return (!filtersToApply.priceRange.min || price >= filtersToApply.priceRange.min) &&
                    (!filtersToApply.priceRange.max || price <= filtersToApply.priceRange.max);
            });
        }

        setFilteredProducts(filtered);
        applyPreliminaryFiltering();
    };

    const handleOpenModal = () => {
        setFiltersToApply({
            selectedManufacturers: selectedManufacturers,
            selectedSpecifications: selectedSpecifications,
            priceRange: priceRange
        });
        applyPreliminaryFiltering();
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModalCart(false); // Zamknij modal
    };

    const handleApplyFiltersFromModal = () => {
        setSelectedManufacturers(filtersToApply.selectedManufacturers);
        setSelectedSpecifications(filtersToApply.selectedSpecifications);
        setPriceRange(filtersToApply.priceRange);
        applyFilters();
        setShowModal(false);
    };

    const applyFiltersWithoutClosingModal = () => {
        setSelectedManufacturers(filtersToApply.selectedManufacturers);
        setSelectedSpecifications(filtersToApply.selectedSpecifications);
        setPriceRange(filtersToApply.priceRange);
        applyFilters();
    };

    const handleModalFilterChange = (updatedFilters) => {
        // Sync the updated filters (including the price range) with the parent component's state
        setFiltersToApply(updatedFilters);

        // If price range is part of the updated filters, trigger re-render immediately
        if (updatedFilters.priceRange) {
            setPriceRange(updatedFilters.priceRange);  // Sync price range with sidebar
        }

        // Apply filtering logic immediately if needed
        preliminaryFilter();
    };

    const handleProductClick = (productId) => {
        navigate(`/product/${productId}`);
    };

    const handleResetFilters = () => {
        setSelectedManufacturers([]);
        setSelectedSpecifications({});
        setPriceRange({ min: '', max: '' });
        setFilteredProducts(products);
        setFilteredManufacturers(manufacturers.map(m => ({ ...m, disabled: false })));
        setActiveSpecifications(specifications);
    };

    const handlePriceRangeChange = (type, value) => {
        // Usuwamy niepożądane znaki, pozostawiając tylko cyfry i jedną kropkę
        const sanitizedValue = value.replace(/[^0-9.]/g, '').replace(/(\..*)\./g, '$1');

        // Aktualizujemy wartość w stanie
        const updatedPriceRange = { ...priceRange, [type]: sanitizedValue };
        setPriceRange(updatedPriceRange);

        // Aktualizujemy filtry
        const updatedFilters = {
            ...filtersToApply,
            priceRange: updatedPriceRange
        };
        filterProductsImmediately(updatedFilters);
    };

    const handleAddToCart = async (product) => {
        try {
            await addToCart(product, 1, onUpdateCartCount, setSelectedProduct, setShowModalCart, isLoggedIn, roles, navigate);
        } catch (error) {
            console.error('Error adding to cart:', error);
            alert('Nie udało się dodać produktu do koszyka');
        }
    };
    const handleSidebarChange = (type, value) => {
        let updatedSelectedManufacturers = [...selectedManufacturers];
        let updatedSelectedSpecifications = { ...selectedSpecifications };

        if (type === 'manufacturer') {
            if (updatedSelectedManufacturers.includes(value)) {
                updatedSelectedManufacturers = updatedSelectedManufacturers.filter(item => item !== value);
            } else {
                updatedSelectedManufacturers.push(value);
            }
            setSelectedManufacturers(updatedSelectedManufacturers);
        } else {
            const selectedValues = updatedSelectedSpecifications[type] || [];
            if (selectedValues.includes(value)) {
                updatedSelectedSpecifications[type] = selectedValues.filter(item => item !== value);
            } else {
                updatedSelectedSpecifications[type] = [...selectedValues, value];
            }
            setSelectedSpecifications(updatedSelectedSpecifications);
        }

        const updatedFilters = {
            selectedManufacturers: updatedSelectedManufacturers,
            selectedSpecifications: updatedSelectedSpecifications,
            priceRange
        };
        setFiltersToApply(updatedFilters);

        filterProductsImmediately(updatedFilters);
    };

    const filterProductsImmediately = (updatedFilters) => {
        let filtered = products;

        if (updatedFilters.selectedManufacturers.length > 0) {
            filtered = filtered.filter(product =>
                updatedFilters.selectedManufacturers.includes(product.manufacturers.manufacturerName)
            );
        }

        Object.keys(updatedFilters.selectedSpecifications).forEach(specName => {
            const selectedValues = updatedFilters.selectedSpecifications[specName];
            if (selectedValues && selectedValues.length > 0) {
                filtered = filtered.filter(product =>
                    product.productSpecs.some(spec =>
                        spec.specs.specName === specName && selectedValues.includes(spec.specs.specValue[0])
                    )
                );
            }
        });

        if (updatedFilters.priceRange?.min || updatedFilters.priceRange?.max) {
            filtered = filtered.filter(product => {
                const price = product.productPrice;
                return (!updatedFilters.priceRange.min || price >= updatedFilters.priceRange.min) &&
                    (!updatedFilters.priceRange.max || price <= updatedFilters.priceRange.max);
            });
        }

        setFilteredProducts(filtered);

        const newActiveSpecifications = { ...activeSpecifications };

        Object.keys(specifications).forEach(specName => {
            const availableSpecs = new Set();

            filtered.forEach(product => {
                const spec = product.productSpecs.find(ps => ps.specs.specName === specName);
                if (spec && spec.specs.specValue) {
                    spec.specs.specValue.forEach(value => availableSpecs.add(value));
                }
            });

            newActiveSpecifications[specName] = specifications[specName]
                .map(value => ({ value, disabled: !availableSpecs.has(value) }))
                .sort((a, b) => a.disabled - b.disabled);
        });

        setActiveSpecifications(newActiveSpecifications);

        setFilteredManufacturers(manufacturers
            .map(m => ({
                ...m,
                disabled: !filtered.some(product => product.manufacturers.manufacturerName === m.name)
            }))
            .sort((a, b) => a.disabled - b.disabled)
        );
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

    useEffect(() => {
        if (selectedManufacturers.length > 0 || Object.keys(selectedSpecifications).length > 0 || priceRange.min || priceRange.max) {
            preliminaryFilter();
        }
    }, [selectedManufacturers, selectedSpecifications, priceRange]);

    useEffect(() => {
        applyPreliminaryFiltering();
    }, [selectedManufacturers, selectedSpecifications, priceRange, products]);

    if (error) {
        return <div style={{ color: 'red' }}>{error}</div>;
    }

    return (
        <div className="min-h-screen bg-background flex pt-20 mt-8">
            <div className="w-1/5 p-6 border-r border-gray-300 bg-white min-h-screen flex flex-col shadow-lg">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold">Filtry</h3>
                    <button
                        onClick={handleResetFilters}
                        className="text-gray-500 hover:text-gray-700 text-sm"
                    >
                        Wyczyść wszystkie
                    </button>
                </div>
                <button onClick={handleOpenModal} className="w-full bg-accentNew hover:bg-navbarhover text-white py-2 rounded my-1">Pokaż wszystkie filtry</button>
                <h3 className="text-lg font-bold my-1">Producent</h3>
                {(showAllManufacturers ? filteredManufacturers : filteredManufacturers.slice(0, 4))
                    .sort((a, b) => a.disabled - b.disabled)
                    .map((manufacturerObj, index) => (
                        <div key={index} className="flex items-center mb-1">
                            <input
                                type="checkbox"
                                id={manufacturerObj.name}
                                name={manufacturerObj.name}
                                value={manufacturerObj.name}
                                checked={selectedManufacturers.includes(manufacturerObj.name)}
                                onChange={() => handleSidebarChange('manufacturer', manufacturerObj.name)}
                                disabled={manufacturerObj.disabled}
                                className={`mr-2 h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-0 ${manufacturerObj.disabled ? 'cursor-not-allowed' : 'cursor-pointer'
                                    }`}
                            />
                            <label
                                htmlFor={manufacturerObj.name}
                                className={`${manufacturerObj.disabled ? 'text-gray-400' : 'text-black'}`}
                            >
                                {manufacturerObj.name}
                            </label>
                        </div>
                    ))}
                {filteredManufacturers.length > 4 && (
                    <button
                        onClick={toggleShowAllManufacturers}
                        className="text-sm text-black hover:text-navbar text-left w-full mt-1"
                    >
                        {showAllManufacturers ? '− Mniej' : `+ Więcej (${filteredManufacturers.length - 4})`}
                    </button>
                )}
                <div className="space-y-2">
                    <h3 className="text-lg font-bold my-2">Cena</h3>
                    <div className="flex items-center space-x-2">
                        {/* Cena od */}
                        <div className="relative flex items-center">
                            <input
                                type="text"
                                value={priceRange.min}
                                onChange={(e) => {
                                    const value = e.target.value;

                                    // Sprawdzanie, czy są maksymalnie dwie liczby po kropce
                                    if (/^\d*\.?\d{0,2}$/.test(value)) {
                                        handlePriceRangeChange('min', value);
                                    }
                                }}
                                onKeyDown={(e) => {
                                    if (!/[\d.]/.test(e.key) && e.key !== 'Backspace' && e.key !== 'Delete' && e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') {
                                        e.preventDefault();
                                    }
                                }}
                                placeholder="od"
                                className="border border-gray-300 rounded-lg p-2 text-center w-28"
                            />
                            <span className="absolute right-2 text-gray-500">zł</span>
                        </div>

                        <span className="text-black">–</span>

                        {/* Cena do */}
                        <div className="relative flex items-center">
                            <input
                                type="text"
                                value={priceRange.max}
                                onChange={(e) => {
                                    const value = e.target.value;

                                    // Sprawdzanie, czy są maksymalnie dwie liczby po kropce
                                    if (/^\d*\.?\d{0,2}$/.test(value)) {
                                        handlePriceRangeChange('max', value);
                                    }
                                }}
                                onKeyDown={(e) => {
                                    if (!/[\d.]/.test(e.key) && e.key !== 'Backspace' && e.key !== 'Delete' && e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') {
                                        e.preventDefault();
                                    }
                                }}
                                placeholder="do"
                                className="border border-gray-300 rounded-lg p-2 text-center w-28"
                            />
                            <span className="absolute right-2 text-gray-500">zł</span>
                        </div>
                    </div>
                </div>

                {Object.keys(activeSpecifications).slice(0, 4).map((specName, index) => (
                    <div key={index} className="mb-1">
                        <h4 className="text-lg font-bold my-2">{specName}</h4>
                        {(expandedSpecs[specName] ? activeSpecifications[specName] : activeSpecifications[specName].slice(0, 4)).map((specValueObj, i) => (
                            <div key={i} className="flex items-center mb-1">
                                <input
                                    type="checkbox"
                                    id={`${specName}-${specValueObj.value}`}
                                    name={specValueObj.value}
                                    value={specValueObj.value}
                                    checked={selectedSpecifications[specName]?.includes(specValueObj.value) || false}
                                    onChange={() => handleSidebarChange(specName, specValueObj.value)}
                                    disabled={specValueObj.disabled}
                                    className={`mr-2 h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-0 ${specValueObj.disabled ? 'cursor-not-allowed' : 'cursor-pointer'}`}
                                />
                                <label
                                    htmlFor={`${specName}-${specValueObj.value}`}
                                    className={`${specValueObj.disabled ? 'text-gray-400' : 'text-black'}`}
                                >
                                    {specValueObj.value}
                                </label>
                            </div>
                        ))}
                        {activeSpecifications[specName].length > 4 && (
                            <button
                                onClick={() => toggleSpecExpansion(specName)}
                                className="text-sm text-black hover:text-navbar mt-1"
                            >
                                {expandedSpecs[specName] ? '− Mniej' : `+ Więcej (${activeSpecifications[specName].length - 4})`}
                            </button>
                        )}
                    </div>
                ))}

                <button onClick={handleOpenModal} className="w-full bg-accentNew hover:bg-navbarhover text-white py-2 rounded my-1">Pokaż wszystkie filtry</button>
            </div>

            <div className="w-4/5 p-4">
                <h1 className="text-4xl font-bold ml-5 mb-2">{category}</h1>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-4 p-4">
                    {currentProducts.map((product) => {
                        const sortedSpecs = sortSpecifications(product.productSpecs, product.specOrderMap);

                        return (
                            <div
                                key={product.productId}
                                className="relative border border-gray-300 rounded-lg p-4 text-center flex flex-col h-full hover:shadow-lg transition-shadow duration-300 ease-in-out group bg-cardWhite"
                                onClick={() => handleProductClick(product.productId)}
                            >
                                {/* Product Image */}
                                <div className="relative w-full h-64 bg-cardWhite flex items-center justify-center">
                                    {product.productImages && product.productImages[0] ? (
                                        <img
                                            src={product.productImages[0].productImagePath}
                                            alt={product.productName}
                                            className="object-contain max-h-full"
                                        />
                                    ) : (
                                        <p>Loading...</p>
                                    )}
                                </div>

                                {/* Rating Section */}
                                <div className="rating-section flex items-center mt-2">
                                    {renderStars(product.averageRating)}
                                    <p className="ml-2 text-sm text-gray-600">{product.averageRating.toFixed(1)} ({product.reviewCount})</p>
                                </div>

                                {/* Product Name */}
                                <div className="mt-4 h-12 text-left">
                                    <h2 className="text-base font-semibold text-black">{product.productName}</h2>
                                </div>

                                {/* Specifications */}
                                <div className="text-left mt-3 h-28 overflow-hidden">
                                    <ul>
                                        {sortedSpecs?.slice(0, 3).map((spec, index) => (
                                            <li key={index} className="flex">
                                                <span className="font-semibold mr-1 whitespace-nowrap text-black text-sm">{spec.specs.specName}:</span>
                                                <span className="truncate max-w-xs overflow-hidden text-ellipsis whitespace-nowrap text-black text-sm">{spec.specs.specValue[0]}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                {/* Price and Add to Cart Button */}
                                <div className="flex items-center justify-between mt-auto px-2 pb-2">
                                    <p className="font-bold text-lg text-navbar">{product.productPrice.toFixed(2)} zł</p>
                                    <button
                                        onClick={(e) => { e.stopPropagation(); handleAddToCart(product); }}
                                        className="border-2 border-green-500 text-green-500 bg-cardWhite p-1 rounded-lg absolute bottom-4 right-5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 ease-in-out hover:bg-green-500 hover:text-cardWhite"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-7 h-7">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007ZM8.625 10.5a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm7.5 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
                                        </svg>
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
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
            {selectedProduct && (
                <AddToCartModal
                    product={selectedProduct}
                    show={showModalCart}
                    onClose={closeModal}
                    onContinueShopping={() => setShowModalCart(false)}
                    onGoToCart={() => navigate('/cart')}
                />
            )}

            {
                showModal && (
                    <FilterModal
                        specifications={specifications}
                        filteredManufacturers={filteredManufacturers}
                        filtersToApply={filtersToApply}
                        onApply={handleApplyFiltersFromModal}
                        onChange={handleModalFilterChange}
                        closeModal={() => setShowModal(false)}
                        activeSpecifications={activeSpecifications}
                        preliminaryFilter={preliminaryFilter}
                        handleResetFilters={handleResetFilters}
                        applyFiltersWithoutClosingModal={applyFiltersWithoutClosingModal}
                    />
                )
            }
        </div>
    );
};

ProductFiltering.propTypes = {
    onUpdateCartCount: PropTypes.func,
};
export default ProductFiltering;

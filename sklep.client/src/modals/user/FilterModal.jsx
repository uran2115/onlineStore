import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';

const FilterModal = ({
    specifications,
    filteredManufacturers,
    filtersToApply,
    handleResetFilters: parentHandleResetFilters, // Rename to avoid conflict
    onApply,
    onChange,
    closeModal,
    preliminaryFilter,
    applyFiltersWithoutClosingModal,
    activeSpecifications
}) => {
    const [activeTab, setActiveTab] = useState('Producer');
    const [localPriceRange, setLocalPriceRange] = useState({
        min: filtersToApply.priceRange.min || '',
        max: filtersToApply.priceRange.max || '',
    });

    // Ensure localPriceRange reflects any changes from the parent when modal opens
    useEffect(() => {
        setLocalPriceRange({
            min: filtersToApply.priceRange.min || '',
            max: filtersToApply.priceRange.max || '',
        });
    }, [filtersToApply.priceRange]);

    // Check if any filters are selected
    const hasSelectedOptions = () => {
        return filtersToApply.selectedManufacturers.length > 0 ||
            Object.values(filtersToApply.selectedSpecifications).some(values => values.length > 0) ||
            (localPriceRange.min || localPriceRange.max);
    };

    // Handle price change locally
    const handlePriceChange = (type, value) => {
        const updatedLocalPriceRange = { ...localPriceRange, [type]: value };
        setLocalPriceRange(updatedLocalPriceRange);  // Update local price state immediately

        // Only update the parent after finishing typing, for example when clicking outside the input or submitting filters
        const updatedFilters = { ...filtersToApply, priceRange: updatedLocalPriceRange };
        onChange(updatedFilters);  // Sync with parent state

        // Immediately apply the filtering logic
        if (hasSelectedOptions()) {
            preliminaryFilter();  // Apply preliminary filtering after updating the price
        }
    };

    // Handle local change for manufacturers and specifications
    const handleLocalChange = (type, value) => {
        let updatedFilters = { ...filtersToApply };

        if (type === 'manufacturer') {
            if (updatedFilters.selectedManufacturers.includes(value)) {
                updatedFilters.selectedManufacturers = updatedFilters.selectedManufacturers.filter(item => item !== value);
            } else {
                updatedFilters.selectedManufacturers.push(value);
            }
        } else {
            const selectedValues = updatedFilters.selectedSpecifications[type] || [];
            if (selectedValues.includes(value)) {
                updatedFilters.selectedSpecifications[type] = selectedValues.filter(item => item !== value);
            } else {
                updatedFilters.selectedSpecifications[type] = [...selectedValues, value];
            }
        }

        onChange(updatedFilters);

        if (hasSelectedOptions()) {
            preliminaryFilter();  // Ensure preliminary filtering happens when local changes are made
        } else {
            handleResetFilters();
            applyFiltersWithoutClosingModal();
        }
    };

    // Handle tab change and trigger filtering
    const handleTabChange = (newTab) => {
        setActiveTab(newTab);

        if (hasSelectedOptions()) {
            preliminaryFilter();  // Trigger filtering dynamically when switching tabs
        } else {
            applyFiltersWithoutClosingModal();
        }
    };

    // Handle the "Reset" button to clear all filters including the price range
    const handleResetFilters = () => {
        setLocalPriceRange({ min: '', max: '' });  // Reset the price range in the modal

        // Update filters in the parent as well
        onChange({
            ...filtersToApply,
            priceRange: { min: '', max: '' },  // Reset the price range in the parent
            selectedManufacturers: [],
            selectedSpecifications: {}
        });

        // Call the parent's reset function to ensure all other filters are reset
        parentHandleResetFilters();
    };

    const renderOptions = () => {
        switch (activeTab) {
            case 'Producer':
                return filteredManufacturers
                    .sort((a, b) => a.disabled - b.disabled)
                    .map((manufacturerObj, index) => (
                        <div key={index} className="flex items-center mb-1">
                            <input
                                type="checkbox"
                                id={manufacturerObj.name}
                                name={manufacturerObj.name}
                                value={manufacturerObj.name}
                                checked={filtersToApply.selectedManufacturers.includes(manufacturerObj.name)}
                                onChange={() => handleLocalChange('manufacturer', manufacturerObj.name)}
                                disabled={manufacturerObj.disabled}
                                className={`mr-2 h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-0 ${manufacturerObj.disabled ? 'cursor-not-allowed' : 'cursor-pointer'}`}
                            />
                            <label
                                htmlFor={manufacturerObj.name}
                                className={`${manufacturerObj.disabled ? 'text-gray-400' : 'text-black'}`}
                            >
                                {manufacturerObj.name}
                            </label>
                        </div>
                    ));
            case 'Price':
                return (
                    <div className="space-y-2">
                        <h3 className="text-lg font-bold my-2">Cena</h3>
                        <div className="flex items-center space-x-2">
                            <div className="relative flex items-center">
                                <input
                                    type="text"
                                    value={localPriceRange.min}
                                    onChange={(e) => {
                                        const value = e.target.value;
                                        if (/^\d*\.?\d{0,2}$/.test(value)) { // Tylko liczby i maks. dwie cyfry po kropce
                                            handlePriceChange('min', value);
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

                            <div className="relative flex items-center">
                                <input
                                    type="text"
                                    value={localPriceRange.max}
                                    onChange={(e) => {
                                        const value = e.target.value;
                                        if (/^\d*\.?\d{0,2}$/.test(value)) { // Tylko liczby i maks. dwie cyfry po kropce
                                            handlePriceChange('max', value);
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
                );
            default:
                if (specifications[activeTab]) {
                    return activeSpecifications[activeTab]
                        .sort((a, b) => a.disabled - b.disabled)
                        .map((specValueObj, index) => (
                            <div key={index} className="flex items-center mb-1">
                                <input
                                    type="checkbox"
                                    id={`${activeTab}-${specValueObj.value}`}
                                    name={specValueObj.value}
                                    value={specValueObj.value}
                                    checked={filtersToApply.selectedSpecifications[activeTab]?.includes(specValueObj.value) || false}
                                    onChange={() => handleLocalChange(activeTab, specValueObj.value)}
                                    disabled={specValueObj.disabled}
                                    className={`mr-2 h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-0 ${specValueObj.disabled ? 'cursor-not-allowed' : 'cursor-pointer'}`}
                                />
                                <label
                                    htmlFor={`${activeTab}-${specValueObj.value}`}
                                    className={`${specValueObj.disabled ? 'text-gray-400' : 'text-black'}`}
                                >
                                    {specValueObj.value}
                                </label>
                            </div>
                        ));
                } else {
                    return <p className="text-gray-500">Brak dostępnych specyfikacji dla tej kategorii.</p>;
                }
        }
    };


    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-4/5 max-w-5xl bg-white border border-gray-300 rounded-lg shadow-lg z-50 h-[80vh] overflow-hidden">
                {/* Header */}
                <div className="flex justify-between items-center px-6 py-4 bg-accentNew border-b border-navbarhover">
                    <h3 className="text-lg font-semibold text-white">Filtry</h3>
                    <button onClick={closeModal} className="text-navbar hover:text-navbarhover text-3xl">&times;</button>
                </div>

                {/* Body */}
                <div className="flex h-[calc(100%-120px)]">
                    {/* Tabs */}
                    <div className="w-1/4 bg-white border-r border-gray-200 p-4 overflow-y-auto">
                        <ul className="space-y-2">
                            <li
                                className={`cursor-pointer p-3 border-b border-accentNew rounded-lg text-center transition-colors duration-200 ${activeTab === 'Producer'
                                    ? 'bg-accentNew text-white font-bold'
                                    : 'bg-background text-gray-700 hover:bg-accentNew hover:text-white'}`}
                                onClick={() => handleTabChange('Producer')}
                            >
                                Producent
                            </li>
                            <li
                                className={`cursor-pointer p-3 border-b border-accentNew rounded-lg text-center transition-colors duration-200 ${activeTab === 'Price'
                                        ? 'bg-accentNew text-white font-bold'
                                        : 'bg-background text-gray-700 hover:bg-accentNew hover:text-white'
                                    }`}
                                onClick={() => handleTabChange('Price')}
                            >
                                Cena
                            </li>

                            {Object.keys(specifications).map((specName, index) => (
                                <li
                                    key={index}
                                    className={`cursor-pointer p-3 border-b border-accentNew rounded-lg text-center transition-colors duration-200 ${activeTab === specName
                                        ? 'bg-accentNew text-white font-bold'
                                        : 'bg-background text-gray-700 hover:bg-accentNew hover:text-white'}`}
                                    onClick={() => handleTabChange(specName)}
                                >
                                    {specName}
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Filter Options */}
                    <div className="w-3/4 p-4 overflow-y-auto">
                        {renderOptions()}
                    </div>
                </div>
                {/* Footer */}
                <div className="fixed bottom-0 left-0 right-0 flex justify-end items-center px-4 py-3 bg-accentNew border-b border-white space-x-4">
                    <button
                        onClick={handleResetFilters}
                        className="px-4 py-2 bg-background text-gray-700 rounded-lg hover:bg-white"
                    >
                        Resetuj
                    </button>
                    <button
                        onClick={onApply}
                        className="px-4 py-2 bg-navbar text-white rounded-lg hover:bg-navbarhover"
                    >
                        Filtruj
                    </button>
                </div>
            </div>
        </div>
    );
};

FilterModal.propTypes = {
    specifications: PropTypes.object.isRequired,
    filteredManufacturers: PropTypes.array.isRequired,
    filtersToApply: PropTypes.object.isRequired,
    activeSpecifications: PropTypes.object.isRequired,
    preliminaryFilter: PropTypes.func.isRequired,
    handleResetFilters: PropTypes.func.isRequired,
    onApply: PropTypes.func.isRequired,
    applyFiltersWithoutClosingModal: PropTypes.func.isRequired,
    onChange: PropTypes.func.isRequired,
    closeModal: PropTypes.func.isRequired,
};

export default FilterModal;

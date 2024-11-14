import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import apiService from '../../services/apiService';

const CategoryAdmin = ({ showModal, setShowModal }) => {
    const [categories, setCategories] = useState([]);
    const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
    const [modalTitle, setModalTitle] = useState('');
    const [categoryName, setCategoryName] = useState('');
    const [currentCategory, setCurrentCategory] = useState(null);

    useEffect(() => {
        if (showModal) {
            fetchCategories();
        }
    }, [showModal]);

    const fetchCategories = async () => {
        try {
            const response = await apiService.get('/category/GetAllCategories');
            setCategories(response.data);
        } catch (error) {
            console.error('Error fetching categories:', error);
        }
    };

    const openAddCategoryModal = () => {
        setModalTitle('Dodaj kategorie');
        setCategoryName(''); // Resetowanie nazwy kategorii
        setCurrentCategory(null); // Ustawienie currentCategory na null dla dodawania nowej kategorii
        setIsCategoryModalOpen(true);
    };

    const openEditCategoryModal = (category) => {
        setModalTitle('Edytuj kategorie');
        setCategoryName(category.categoryName); // Ustawienie aktualnej nazwy kategorii
        setCurrentCategory(category); // Ustawienie aktualnej kategorii do edycji
        setIsCategoryModalOpen(true);
    };

    const closeCategoryModal = () => {
        setIsCategoryModalOpen(false);
        setCategoryName('');
        setCurrentCategory(null);
    };

    const handleAddOrUpdateCategory = async () => {
        try {
            if (currentCategory) {
                // Aktualizacja istniejącej kategorii
                await apiService.put(`/category/EditCategoryById/${currentCategory.categoryId}`, { categoryName });
            } else {
                // Dodanie nowej kategorii
                await apiService.post('/category/AddCategory', { categoryName });
            }
            fetchCategories();
            closeCategoryModal();
        } catch (error) {
            console.error('Error adding/updating category:', error);
        }
    };

    const handleDeleteCategory = async (categoryId) => {
        try {
            await apiService.delete(`/category/DeleteCategoryById/${categoryId}`);
            fetchCategories();
        } catch (error) {
            console.error('Error deleting category:', error);
        }
    };

    if (!showModal) return null;

    return (
        showModal && (
            <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
                <div className="relative bg-white p-6 rounded-lg shadow-lg w-full max-w-3xl h-auto max-h-[80vh] overflow-y-auto">
                    {/* Przycisk zamknięcia */}
                    <button onClick={() => setShowModal(false)} className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 text-2xl font-bold">
                        &times;
                    </button>

                    <h1 className="text-2xl font-semibold mb-4">Zarządzaj kategoriami</h1>
                    <button onClick={openAddCategoryModal} className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">Dodaj kategorie</button>

                    <ul className="mt-4 space-y-2 max-h-[50vh] overflow-y-auto">
                        {categories.map(category => (
                            <li key={category.categoryId} className="flex justify-between items-center p-2 bg-gray-100 rounded shadow">
                                <span>{category.categoryName}</span>
                                <div className="space-x-2">
                                    <button
                                        onClick={() => openEditCategoryModal(category)}
                                        className="px-3 py-1 text-sm bg-yellow-500 text-white rounded hover:bg-yellow-600"
                                    >
                                        Edytuj
                                    </button>
                                    <button
                                        onClick={() => handleDeleteCategory(category.categoryId)}
                                        className="px-3 py-1 text-sm bg-red-500 text-white rounded hover:bg-red-600"
                                    >
                                        Usuń
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>

                    {isCategoryModalOpen && (
                        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
                            <div className="relative bg-white p-6 rounded-lg shadow-lg w-full max-w-2xl h-auto max-h-[80vh] overflow-y-auto">
                                <button onClick={closeCategoryModal} className="absolute top-4 right-4 text-gray-500 hover:text-gray-700">
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-6 h-6">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                                <h2 className="text-xl font-semibold mb-4">{modalTitle}</h2>
                                <input
                                    type="text"
                                    placeholder="Nazwa kategorii"
                                    value={categoryName}
                                    onChange={(e) => setCategoryName(e.target.value)}
                                    className="w-full p-2 border rounded mb-4"
                                />
                                <div className="flex justify-end space-x-2">
                                    <button onClick={closeCategoryModal} className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400">Anuluj</button>
                                    <button onClick={handleAddOrUpdateCategory} className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">
                                        {currentCategory ? 'Update' : 'Save'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        )
    );

};

CategoryAdmin.propTypes = {
    showModal: PropTypes.bool.isRequired,
    setShowModal: PropTypes.func.isRequired,
};

export default CategoryAdmin;

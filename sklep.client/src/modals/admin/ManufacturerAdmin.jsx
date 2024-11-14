import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import apiService from '../../services/apiService';

const ManufacturerAdmin = ({ showModal, setShowModal }) => {
    const [manufacturers, setManufacturers] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalTitle, setModalTitle] = useState('');
    const [manufacturerName, setManufacturerName] = useState('');
    const [currentManufacturer, setCurrentManufacturer] = useState(null);

    useEffect(() => {
        if (showModal) {
            fetchManufacturers();
        }
    }, [showModal]);

    const fetchManufacturers = async () => {
        try {
            const response = await apiService.get('/manufacturer/GetAllManufacturers');
            setManufacturers(response.data);
        } catch (error) {
            console.error('Error fetching manufacturers:', error);
        }
    };

    const openAddManufacturerModal = () => {
        setModalTitle('Dodaj producenta');
        setManufacturerName('');
        setCurrentManufacturer(null);
        setIsModalOpen(true);
    };

    const openEditManufacturerModal = (manufacturer) => {
        setModalTitle('Edytuj producenta');
        setManufacturerName(manufacturer.manufacturerName);
        setCurrentManufacturer(manufacturer);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setManufacturerName('');
        setCurrentManufacturer(null);
    };

    const handleAddOrUpdate = async () => {
        try {
            if (currentManufacturer) {
                await apiService.put(`/manufacturer/EditManufacturerById/${currentManufacturer.manufacturerId}`, { manufacturerName });
            } else {
                await apiService.post('/manufacturer/AddManufacturer', { manufacturerName });
            }
            fetchManufacturers();
            closeModal();
        } catch (error) {
            console.error('Error adding/updating manufacturer:', error);
        }
    };

    const handleDelete = async (manufacturerId) => {
        try {
            await apiService.delete(`/manufacturer/DeleteManufacturerById/${manufacturerId}`);
            fetchManufacturers();
        } catch (error) {
            console.error('Error deleting manufacturer:', error);
        }
    };

    if (!showModal) return null;

    return (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
            <div className="relative bg-white p-6 rounded-lg shadow-lg w-full max-w-3xl h-auto max-h-[80vh] overflow-y-auto">
                {/* Close button */}
                <button onClick={() => setShowModal(false)} className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 text-2xl font-bold">
                    &times;
                </button>

                <h1 className="text-2xl font-semibold mb-4">Zarządzaj producentami</h1>
                <button onClick={openAddManufacturerModal} className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">Dodaj producenta</button>

                <ul className="mt-4 space-y-2 max-h-[50vh] overflow-y-auto">
                    {manufacturers.map(manufacturer => (
                        <li key={manufacturer.manufacturerId} className="flex justify-between items-center p-2 bg-gray-100 rounded shadow">
                            <span>{manufacturer.manufacturerName}</span>
                            <div className="space-x-2">
                                <button
                                    onClick={() => openEditManufacturerModal(manufacturer)}
                                    className="px-3 py-1 text-sm bg-yellow-500 text-white rounded hover:bg-yellow-600"
                                >
                                    Edytuj
                                </button>
                                <button
                                    onClick={() => handleDelete(manufacturer.manufacturerId)}
                                    className="px-3 py-1 text-sm bg-red-500 text-white rounded hover:bg-red-600"
                                >
                                    Usuń
                                </button>
                            </div>
                        </li>
                    ))}
                </ul>

                {/* Inner modal for adding/editing a manufacturer */}
                {isModalOpen && (
                    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
                        <div className="relative bg-white p-6 rounded-lg shadow-lg w-full max-w-2xl h-auto max-h-[80vh] overflow-y-auto">
                            <button onClick={closeModal} className="absolute top-4 right-4 text-gray-500 hover:text-gray-700">
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-6 h-6">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                            <h2 className="text-xl font-semibold mb-4">{modalTitle}</h2>
                            <input
                                type="text"
                                placeholder="Nazwa producenta"
                                value={manufacturerName}
                                onChange={(e) => setManufacturerName(e.target.value)}
                                className="w-full p-2 border rounded mb-4"
                            />
                            <div className="flex justify-end space-x-2">
                                <button onClick={closeModal} className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400">Anuluj</button>
                                <button onClick={handleAddOrUpdate} className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">
                                    {currentManufacturer ? 'Update' : 'Save'}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

ManufacturerAdmin.propTypes = {
    showModal: PropTypes.bool.isRequired,
    setShowModal: PropTypes.func.isRequired,
};

export default ManufacturerAdmin;

import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import apiService from '../../services/apiService';
import { useAuth } from '../../services/authContext';

const UserDataModal = ({ title, isOpen, onRequestClose, userData, onUserDataChange }) => {
    const initialFormData = {
        userDataId: null,
        userStreet: '',
        userTown: '',
        userPostalCode: '',
        userCountry: '',
        userFlatNumber: '',
        userFirstName: '',
        userSurname: '',
        userHomeNumber: ''
    };

    const [formData, setFormData] = useState(initialFormData);
    const [errors, setErrors] = useState({});
    const { refreshUserRoles } = useAuth();

    useEffect(() => {
        if (userData && Object.keys(userData).length > 0) {
            setFormData(userData);
            console.log('Set form data:', userData); // Dodaj logowanie ustawionych danych
        }
    }, [userData]);

    const validateForm = () => {
        const newErrors = {};
        const nameRegex = /^[a-zA-Z]+$/;
        const postalCodeRegex = /^\d{2}-\d{3}$/;
        const numberRegex = /^\d+$/;

        if (!formData.userFirstName) newErrors.userFirstName = 'First name is required';
        if (!formData.userSurname) newErrors.userSurname = 'Surname is required';
        if (!formData.userCountry) newErrors.userCountry = 'Country is required';
        if (!formData.userTown) newErrors.userTown = 'Town is required';
        if (!formData.userStreet) newErrors.userStreet = 'Street is required';
        if (!formData.userHomeNumber) newErrors.userHomeNumber = 'Home number is required';
        if (!formData.userPostalCode) newErrors.userPostalCode = 'Postal code is required';
        if (!formData.userFlatNumber) newErrors.userFlatNumber = 'Flat number is required';

        if (formData.userFirstName && !nameRegex.test(formData.userFirstName)) newErrors.userFirstName = 'First name must contain only letters';
        if (formData.userSurname && !nameRegex.test(formData.userSurname)) newErrors.userSurname = 'Surname must contain only letters';
        if (formData.userCountry && !nameRegex.test(formData.userCountry)) newErrors.userCountry = 'Country must contain only letters';
        if (formData.userTown && !nameRegex.test(formData.userTown)) newErrors.userTown = 'Town must contain only letters';
        if (formData.userPostalCode && !postalCodeRegex.test(formData.userPostalCode)) newErrors.userPostalCode = 'Postal code must be in the format xx-xxx';
        if (formData.userFlatNumber && !numberRegex.test(formData.userFlatNumber)) newErrors.userFlatNumber = 'Flat number must contain only numbers';

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        let newValue = value;

        // Automatyczne dodawanie myślnika w kodzie pocztowym
        if (name === 'userPostalCode') {
            newValue = newValue.replace(/[^0-9]/g, ''); // Usuwa niecyfry
            if (newValue.length > 2) newValue = `${newValue.slice(0, 2)}-${newValue.slice(2, 5)}`;
        }

        // Tylko cyfry w Flat Number
        if (name === 'userFlatNumber') {
            newValue = newValue.replace(/[^0-9]/g, '');
        }

        // Tylko litery w First Name, Surname, Town i Country
        if (name === 'userFirstName' || name === 'userSurname' || name === 'userTown' || name === 'userCountry') {
            newValue = newValue.replace(/[^a-zA-Z]/g, '');
        }

        setFormData({ ...formData, [name]: newValue });
    };

    const handleSave = async () => {
        if (!validateForm()) {
            return;
        }

        try {
            console.log('Form data being saved:', formData);

            // Sprawdź, czy istnieje userDataId dla edycji
            if (formData.userDataId) {
                console.log('Editing user data with ID:', formData.userDataId);
                const response = await apiService.put('/userData/EditUserData', formData);
                onUserDataChange(response.data);
            } else {
                console.log('Adding new user data');
                const response = await apiService.post('/userData/AddUserData', formData);
                onUserDataChange(response.data);
            }

            await refreshUserRoles();
            onRequestClose();
        } catch (error) {
            console.error('Error saving user data:', error);
            if (error.response) {
                console.error('Response data:', error.response.data); // Logowanie danych odpowiedzi
            }
        }
    };


    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div className="bg-white p-8 rounded-lg shadow-lg w-full max-w-3xl">
                <h2 className="text-2xl font-bold text-center mb-6">{title}</h2>
                <form className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Lewa kolumna */}
                    <div>
                        <label className="block text-sm font-semibold">Imię:</label>
                        <input
                            type="text"
                            name="userFirstName"
                            value={formData.userFirstName}
                            onChange={handleChange}
                            className="w-full p-2 border rounded"
                        />
                        {errors.userFirstName && <p className="text-red-500 text-xs">{errors.userFirstName}</p>}
                    </div>
                    <div>
                        <label className="block text-sm font-semibold">Nazwisko:</label>
                        <input
                            type="text"
                            name="userSurname"
                            value={formData.userSurname}
                            onChange={handleChange}
                            className="w-full p-2 border rounded"
                        />
                        {errors.userSurname && <p className="text-red-500 text-xs">{errors.userSurname}</p>}
                    </div>
                    <div>
                        <label className="block text-sm font-semibold">Kraj:</label>
                        <input
                            type="text"
                            name="userCountry"
                            value={formData.userCountry}
                            onChange={handleChange}
                            className="w-full p-2 border rounded"
                        />
                        {errors.userCountry && <p className="text-red-500 text-xs">{errors.userCountry}</p>}
                    </div>
                    <div>
                        <label className="block text-sm font-semibold">Miasto:</label>
                        <input
                            type="text"
                            name="userTown"
                            value={formData.userTown}
                            onChange={handleChange}
                            className="w-full p-2 border rounded"
                        />
                        {errors.userTown && <p className="text-red-500 text-xs">{errors.userTown}</p>}
                    </div>
                    <div>
                        <label className="block text-sm font-semibold">Kod pocztowy:</label>
                        <input
                            type="text"
                            name="userPostalCode"
                            value={formData.userPostalCode}
                            onChange={handleChange}
                            className="w-full p-2 border rounded"
                        />
                        {errors.userPostalCode && <p className="text-red-500 text-xs">{errors.userPostalCode}</p>}
                    </div>
                    <div>
                        <label className="block text-sm font-semibold">Ulica:</label>
                        <input
                            type="text"
                            name="userStreet"
                            value={formData.userStreet}
                            onChange={handleChange}
                            className="w-full p-2 border rounded"
                        />
                        {errors.userStreet && <p className="text-red-500 text-xs">{errors.userStreet}</p>}
                    </div>
                    <div>
                        <label className="block text-sm font-semibold">Numer domu:</label>
                        <input
                            type="text"
                            name="userHomeNumber"
                            value={formData.userHomeNumber}
                            onChange={handleChange}
                            className="w-full p-2 border rounded"
                        />
                        {errors.userHomeNumber && <p className="text-red-500 text-xs">{errors.userHomeNumber}</p>}
                    </div>
                    <div>
                        <label className="block text-sm font-semibold">Numer mieszkania:</label>
                        <input
                            type="text"
                            name="userFlatNumber"
                            value={formData.userFlatNumber}
                            onChange={handleChange}
                            className="w-full p-2 border rounded"
                        />
                        {errors.userFlatNumber && <p className="text-red-500 text-xs">{errors.userFlatNumber}</p>}
                    </div>
                </form>

                {/* Przyciski akcji */}
                <div className="flex justify-end space-x-4 mt-6">
                    <button
                        type="button"
                        onClick={handleSave}
                        className="bg-navbarhover hover:bg-accentNew text-white py-2 px-4 rounded shadow"
                    >
                        Zapisz
                    </button>
                   
                </div>
            </div>
        </div>
    );
};

UserDataModal.propTypes = {
    title: PropTypes.string.isRequired,
    isOpen: PropTypes.bool.isRequired,
    onRequestClose: PropTypes.func.isRequired,
    userData: PropTypes.object,
    onUserDataChange: PropTypes.func.isRequired,
};

export default UserDataModal;

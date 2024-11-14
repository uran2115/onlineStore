import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import apiService from '../services/apiService';
import { useAuth } from '../services/authContext';
import UserDataModal from '../modals/user/UserDataModal';

const UserDataPage = () => {
    const [userData, setUserData] = useState({});
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalTitle, setModalTitle] = useState('');
    const { refreshUserRoles } = useAuth();
    const location = useLocation();

    useEffect(() => {
        fetchUserData();
    }, []);

    const fetchUserData = async () => {
        try {
            const response = await apiService.get('/userData/GetUserData');
            console.log('Fetched user data:', response.data);
            const data = response.data || {};
            setUserData(data);

            if (!data.userFirstName) {
                openModal('Add User Data');
            }
        } catch (error) {
            if (error.response && error.response.status !== 401) {
                console.error('Error fetching user data:', error);
            }
            setUserData({});
            openModal('Add User Data');
        }
    };

    const handleUserDataChange = (data) => {
        setUserData(data);
        refreshUserRoles();
    };

    const openModal = (title) => {
        setModalTitle(title);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
    };

    const handleDelete = async () => {
        try {
            await apiService.delete('/userData/DeleteUserData');
            setUserData({});
            refreshUserRoles();
        } catch (error) {
            if (error.response && error.response.status !== 401) {
                console.error('Error deleting user data:', error);
            }
        }
    };

    useEffect(() => {
        return () => {
            setIsModalOpen(false);
        };
    }, [location]);

    return (
        <div className="min-h-screen bg-background flex items-center justify-center">
            <div className="w-full max-w-3xl pt-32 bg-white shadow-lg min-h-screen flex flex-col items-center justify-center p-8">
                <h1 className="text-3xl font-bold mb-6 text-center text-gray-800">Dane użytkownika</h1>
                {userData && Object.keys(userData).length > 0 ? (
                    <>
                        {/* Tabela z danymi użytkownika */}
                        <div className="w-full max-w-md mx-auto divide-y divide-gray-200 border border-gray-300 rounded-lg">
                            <div className="p-4 flex">
                                <span className="font-semibold w-1/2">Imię:</span>
                                <span className="w-1/2 pl-4">{userData.userFirstName}</span>
                            </div>
                            <div className="p-4 flex">
                                <span className="font-semibold w-1/2">Nazwisko:</span>
                                <span className="w-1/2 pl-4">{userData.userSurname}</span>
                            </div>
                            <div className="p-4 flex">
                                <span className="font-semibold w-1/2">Ulica:</span>
                                <span className="w-1/2 pl-4">{userData.userStreet}</span>
                            </div>
                            <div className="p-4 flex">
                                <span className="font-semibold w-1/2">Miasto:</span>
                                <span className="w-1/2 pl-4">{userData.userTown}</span>
                            </div>
                            <div className="p-4 flex">
                                <span className="font-semibold w-1/2">Kod pocztowy:</span>
                                <span className="w-1/2 pl-4">{userData.userPostalCode}</span>
                            </div>
                            <div className="p-4 flex">
                                <span className="font-semibold w-1/2">Kraj:</span>
                                <span className="w-1/2 pl-4">{userData.userCountry}</span>
                            </div>
                            <div className="p-4 flex">
                                <span className="font-semibold w-1/2">Numer mieszkania:</span>
                                <span className="w-1/2 pl-4">{userData.userFlatNumber}</span>
                            </div>
                            <div className="p-4 flex">
                                <span className="font-semibold w-1/2">Numer domu:</span>
                                <span className="w-1/2 pl-4">{userData.userHomeNumber}</span>
                            </div>
                        </div>
                        {/* Przyciski */}
                        <div className="flex space-x-4 mt-6">
                            <button
                                onClick={() => openModal('Edytuj dane użytkownika')}
                                className="bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded-lg shadow"
                            >
                                Edytuj
                            </button>
                            <button
                                onClick={handleDelete}
                                className="bg-red-500 hover:bg-red-600 text-white py-2 px-4 rounded-lg shadow"
                            >
                                Usuń
                            </button>
                        </div>
                    </>
                ) : (
                    <button
                        onClick={() => openModal('Dodaj dane użytkownika')}
                        className="bg-green-500 hover:bg-green-600 text-white py-2 px-4 rounded-lg shadow mt-4"
                    >
                        Dodaj dane
                    </button>
                )}
                <UserDataModal
                    title={modalTitle}
                    isOpen={isModalOpen}
                    onRequestClose={closeModal}
                    userData={userData}
                    onUserDataChange={handleUserDataChange}
                />
            </div>
        </div>

    );
};

export default UserDataPage;

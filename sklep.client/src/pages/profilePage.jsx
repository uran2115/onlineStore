import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../services/authContext';
import UserDataModal from '../modals/user/UserDataModal';
import apiService from '../services/apiService';

const ProfilePage = () => {
    const { logout } = useAuth();
    const [isModalOpen, setIsModalOpen] = useState(false);

    useEffect(() => {
        fetchUserData();
    }, []);

    const fetchUserData = async () => {
        try {
            await apiService.get('/userData/GetUserData');
        } catch (error) {
            console.error('Error fetching user data:', error);
            setIsModalOpen(true); // Open modal if user data is missing
        }
    };

    const handleUserDataChange = () => {
        // Handle user data change if needed
    };

    return (
        <div className="min-h-screen bg-background flex items-center justify-center">
            <div className="w-full max-w-6xl bg-white shadow-lg h-screen p-8 flex flex-col items-center justify-center">
                <h1 className="text-3xl font-bold mb-6 text-center text-gray-800">Twój profil</h1>
                <ul className="space-y-4 w-full">
                    <li>
                        <Link
                            to="/userdata"
                            className="flex items-center justify-center text-2xl p-4 py-10 bg-accentNew hover:bg-navbarhover text-white font-semibold rounded-lg shadow-lg text-center transition duration-200"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8 mr-2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="m18.375 12.739-7.693 7.693a4.5 4.5 0 0 1-6.364-6.364l10.94-10.94A3 3 0 1 1 19.5 7.372L8.552 18.32m.009-.01-.01.01m5.699-9.941-7.81 7.81a1.5 1.5 0 0 0 2.112 2.13" />
                            </svg>
                            Dane użytkownika
                        </Link>
                    </li>
                    <li>
                        <Link
                            to="/orders"
                            className="flex items-center justify-center text-2xl p-4 py-10 bg-accentNew hover:bg-navbarhover text-white font-semibold rounded-lg shadow-lg text-center transition duration-200"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8 mr-2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 0 1-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 0 0-3.213-9.193 2.056 2.056 0 0 0-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 0 0-10.026 0 1.106 1.106 0 0 0-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12" />
                            </svg>
                            Zamówienia
                        </Link>
                    </li>
                    <li>
                        <button
                            onClick={logout}
                            className="flex items-center justify-center w-full p-4 bg-navbar hover:bg-navbarhover text-white font-semibold rounded-lg shadow-lg text-center transition duration-200"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 mr-2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 9V5.25A2.25 2.25 0 0 1 10.5 3h6a2.25 2.25 0 0 1 2.25 2.25v13.5A2.25 2.25 0 0 1 16.5 21h-6a2.25 2.25 0 0 1-2.25-2.25V15m-3 0-3-3m0 0 3-3m-3 3H15" />
                            </svg>
                            Wyloguj się
                        </button>
                    </li>
                </ul>
                <UserDataModal
                    title="Dodaj dane użytkownika"
                    isOpen={isModalOpen}
                    onRequestClose={() => setIsModalOpen(false)}
                    onUserDataChange={handleUserDataChange}
                />
            </div>
        </div>
    );
};

export default ProfilePage;

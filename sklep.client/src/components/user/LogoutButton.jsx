//import React from 'react';
import { useAuth } from '../../services/authContext'; // Poprawiona ścieżka do authContext

const LogoutButton = () => {
    const { logout } = useAuth();

    const handleLogout = () => {
        logout();
    };

    return (
        <button onClick={handleLogout}>Logout</button>
    );
};

export default LogoutButton;

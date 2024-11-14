import { createContext, useState, useCallback, useMemo, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import PropTypes from 'prop-types';
import apiService from './apiService';

export const AuthContext = createContext({
    isLoggedIn: false,
    accessToken: null,
    refreshToken: null,
    userRole: null,
    roles: [],
    login: () => { },
    logout: () => { },
    authenticatedFetch: () => { },
    getAccessToken: () => null,
    setLoginStatus: () => { },
    refreshUserRoles: () => { }
});

export const AuthProvider = ({ children }) => {
    const [accessToken, setAccessTokenState] = useState(localStorage.getItem('accessToken'));
    const [refreshToken, setRefreshTokenState] = useState(localStorage.getItem('refreshToken'));
    const [userRole, setUserRole] = useState(localStorage.getItem('userRole'));
    const [roles, setRoles] = useState([]);
    const [isLoggedIn, setLoginStatus] = useState(!!localStorage.getItem('accessToken'));
    const navigate = useNavigate();

    const setAccessToken = (token) => {
        localStorage.setItem('accessToken', token);
        setAccessTokenState(token);
    };

    const setRefreshToken = (token) => {
        localStorage.setItem('refreshToken', token);
        setRefreshTokenState(token);
    };

    const setRole = (role) => {
        localStorage.setItem('userRole', role);
        setUserRole(role);
    };

    const login = useCallback((newAccessToken, newRefreshToken, role) => {
        console.log('Login:', { newAccessToken, newRefreshToken, role });
        setAccessToken(newAccessToken);
        setRefreshToken(newRefreshToken);
        setRole(role);
        setLoginStatus(true);
        navigate('/home');
    }, [navigate]);

    const logout = useCallback(() => {
        console.log("Logout initiated");
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('userRole');
        console.log("Cleared localStorage");
        setAccessTokenState(null);
        setRefreshTokenState(null);
        setUserRole(null);
        setRoles([]);
        setLoginStatus(false);
        navigate('/login');
    }, [navigate]);

    const refreshAccessToken = useCallback(async () => {
        console.log("Attempting to refresh access token...");
        try {
            const response = await apiService.post('/refresh', {
                refreshToken: refreshToken,
            });

            if (response.data && response.data.accessToken && response.data.refreshToken) {
                console.log("Token refreshed successfully:", response.data.accessToken);
                setAccessToken(response.data.accessToken);
                setRefreshToken(response.data.refreshToken);
                return response.data.accessToken;
            } else {
                console.log("Failed to refresh token: Refresh token expired or invalid response");
                throw new Error('Refresh token expired');
            }
        } catch (error) {
            console.error("Token refresh failed:", error);
            logout(); // Wylogowanie użytkownika, jeśli refresh token jest nieważny
            return null;
        }
    }, [refreshToken, logout]);


    const authenticatedFetch = useCallback(async (url, options = {}) => {
        console.log("Performing authenticated fetch to:", url);
        let token = accessToken;

        const headers = {
            ...options.headers,
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        };

        let response = await fetch(url, {
            ...options,
            headers
        });

        if (!response.ok && response.status === 401) {
            console.log("Received 401 Unauthorized, attempting to refresh token...");
            const newToken = await refreshAccessToken();
            if (newToken) {
                headers['Authorization'] = `Bearer ${newToken}`;
                response = await fetch(url, {
                    ...options,
                    headers
                });
            }
        }

        if (!response.ok) {
            console.log("Authorization failed after token refresh, logging out");
            logout(); // Wylogowanie przy braku autoryzacji
        }

        return response;
    }, [accessToken, logout, refreshAccessToken]);


    const refreshUserRoles = useCallback(async () => {
        console.log("Refreshing user roles");
        try {
            const response = await apiService.get('/userData/CheckRoles');
            const rolesFromApi = response.data.roles || [];
            console.log("Roles from API:", rolesFromApi);
            setRole(rolesFromApi[0] || null);
            setRoles(rolesFromApi);
        } catch (error) {
            if (error.response && error.response.status !== 401) {
                console.error('Error refreshing user roles:', error);
            }
        }
    }, []);

    const contextValue = useMemo(() => {
        return {
            isLoggedIn,
            accessToken,
            refreshToken,
            userRole,
            roles,
            login,
            logout,
            authenticatedFetch,
            getAccessToken: () => accessToken,
            setLoginStatus,
            refreshUserRoles
        };
    }, [isLoggedIn, accessToken, refreshToken, userRole, roles, login, logout, authenticatedFetch, refreshUserRoles]);

    return (
        <AuthContext.Provider value={contextValue}>
            {children}
        </AuthContext.Provider>
    );
};

AuthProvider.propTypes = {
    children: PropTypes.node.isRequired,
};

export const useAuth = () => useContext(AuthContext);

export default AuthContext;

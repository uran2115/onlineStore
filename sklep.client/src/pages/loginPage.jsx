import { useState } from 'react';
import { useAuth } from '../services/authContext';
import { Link } from 'react-router-dom';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const { login, logout, isLoggedIn, refreshUserRoles } = useAuth();
    const [showPassword, setShowPassword] = useState(false); // Zmienna do pokazywania/ukrywania hasła

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const response = await fetch(`${import.meta.env.VITE_API_URL}/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    Email: email,
                    Password: password
                })
            });

            const data = await response.json();
            if (response.ok) {
                login(data.accessToken, data.refreshToken);
                await refreshUserRoles(); // Dodane wywołanie refreshUserRoles po zalogowaniu
            } else {
                setError(data.message || 'Sprawdź, czy adres e-mail i hasło są poprawne');
            }
        } catch (error) {
            setError('Spróbuj ponownie.');
        }
    };

    return (
        <div className="flex justify-center items-center min-h-screen bg-background">
            <div className="w-full max-w-5xl flex bg-white shadow-lg rounded-lg overflow-hidden">
                {/* Left side - Login Form */}
                <div className="w-1/2 p-8">
                    <h2 className="text-3xl font-bold text-gray-900 mb-6">Zaloguj się</h2>
                    {!isLoggedIn ? (
                        <form onSubmit={handleSubmit}>
                            <div className="mb-4">
                                <label className="block text-gray-700 text-sm font-bold mb-2">E-mail</label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full px-3 py-2 border rounded-lg text-gray-700 focus:outline-none focus:border-blue-500"
                                    placeholder="Wpisz e-mail"
                                />
                            </div>
                            <div className="mb-4 relative">
                                <label className="block text-gray-700 text-sm font-bold mb-2">Hasło</label>
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full px-3 py-2 border rounded-lg text-gray-700 focus:outline-none focus:border-blue-500"
                                    placeholder="Wpisz hasło"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute inset-y-0 right-3 my-12 flex items-center"
                                >
                                    {showPassword ? (
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                                        </svg>
                                    ) : (
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88" />
                                        </svg>
                                    )}
                                </button>
                            </div>
                            {error && <p className="text-red-500 mt-3">{error}</p>}
                            <button
                                type="submit"
                                className="w-full bg-navbar text-white py-2 mt-4 rounded-lg hover:bg-navbarhover transition duration-200"
                            >
                                Zaloguj się
                            </button>
                        </form>
                    ) : (
                        <div>
                            <p>Zalogowano</p>
                            <button onClick={logout}>Wyloguj</button>
                        </div>
                    )}
                </div>

                {/* Right side - Register */}
                <div className="w-1/2 bg-gray-50 p-8">
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">Nie masz konta?</h2>
                    <Link
                        to="/register"
                        className="block text-center text-navbar border border-navbar rounded-lg py-2 mb-6 hover:bg-navbar hover:text-white transition duration-200"
                    >
                        Załóż konto
                    </Link>
                    
                </div>
            </div>
        </div>
    );
};

export default Login;

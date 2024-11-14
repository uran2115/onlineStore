import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const RegisterPage = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [showPassword, setShowPassword] = useState(false); // Dodane dla hasła
    const [showConfirmPassword, setShowConfirmPassword] = useState(false); // Dodane dla potwierdzenia hasła
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (password !== confirmPassword) {
            setError('Hasła nie są zgodne');
            return;
        }

        try {
            const response = await fetch(`${import.meta.env.VITE_API_URL}/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    email: email,
                    password: password
                })
            });

            const data = await response.json();
            console.log("Response data:", data);

            if (response.ok) {
                setError("Rejestracja zakończona sukcesem. Zaloguj się.");
                setTimeout(() => {
                    navigate('/login');
                }, 2000);
            } else {
                if (data.errors) {
                    const translatedErrors = Object.keys(data.errors).map((key) => {
                        switch (key) {
                            case "PasswordTooShort":
                                return "Hasło musi mieć co najmniej 6 znaków.";
                            case "PasswordRequiresNonAlphanumeric":
                                return "Hasło musi zawierać co najmniej jeden znak nienumeryczny.";
                            case "PasswordRequiresLower":
                                return "Hasło musi zawierać co najmniej jedną małą literę (a-z).";
                            case "PasswordRequiresUpper":
                                return "Hasło musi zawierać co najmniej jedną wielką literę (A-Z).";
                            case "DuplicateEmail":
                                return "Adres e-mail jest już zarejestrowany.";
                            case "DuplicateUserName":
                            default:
                                return data.errors[key].join(' ');
                        }
                    });
                    setError(translatedErrors.join(' '));
                } else if (data.title === "EmailAlreadyExists") {
                    setError("Ten adres e-mail jest już zarejestrowany. Użyj innego adresu.");
                } else {
                    setError('Coś poszło nie tak!');
                }
            }
        } catch (error) {
            console.error('Szczegóły błędu:', error);
            setError('Wystąpił błąd. Spróbuj ponownie.');
        }
    };

    return (
        <div className="flex justify-center items-center min-h-screen bg-gray-100">
            <div className="w-full max-w-md bg-white shadow-lg rounded-lg p-8">
                <h2 className="text-3xl font-bold text-gray-900 mb-6 text-center">Zarejestruj się</h2>
                <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                        <label className="block text-gray-700 text-sm font-bold mb-2">Email</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full px-3 py-2 border rounded-lg text-gray-700 focus:outline-none focus:border-blue-500"
                            placeholder="Wpisz email"
                        />
                    </div>
                    {/* Hasło */}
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
                            {!showPassword ? (
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88" />
                                </svg>
                            ) : (
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                                </svg>
                            )}
                        </button>
                    </div>
                    {/* Potwierdź hasło */}
                    <div className="mb-4 relative">
                        <label className="block text-gray-700 text-sm font-bold mb-2">Potwierdź hasło</label>
                        <input
                            type={showConfirmPassword ? 'text' : 'password'}
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            className="w-full px-3 py-2 border rounded-lg text-gray-700 focus:outline-none focus:border-blue-500"
                            placeholder="Potwierdź hasło"
                        />
                        <button
                            type="button"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            className="absolute inset-y-0 right-3 my-12 flex items-center"
                        >
                            {!showConfirmPassword ? (
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88" />
                                </svg>
                            ) : (
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                                </svg>
                            )}
                        </button>
                    </div>
                    {error && <p className="text-red-500 text-sm mb-4">{error}</p>}
                    <button
                        type="submit"
                        className="w-full bg-navbar text-white py-2 rounded-lg hover:bg-navbarhover transition duration-200"
                    >
                        Zarejestruj się
                    </button>
                </form>
                <div className="mt-4 text-center">
                    <p className="text-gray-700 text-sm">Masz już konto?
                        <a href="/login" className="text-blue-500 hover:text-blue-700"> Zaloguj się</a>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default RegisterPage;

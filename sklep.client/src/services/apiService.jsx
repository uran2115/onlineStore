import axios from 'axios';

const apiService = axios.create({
    baseURL: 'https://localhost:7135/',
    headers: {
        'Content-Type': 'application/json',
    },
});

// Interceptor żądania - dodanie tokena do nagłówków
apiService.interceptors.request.use(config => {
    const token = localStorage.getItem('accessToken');
    const requiresAuth = !['/product/GetProductById', '/review/GetRecentReviews'].some(endpoint => config.url.includes(endpoint));
    if (token && requiresAuth) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Interceptor odpowiedzi - automatyczne odświeżenie tokena przy błędzie 401
apiService.interceptors.response.use(
    response => response,
    async error => {
        const originalRequest = error.config;

        // Jeśli otrzymano 401 Unauthorized i nie próbowano jeszcze odświeżyć tokena
        if (error.response && error.response.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true; // Flaga, aby zapobiec wielokrotnym próbom odświeżenia tokena

            try {
                // Pobierz refreshToken z localStorage
                const refreshToken = localStorage.getItem('refreshToken');
                if (!refreshToken) {
                    throw new Error('Brak refresh tokena');
                }

                // Wywołaj endpoint `/refresh`, aby uzyskać nowe tokeny
                const { data } = await axios.post('https://localhost:7135/refresh', { refreshToken });

                // Zaktualizuj accessToken i refreshToken w localStorage
                localStorage.setItem('accessToken', data.accessToken);
                localStorage.setItem('refreshToken', data.refreshToken);

                // Zaktualizuj nagłówek Authorization w oryginalnym żądaniu i wykonaj je ponownie
                originalRequest.headers['Authorization'] = `Bearer ${data.accessToken}`;
                return apiService(originalRequest);
            } catch (refreshError) {
                console.error('Błąd odświeżania tokena:', refreshError);
                // Jeśli odświeżenie się nie powiodło, usuń tokeny z localStorage i przekieruj na stronę logowania
                localStorage.removeItem('accessToken');
                localStorage.removeItem('refreshToken');
                window.location.href = '/login'; // lub użyj innego sposobu przekierowania
            }
        }

        // Jeśli wystąpił inny błąd lub 401 nie zostało rozwiązane, zwróć oryginalny błąd
        return Promise.reject(error);
    }
);

export default apiService;

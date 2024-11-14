import { useEffect, useState } from 'react';
import { useAuth } from '../../services/authContext'; // Upewnij się, że ścieżka jest poprawna

const SecureComponent = () => {
    const { accessToken } = useAuth();
    const [data, setData] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await fetch(`${import.meta.env.VITE_API_URL}/api/secure-endpoint`, {
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${accessToken}`
                    }
                });
                if (response.ok) {
                    const result = await response.json();
                    setData(result);
                } else {
                    console.error('Failed to fetch secure data');
                }
            } catch (error) {
                console.error('Error fetching data:', error);
            }
        };

        if (accessToken) {
            fetchData();
        }
    }, [accessToken]);

    if (!data) {
        return <div>Loading...</div>;
    }

    return (
        <div>
            <h1>Secure Data</h1>
            <pre>{JSON.stringify(data, null, 2)}</pre>
        </div>
    );
};

export default SecureComponent;

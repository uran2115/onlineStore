import { useEffect, useState } from 'react';
import { useAuth } from '../services/authContext';

const ProtectedData = () => {
    const { authenticatedFetch, getAccessToken } = useAuth();
    const [data, setData] = useState(null);
    const [error, setError] = useState(null);
    const accessToken = getAccessToken();

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await authenticatedFetch(`${import.meta.env.VITE_API_URL }/user/protected-endpoint`);
                if (response.ok) {
                    const result = await response.json();
                    setData(result);
                } else {
                    setError('Failed to fetch data');
                }
            } catch (err) {
                setError(err.message);
            }
        };

        fetchData();
    }, [authenticatedFetch]);

    return (
        <div>
            {error && <p>{error}</p>}
            {data ? <pre>{JSON.stringify(data, null, 2)}</pre> : <p>Loading...</p>}
            <div>
                <h3>Access Token</h3>
                <p>{accessToken}</p>
            </div>
        </div>
    );
};

export default ProtectedData;
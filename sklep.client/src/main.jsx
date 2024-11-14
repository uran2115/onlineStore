import { StrictMode } from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { AuthProvider } from './services/authContext';
import './index.css';

const rootElement = document.getElementById('root');
if (!rootElement) {
    throw new Error('No root element found');
}

const root = ReactDOM.createRoot(rootElement);

root.render(
    <StrictMode>
        <BrowserRouter>
            <AuthProvider>
                <App />
            </AuthProvider>
        </BrowserRouter>
    </StrictMode>
);

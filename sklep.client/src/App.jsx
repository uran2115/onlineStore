import { useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import Login from './pages/loginPage';
import Home from './pages/mainPage';
import ProductPage from './pages/productPage';
import ProductFiltering from './pages/productFiltering';
import ProtectedData from './pages/protectedData';
import AdminPanel from './pages/adminPanelPage';
import RegisterPage from './pages/registerPage';
import Navbar from './components/user/Navbar';
import ProtectedRoute from './services/ProtectedRoute';
import CategoryAdmin from './modals/admin/CategoryAdmin';
import ManufacturerAdmin from './modals/admin/ManufacturerAdmin';
import ProductAdmin from './modals/admin/ProductAdmin';
import OrdersPage from './pages/orderPage';
import CartPage from './pages/cartPage';
import ProfilePage from './pages/profilePage';
import UserDataPage from './pages/userDataPage';
import SearchResultsPage from './pages/searchResultsPage';
import OrderConfirmationPage from './pages/orderConfirmationPage'; 
import OrderDetailsPage from './pages/orderDetailsPage';


function App() {
    const [cartCount, setCartCount] = useState(0);

    const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
    const [isManufacturerModalOpen, setIsManufacturerModalOpen] = useState(false);
    const [isProductModalOpen, setIsProductModalOpen] = useState(false);
    const handleUpdateCartCount = (count) => {
        setCartCount(count);
    };

    return (
        <>
            <Navbar cartCount={cartCount} onUpdateCartCount={handleUpdateCartCount} />
            <Routes>
                <Route path="/" element={<Home onUpdateCartCount={handleUpdateCartCount} />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/home" element={<Home onUpdateCartCount={handleUpdateCartCount} />} />
                <Route path="/product/:productId" element={<ProductPage onUpdateCartCount={handleUpdateCartCount} />} />
                <Route path="/products" element={<ProductFiltering onUpdateCartCount={handleUpdateCartCount} />} />
                <Route path="/search-results" element={<SearchResultsPage onUpdateCartCount={handleUpdateCartCount} />} />
                <Route path="/cart" element={<CartPage onUpdateCartCount={handleUpdateCartCount} />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/userdata" element={<UserDataPage />} />
                <Route path="/protected" element={
                    <ProtectedRoute allowedRoles={['Admin', 'Client']}>
                        <ProtectedData />
                    </ProtectedRoute>
                } />
                <Route path="/admin" element={
                    <ProtectedRoute allowedRoles={['Admin']}>
                        <AdminPanel />
                    </ProtectedRoute>
                } />
                <Route path="/admin/CategoryAdmin" element={
                    <ProtectedRoute allowedRoles={['Admin']}>
                        <CategoryAdmin showModal={isCategoryModalOpen} setShowModal={setIsCategoryModalOpen} />
                    </ProtectedRoute>
                } />
                <Route path="/admin/ManufacturerAdmin" element={
                    <ProtectedRoute allowedRoles={['Admin']}>
                        <ManufacturerAdmin showModal={isManufacturerModalOpen} setShowModal={setIsManufacturerModalOpen} />
                    </ProtectedRoute>
                } />
                <Route path="/admin/ProductAdmin" element={
                    <ProtectedRoute allowedRoles={['Admin']}>
                        <ProductAdmin showModal={isProductModalOpen} setShowModal={setIsProductModalOpen} />
                    </ProtectedRoute>
                } />
                <Route path="/orders" element={
                    <ProtectedRoute allowedRoles={['Admin', 'Client']}>
                        <OrdersPage />
                    </ProtectedRoute>
                } />
                <Route path="/order/:orderId" element={
                    <ProtectedRoute allowedRoles={['Admin', 'Client']}>
                        <OrderDetailsPage />
                    </ProtectedRoute>
                } />
                <Route path="/confirm-order/:orderId" element={
                    <ProtectedRoute allowedRoles={['Client']}>
                        <OrderConfirmationPage />
                    </ProtectedRoute>
                } />
            </Routes>
        </>
    );
}

export default App;

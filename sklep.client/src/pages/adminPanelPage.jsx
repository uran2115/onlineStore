import { useState } from 'react';
import CategoryAdmin from '../modals/admin/CategoryAdmin';
import ManufacturerAdmin from '../modals/admin/ManufacturerAdmin';
import ProductAdmin from '../modals/admin/ProductAdmin';

const AdminPanelPage = () => {
    const [activePanel, setActivePanel] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);

    const openCategoryModal = () => {
        setIsCategoryModalOpen(true);
    };

    const closeCategoryModal = () => {
        setIsCategoryModalOpen(false);
    };
    const handlePanelChange = (panel) => {
        console.log('Zmiana panelu na:', panel);
        if (activePanel === panel) {
            setActivePanel('');
            setShowModal(false); // Zamknij modal, jeśli jest już otwarty
        } else {
            setActivePanel(panel);
            setShowModal(true); // Otwórz nowy modal i zamknij poprzedni
        }
        console.log('Aktywny panel:', activePanel);
        console.log('Pokaż modal:', showModal);
    };

    console.log('AdminPanelPage: showModal:', showModal);
    console.log('AdminPanelPage: setShowModal:', setShowModal);

    return (
        <div className="flex flex-col items-center p-10 pt-32 bg-background min-h-screen">
            <h1 className="text-4xl font-bold text-navbar mb-8">Admin Panel</h1>
            <div className="grid grid-cols-3 gap-6 mb-6 w-full max-w-6xl">
                <button
                    onClick={openCategoryModal}
                    className={`w-full h-96 flex items-center justify-center space-x-2 rounded-lg shadow-md transition-colors duration-200 ${activePanel === 'categories' ? 'bg-accentNew text-white' : 'bg-accentNew text-white hover:bg-navbarhover'}`}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8 text-white">
                        <path fillRule="evenodd" d="M2.25 4.125c0-1.036.84-1.875 1.875-1.875h5.25c1.036 0 1.875.84 1.875 1.875V17.25a4.5 4.5 0 1 1-9 0V4.125Zm4.5 14.25a1.125 1.125 0 1 0 0-2.25 1.125 1.125 0 0 0 0 2.25Z" clipRule="evenodd" />
                        <path d="M10.719 21.75h9.156c1.036 0 1.875-.84 1.875-1.875v-5.25c0-1.036-.84-1.875-1.875-1.875h-.14l-8.742 8.743c-.09.089-.18.175-.274.257ZM12.738 17.625l6.474-6.474a1.875 1.875 0 0 0 0-2.651L15.5 4.787a1.875 1.875 0 0 0-2.651 0l-.1.099V17.25c0 .126-.003.251-.01.375Z" />
                    </svg>
                    <span className="text-xl font-semibold">Kategorie</span>
                </button>
                <button
                    onClick={() => handlePanelChange('manufacturers')}
                    className={`w-full h-96 flex items-center justify-center space-x-2 rounded-lg shadow-md transition-colors duration-200 ${activePanel === 'manufacturers' ? 'bg-accentNew text-white' : 'bg-accentNew text-white hover:bg-navbarhover'}`}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8 text-white">
                        <path fillRule="evenodd" d="M12 6.75a5.25 5.25 0 0 1 6.775-5.025.75.75 0 0 1 .313 1.248l-3.32 3.319c.063.475.276.934.641 1.299.365.365.824.578 1.3.64l3.318-3.319a.75.75 0 0 1 1.248.313 5.25 5.25 0 0 1-5.472 6.756c-1.018-.086-1.87.1-2.309.634L7.344 21.3A3.298 3.298 0 1 1 2.7 16.657l8.684-7.151c.533-.44.72-1.291.634-2.309A5.342 5.342 0 0 1 12 6.75ZM4.117 19.125a.75.75 0 0 1 .75-.75h.008a.75.75 0 0 1 .75.75v.008a.75.75 0 0 1-.75.75h-.008a.75.75 0 0 1-.75-.75v-.008Z" clipRule="evenodd" />
                        <path d="m10.076 8.64-2.201-2.2V4.874a.75.75 0 0 0-.364-.643l-3.75-2.25a.75.75 0 0 0-.916.113l-.75.75a.75.75 0 0 0-.113.916l2.25 3.75a.75.75 0 0 0 .643.364h1.564l2.062 2.062 1.575-1.297Z" />
                        <path fillRule="evenodd" d="m12.556 17.329 4.183 4.182a3.375 3.375 0 0 0 4.773-4.773l-3.306-3.305a6.803 6.803 0 0 1-1.53.043c-.394-.034-.682-.006-.867.042a.589.589 0 0 0-.167.063l-3.086 3.748Zm3.414-1.36a.75.75 0 0 1 1.06 0l1.875 1.876a.75.75 0 1 1-1.06 1.06L15.97 17.03a.75.75 0 0 1 0-1.06Z" clipRule="evenodd" />
                    </svg>
                    <span className="text-xl font-semibold">Producenci</span>
                </button>
                <button
                    onClick={() => handlePanelChange('products')}
                    className={`w-full h-96 flex items-center justify-center space-x-2 rounded-lg shadow-md transition-colors duration-200 ${activePanel === 'products' ? 'bg-accentNew text-white' : 'bg-accentNew text-white hover:bg-navbarhover'}`}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8 text-white">
                        <path fillRule="evenodd" d="M2.25 5.25a3 3 0 0 1 3-3h13.5a3 3 0 0 1 3 3V15a3 3 0 0 1-3 3h-3v.257c0 .597.237 1.17.659 1.591l.621.622a.75.75 0 0 1-.53 1.28h-9a.75.75 0 0 1-.53-1.28l.621-.622a2.25 2.25 0 0 0 .659-1.59V18h-3a3 3 0 0 1-3-3V5.25Zm1.5 0v7.5a1.5 1.5 0 0 0 1.5 1.5h13.5a1.5 1.5 0 0 0 1.5-1.5v-7.5a1.5 1.5 0 0 0-1.5-1.5H5.25a1.5 1.5 0 0 0-1.5 1.5Z" clipRule="evenodd" />
                    </svg>
                    <span className="text-xl font-semibold">Produkty</span>
                </button>
            </div>
            <div className="w-full max-w-3xl">
                {activePanel === 'categories' && <CategoryAdmin showModal={showModal} setShowModal={setShowModal} />}
                {activePanel === 'manufacturers' && <ManufacturerAdmin showModal={showModal} setShowModal={setShowModal} />}
                {activePanel === 'products' && <ProductAdmin showModal={showModal} setShowModal={setShowModal} />}
            </div>
            {isCategoryModalOpen && (
                <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
                    <div className="bg-white p-8 rounded-lg shadow-lg w-full max-w-md">
                        <CategoryAdmin showModal={isCategoryModalOpen} setShowModal={closeCategoryModal} />
                    </div>
                </div>
            )}
        </div>
    );

};

export default AdminPanelPage;

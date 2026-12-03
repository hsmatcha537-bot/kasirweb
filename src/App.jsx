import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { ToastContainer } from './components/Toast';
import { Login } from './pages/Login';
import { ShopeeBuyers } from './pages/ShopeeBuyers';
import { NewShopeeOrder } from './pages/NewShopeeOrder';
import { ChatTemplates } from './pages/ChatTemplates';
import { ActiveShifts } from './pages/ActiveShifts';
import { UserManagement } from './pages/UserManagement';
import { StoreSettings } from './pages/StoreSettings';
import { ShoppingBag } from 'lucide-react';

const AppContent = () => {
  const { isAuthenticated, loading } = useAuth();
  const [activeTab, setActiveTab] = useState('shopee'); // Default to Shopee Buyers
  const [toasts, setToasts] = useState([]);

  const showToast = (message, type = 'info') => {
    const id = Date.now().toString() + Math.random().toString();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const dismissToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F5F7FA] flex flex-col items-center justify-center">
        <div className="w-16 h-16 rounded-2xl bg-[#0A3981] flex items-center justify-center text-white shadow-brand-md mb-4 ring-8 ring-blue-50">
          <ShoppingBag className="w-8 h-8 text-white animate-pulse" />
        </div>
        <p className="text-sm font-bold text-[#0A3981]">Memuat Portal Vendor Shopee...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <>
        <Login onShowToast={showToast} />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  const tabTitles = {
    shopee: 'Manajemen Pembeli Shopee, Lisensi & Kunci HP',
    'new-order': 'Input Pesanan Shopee & Generator Kode Lisensi',
    templates: 'Link Download APK & Template Pesan Chat Shopee',
    shifts: 'Monitoring Shift Kasir Pembeli',
    users: 'Pengaturan Akun Super Admin',
    settings: 'Pengaturan Usaha & Server',
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] flex flex-col">
      {/* Top Header Navbar */}
      <Navbar activeTabTitle={tabTitles[activeTab] || 'Portal Vendor Shopee'} />

      {/* Main Body */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar */}
        <Sidebar activeTab={activeTab} onSelectTab={setActiveTab} />

        {/* Scrollable Content Area */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8">
          <div className="max-w-7xl mx-auto">
            {activeTab === 'shopee' && (
              <ShopeeBuyers
                onShowToast={showToast}
                onNavigateNewOrder={() => setActiveTab('new-order')}
              />
            )}
            {activeTab === 'new-order' && (
              <NewShopeeOrder
                onShowToast={showToast}
                onOrderCreated={() => setActiveTab('shopee')}
              />
            )}
            {activeTab === 'templates' && <ChatTemplates onShowToast={showToast} />}
            {activeTab === 'shifts' && <ActiveShifts onShowToast={showToast} />}
            {activeTab === 'users' && <UserManagement onShowToast={showToast} />}
            {activeTab === 'settings' && <StoreSettings onShowToast={showToast} />}
          </div>
        </main>
      </div>

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { AnimatePresence } from 'motion/react';
import { AppProvider, useApp } from './context/AppContext';
import { ToastContainer } from './components/ToastContainer';
import { AuthScreen } from './components/AuthScreen';
import { RoleHeader } from './components/RoleHeader';
import { MobileContainer } from './components/MobileContainer';
import { ProductCatalog } from './components/ClientView/ProductCatalog';
import { ClientOrdersHistory } from './components/ClientView/ClientOrdersHistory';
import { CartDrawer } from './components/ClientView/CartDrawer';
import { CartConflictModal } from './components/ClientView/CartConflictModal';
import { CheckoutModal } from './components/ClientView/CheckoutModal';
import { VendorDashboard } from './components/VendorView/VendorDashboard';
import { VendorRegisterModal } from './components/VendorView/VendorRegisterModal';
import { AdminDashboard } from './components/AdminView/AdminDashboard';
import { ClientProfile } from './components/ClientView/ClientProfile';
import { SplashScreen } from './components/Common/SplashScreen';
import { OfflineIndicator } from './components/Common/OfflineIndicator';
import {
  ExitAppModal,
  ExitModalPhase,
  isMobileDevice,
} from './components/Common/ExitAppModal';

const MainAppContent: React.FC = () => {
  const { currentUser, currentRole, setCurrentRole, logout, addToast } = useApp();

  // 3-second startup splash screen state
  const [showSplash, setShowSplash] = useState<boolean>(true);

  // Tab states per role
  const [clientTab, setClientTab] = useState<string>('home');
  const [vendorTab, setVendorTab] = useState<string>('products');
  const [adminTab, setAdminTab] = useState<string>('requests');

  // Modals state
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState<boolean>(false);
  const [isVendorRegisterOpen, setIsVendorRegisterOpen] = useState<boolean>(false);
  const [exitModalMode, setExitModalMode] = useState<
    'LOGOUT_AND_EXIT' | 'EXIT_ONLY' | null
  >(null);
  const [exitModalPhase, setExitModalPhase] =
    useState<ExitModalPhase>('CONFIRM');

  // AuthScreen back handler registration ref
  const authBackHandlerRef = useRef<(() => boolean) | null>(null);
  const registerAuthBackHandler = useCallback(
    (handler: (() => boolean) | null) => {
      authBackHandlerRef.current = handler;
    },
    []
  );

  // Track latest navigation state for mobile Back button / swipe-back handler
  const addToastRef = useRef(addToast);
  addToastRef.current = addToast;
  const navStateRef = useRef({
    currentUser,
    currentRole,
    clientTab,
    vendorTab,
    adminTab,
    isCartOpen,
    isCheckoutOpen,
    isVendorRegisterOpen,
    exitModalMode,
  });
  navStateRef.current = {
    currentUser,
    currentRole,
    clientTab,
    vendorTab,
    adminTab,
    isCartOpen,
    isCheckoutOpen,
    isVendorRegisterOpen,
    exitModalMode,
  };

  // Reset modals and tabs cleanly to home when user logs out
  const prevUserRef = useRef(currentUser);
  useEffect(() => {
    if (prevUserRef.current && !currentUser) {
      setIsCartOpen(false);
      setIsCheckoutOpen(false);
      setIsVendorRegisterOpen(false);
      setClientTab('home');
      setVendorTab('products');
      setAdminTab('requests');
    }
    prevUserRef.current = currentUser;
  }, [currentUser]);

  // Mobile hardware/gesture Back handler (prevents standalone PWA from closing immediately)
  const lastBackPressRef = useRef<number>(0);
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const pushGuard = () => {
      try {
        window.history.pushState({ homeSourceGuard: true }, '', window.location.href);
      } catch {
        // Ignore restricted history contexts
      }
    };

    if (!window.history.state?.homeSourceGuard) {
      pushGuard();
    }

    const handlePopState = () => {
      const s = navStateRef.current;

      // 1. Close top-most open modal/drawer first
      if (s.exitModalMode) {
        setExitModalMode(null);
        setExitModalPhase('CONFIRM');
        pushGuard();
        return;
      }
      if (s.isCheckoutOpen) {
        setIsCheckoutOpen(false);
        pushGuard();
        return;
      }
      if (s.isCartOpen) {
        setIsCartOpen(false);
        pushGuard();
        return;
      }
      if (s.isVendorRegisterOpen) {
        setIsVendorRegisterOpen(false);
        pushGuard();
        return;
      }

      // 2. When on AuthScreen, return from REGISTER/FORGOT_PASSWORD to LOGIN first
      if (!s.currentUser) {
        if (authBackHandlerRef.current?.()) {
          pushGuard();
          return;
        }
      } else {
        // 3. When logged in on a sub-tab, return to role's home/main screen
        if (s.currentRole === 'CLIENT' && s.clientTab !== 'home') {
          setClientTab('home');
          pushGuard();
          return;
        }
        if (s.currentRole === 'VENDOR' && s.vendorTab !== 'products') {
          setVendorTab('products');
          pushGuard();
          return;
        }
        if (s.currentRole === 'ADMIN' && s.adminTab !== 'requests') {
          setAdminTab('requests');
          pushGuard();
          return;
        }
      }

      // 4. Already on main/home screen: show exit confirmation modal on mobile
      if (isMobileDevice()) {
        setExitModalPhase('CONFIRM');
        setExitModalMode('EXIT_ONLY');
        pushGuard();
        return;
      }

      // Desktop fallback: require double-back within 2s
      const now = Date.now();
      if (now - lastBackPressRef.current < 2000) {
        window.history.back();
        return;
      }
      lastBackPressRef.current = now;
      addToastRef.current('info', 'الرجوع', 'اضغط زر الرجوع مرة أخرى للخروج من التطبيق');
      pushGuard();
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  if (showSplash) {
    return (
      <AnimatePresence mode="wait">
        <SplashScreen
          key="home-source-splash"
          durationMs={3000}
          onComplete={() => setShowSplash(false)}
        />
      </AnimatePresence>
    );
  }

  const handleLogoutClick = () => {
    if (isMobileDevice()) {
      setExitModalPhase('CONFIRM');
      setExitModalMode('LOGOUT_AND_EXIT');
    } else {
      logout();
    }
  };

  const exitModalElement = (
    <ExitAppModal
      isOpen={exitModalMode !== null}
      mode={exitModalMode || 'EXIT_ONLY'}
      phase={exitModalPhase}
      onPhaseChange={setExitModalPhase}
      onCancel={() => {
        setExitModalMode(null);
        setExitModalPhase('CONFIRM');
      }}
      onLogoutOnly={() => {
        setExitModalMode(null);
        setExitModalPhase('CONFIRM');
        logout();
      }}
      onConfirmClose={() => {
        if (exitModalMode === 'LOGOUT_AND_EXIT') {
          logout();
        }
      }}
      onReturnToApp={() => {
        setExitModalMode(null);
        setExitModalPhase('CONFIRM');
      }}
    />
  );

  // If user is not authenticated, present the authentication screen
  if (!currentUser) {
    return (
      <>
        <ToastContainer />
        <OfflineIndicator />
        <AuthScreen onRegisterBackHandler={registerAuthBackHandler} />
        {exitModalElement}
      </>
    );
  }

  // Active tab derived by current active role
  const activeTab =
    currentRole === 'CLIENT'
      ? clientTab
      : currentRole === 'VENDOR'
      ? vendorTab
      : adminTab;

  const setActiveTab = (tab: string) => {
    if (currentRole === 'CLIENT') setClientTab(tab);
    else if (currentRole === 'VENDOR') setVendorTab(tab);
    else setAdminTab(tab);
  };

  const renderRoleScreen = () => {
    if (currentRole === 'CLIENT') {
      if (clientTab === 'orders') {
        return <ClientOrdersHistory />;
      }
      if (clientTab === 'profile') {
        return <ClientProfile onBackToHome={() => setClientTab('home')} />;
      }
      return <ProductCatalog onOpenProfile={() => setClientTab('profile')} />;
    }

    if (currentRole === 'VENDOR') {
      return <VendorDashboard activeTab={vendorTab} />;
    }

    if (currentRole === 'ADMIN') {
      return (
        <AdminDashboard
          activeTab={adminTab}
          onTabChange={(tab) => setAdminTab(tab)}
        />
      );
    }

    return null;
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-amber-500 selection:text-slate-950 dir-rtl">
      {/* Toast Notifications */}
      <ToastContainer />
      <OfflineIndicator />

      {/* Top Bar with Role Switcher */}
      <RoleHeader
        onOpenCart={() => setIsCartOpen(true)}
        onOpenVendorRegister={() => setIsVendorRegisterOpen(true)}
        onOpenAdminPasswordResets={() => {
          setCurrentRole('ADMIN');
          setAdminTab('password-resets');
        }}
        onOpenAdminTheme={() => {
          setCurrentRole('ADMIN');
          setAdminTab('theme');
        }}
        onOpenClientProfile={() => {
          setCurrentRole('CLIENT');
          setClientTab('profile');
        }}
        onLogoutClick={handleLogoutClick}
      />

      {/* Mobile Frame Simulator or Fullscreen Container */}
      <MobileContainer
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenCart={() => setIsCartOpen(true)}
      >
        {renderRoleScreen()}
      </MobileContainer>

      {/* Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        onOpenCheckout={() => setIsCheckoutOpen(true)}
      />

      {/* Cart Single Vendor Conflict Modal (Triggered by Context) */}
      <CartConflictModal />

      {/* Checkout Modal */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        onSuccess={(orderId) => {
          setClientTab('orders');
        }}
      />

      {/* Vendor Registration / Resubmit Modal */}
      {isVendorRegisterOpen && (
        <VendorRegisterModal
          onClose={() => setIsVendorRegisterOpen(false)}
        />
      )}

      {/* Mobile Exit / Logout Closing Confirmation Modal */}
      {exitModalElement}
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainAppContent />
    </AppProvider>
  );
}

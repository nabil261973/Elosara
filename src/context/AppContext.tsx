import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import {
  UserRole,
  UserAccount,
  Vendor,
  Category,
  Product,
  CartItem,
  Order,
  Review,
  CartConflictInfo,
  OrderStatus,
  ProductStatus,
  PlatformSettings,
  ThemeSettings,
  PasswordResetRequest
} from '../types';
import {
  INITIAL_USERS,
  INITIAL_CATEGORIES,
  INITIAL_VENDORS,
  INITIAL_PRODUCTS,
  INITIAL_ORDERS,
  INITIAL_REVIEWS,
  INITIAL_PLATFORM_SETTINGS
} from '../data/mockData';
import { calculateDistanceKm } from '../components/Common/LocationMap';
import {
  checkPhoneDuplication,
  isValidPhoneNumber,
  normalizePhoneNumber,
  DuplicatePhoneCheckOptions,
  DuplicatePhoneResult
} from '../utils/phoneUtils';
import {
  applyThemeToDom,
  DEFAULT_THEME,
  calculateHoverColor,
  calculateLightColor
} from '../utils/themeUtils';
import { evaluatePasswordStrength } from '../utils/passwordUtils';

interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message?: string;
}

interface RegisterUserParams {
  name: string;
  username: string;
  password: string;
  role: UserRole;
  phone?: string;
  city?: string;
  address?: string;
  lat?: number;
  lng?: number;
  vendorData?: {
    storeName: string;
    ownerName: string;
    nationalIdOrCR: string;
    bankIban: string;
    description: string;
    address?: string;
    lat?: number;
    lng?: number;
    commissionRate?: number;
  };
}

interface AppContextType {
  // Authentication & Current User State
  currentUser: UserAccount | null;
  users: UserAccount[];
  login: (username: string, password: string) => { success: boolean; message?: string };
  logout: () => void;
  registerUser: (data: RegisterUserParams) => { success: boolean; message?: string; user?: UserAccount };
  checkPhoneDuplicate: (
    candidatePhone: string,
    options?: DuplicatePhoneCheckOptions
  ) => DuplicatePhoneResult;
  updateUserProfile: (
    data: Partial<Pick<UserAccount, 'name' | 'phone' | 'city' | 'address' | 'lat' | 'lng' | 'password' | 'paymentInfo'>>
  ) => Promise<{ success: boolean; message?: string }>;

  // Current Role & User Simulation
  currentRole: UserRole;
  setCurrentRole: (role: UserRole) => void;
  activeVendorId: string;
  setActiveVendorId: (id: string) => void;
  activeVendor: Vendor | undefined;
  isMobileSimulator: boolean;
  setIsMobileSimulator: (val: boolean) => void;

  // Platform Settings & Financial Configurations
  platformSettings: PlatformSettings;
  updatePlatformSettings: (settings: Partial<PlatformSettings>) => void;
  updateVendorCommission: (vendorId: string, commissionRate: number) => void;
  updateTheme: (theme: Partial<ThemeSettings>) => void;
  resetTheme: () => void;

  // Data Scope & Isolation Getters
  getClientOrders: () => Order[];
  getVendorOrders: () => Order[];
  getVendorProducts: () => Product[];

  // Global Data
  vendors: Vendor[];
  categories: Category[];
  products: Product[];
  orders: Order[];
  reviews: Review[];

  // Cart State & Single Vendor Enforcement
  cartItems: CartItem[];
  cartVendorId: string | null;
  cartVendorName: string | null;
  cartConflictInfo: CartConflictInfo | null;
  addToCart: (product: Product, quantity?: number) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  confirmSwitchVendorAndAddToCart: () => void;
  dismissCartConflict: () => void;

  // Client Operations
  getVisibleProductsForClient: () => Product[];
  checkoutCart: (
    deliveryAddress: string,
    paymentMethod: 'CARD' | 'MADA' | 'APPLE_PAY' | 'CASH',
    notes?: string,
    clientName?: string,
    clientPhone?: string,
    clientLat?: number,
    clientLng?: number,
    giftDetails?: {
      isGift: boolean;
      recipientName?: string;
      recipientPhone?: string;
      giftMessage?: string;
    },
    paymentSummary?: string
  ) => Order | null;
  addReview: (productId: string, rating: number, comment: string, clientName: string) => void;

  // Vendor Operations
  registerVendor: (data: Omit<Vendor, 'id' | 'status' | 'submittedAt' | 'rating' | 'totalSalesCount'>) => Vendor;
  resubmitVendorApplication: (vendorId: string, updatedData: Partial<Vendor>) => void;
  updateVendorLocation: (vendorId: string, address: string, lat: number, lng: number) => void;
  addProduct: (data: Omit<Product, 'id' | 'createdAt' | 'rating' | 'reviewCount'>) => boolean;
  updateProduct: (productId: string, data: Partial<Product>) => void;
  toggleProductStatus: (productId: string) => void;
  deleteProduct: (productId: string) => void;
  updateOrderStatusByVendor: (orderId: string, newStatus: OrderStatus) => void;

  // Admin Operations
  approveVendor: (vendorId: string) => void;
  rejectVendor: (vendorId: string, rejectionReason: string) => void;
  updateVendorByAdmin: (vendorId: string, updatedData: Partial<Vendor>) => void;
  toggleVendorVisibility: (vendorId: string) => void;
  toggleVendorContactVisibility: (vendorId: string) => void;
  suspendVendor: (vendorId: string, reason?: string) => void;
  reactivateVendor: (vendorId: string) => void;
  addCategory: (data: Omit<Category, 'id'>) => void;
  updateCategory: (id: string, data: Partial<Category>) => void;
  deleteCategory: (id: string) => void;

  // Database & Live Sync
  dbStatus: 'connected' | 'connecting' | 'error';
  isSyncing: boolean;
  refetchState: () => Promise<void>;

  // Password Reset System (Forgot Password)
  passwordResetRequests: PasswordResetRequest[];
  pendingPasswordResetsCount: number;
  submitPasswordResetRequest: (params: { usernameOrPhone: string; userNote?: string }) => Promise<{ success: boolean; message: string }>;
  resolvePasswordResetRequest: (params: { requestId: string; action: 'APPROVE' | 'REJECT'; newPassword?: string; adminNotes?: string }) => Promise<{ success: boolean; message: string }>;
  adminResetUserPassword: (params: { userId: string; newPassword: string }) => Promise<{ success: boolean; message: string }>;
  verifyUserForReset: (usernameOrPhone: string) => Promise<{ success: boolean; user?: UserAccount; message?: string }>;
  resetPasswordWithPhone: (params: { usernameOrPhone: string; newPassword: string; targetPhone?: string }) => Promise<{ success: boolean; message: string; phone?: string; smsMessage?: string; newPassword?: string; user?: UserAccount }>;

  // Toast System
  toasts: ToastMessage[];
  addToast: (type: ToastMessage['type'], title: string, message?: string) => void;
  removeToast: (id: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Users state
  const [users, setUsers] = useState<UserAccount[]>(() => {
    const saved = localStorage.getItem('app_users');
    return saved ? JSON.parse(saved) : INITIAL_USERS;
  });

  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => {
    const saved = localStorage.getItem('app_current_user');
    return saved ? JSON.parse(saved) : null;
  });

  // Role & active vendor state synced with currentUser
  const [currentRole, setCurrentRole] = useState<UserRole>(() => {
    if (currentUser) return currentUser.role;
    return 'CLIENT';
  });

  const [activeVendorId, setActiveVendorId] = useState<string>(() => {
    if (currentUser?.vendorId) return currentUser.vendorId;
    return 'vendor-1';
  });

  const [isMobileSimulator, setIsMobileSimulatorState] = useState<boolean>(() => {
    const saved = localStorage.getItem('app_mobile_simulator');
    return saved !== null ? JSON.parse(saved) : false; // الافتراضي هو العرض الكامل بدون إطار، أو حسب اختيار المستخدم
  });

  const setIsMobileSimulator = (val: boolean) => {
    setIsMobileSimulatorState(val);
    localStorage.setItem('app_mobile_simulator', JSON.stringify(val));
  };

  // Platform settings state (Taxes, Default Delivery Fee, Commission)
  const [platformSettings, setPlatformSettings] = useState<PlatformSettings>(() => {
    const saved = localStorage.getItem('app_platform_settings');
    return saved ? JSON.parse(saved) : INITIAL_PLATFORM_SETTINGS;
  });

  useEffect(() => {
    localStorage.setItem('app_platform_settings', JSON.stringify(platformSettings));
    const activeTheme = platformSettings.theme || DEFAULT_THEME;
    applyThemeToDom(activeTheme);
  }, [platformSettings]);

  const [vendors, setVendors] = useState<Vendor[]>(() => {
    const saved = localStorage.getItem('app_vendors');
    return saved ? JSON.parse(saved) : INITIAL_VENDORS;
  });

  const [categories, setCategories] = useState<Category[]>(() => {
    const saved = localStorage.getItem('app_categories');
    return saved ? JSON.parse(saved) : INITIAL_CATEGORIES;
  });

  useEffect(() => {
    localStorage.setItem('app_categories', JSON.stringify(categories));
  }, [categories]);

  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('app_products');
    return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('app_orders');
    return saved ? JSON.parse(saved) : INITIAL_ORDERS;
  });

  const [reviews, setReviews] = useState<Review[]>(() => {
    const saved = localStorage.getItem('app_reviews');
    return saved ? JSON.parse(saved) : INITIAL_REVIEWS;
  });

  // Cart State
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('app_cart_items');
    return saved ? JSON.parse(saved) : [];
  });
  const [cartVendorId, setCartVendorId] = useState<string | null>(() => {
    const saved = localStorage.getItem('app_cart_vendor_id');
    return saved ? JSON.parse(saved) : null;
  });
  const [cartVendorName, setCartVendorName] = useState<string | null>(() => {
    const saved = localStorage.getItem('app_cart_vendor_name');
    return saved ? JSON.parse(saved) : null;
  });

  const [cartConflictInfo, setCartConflictInfo] = useState<CartConflictInfo | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [passwordResetRequests, setPasswordResetRequests] = useState<PasswordResetRequest[]>([]);
  const isHydratedFromDb = useRef<boolean>(false);
  const [dbStatus, setDbStatus] = useState<'connected' | 'connecting' | 'error'>('connecting');
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const lastVersionRef = useRef<number>(0);
  const consecutiveFailuresRef = useRef<number>(0);
  const pollTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pollingPausedRef = useRef<boolean>(false);
  const isFetchingStateRef = useRef<boolean>(false);
  const isMountedRef = useRef<boolean>(true);

  const POLL_INTERVAL_MS = 3500;
  const POLL_MAX_BACKOFF_MS = 60000;
  const MAX_CONSECUTIVE_FAILURES = 5;

  const clearPollTimer = () => {
    if (pollTimeoutRef.current) {
      clearTimeout(pollTimeoutRef.current);
      pollTimeoutRef.current = null;
    }
  };

  const registerSyncFailure = () => {
    consecutiveFailuresRef.current += 1;
    if (consecutiveFailuresRef.current >= MAX_CONSECUTIVE_FAILURES) {
      pollingPausedRef.current = true;
      clearPollTimer();
    }
  };

  // Fetch full state from PostgreSQL and sync local state
  const fetchStateFromDb = async (silent = false): Promise<boolean> => {
    if (isFetchingStateRef.current) return false;
    isFetchingStateRef.current = true;
    try {
      if (!silent) setIsSyncing(true);
      const res = await fetch('/api/state');
      if (!res.ok) {
        const err = new Error(`Failed to fetch state (${res.status})`);
        throw err;
      }
      const data = await res.json();
      if (!data) return false;

      if (data.version) lastVersionRef.current = data.version;

      if (Array.isArray(data.users) && data.users.length > 0) {
        setUsers(data.users);
        localStorage.setItem('app_users', JSON.stringify(data.users));
      }
      if (Array.isArray(data.vendors) && data.vendors.length > 0) {
        setVendors(data.vendors);
        localStorage.setItem('app_vendors', JSON.stringify(data.vendors));
      }
      if (Array.isArray(data.categories) && data.categories.length > 0) {
        setCategories(data.categories);
        localStorage.setItem('app_categories', JSON.stringify(data.categories));
      }
      if (Array.isArray(data.products) && data.products.length > 0) {
        setProducts(data.products);
        localStorage.setItem('app_products', JSON.stringify(data.products));
      }
      if (Array.isArray(data.orders)) {
        setOrders(data.orders);
        localStorage.setItem('app_orders', JSON.stringify(data.orders));
      }
      if (Array.isArray(data.reviews)) {
        setReviews(data.reviews);
        localStorage.setItem('app_reviews', JSON.stringify(data.reviews));
      }
      if (data.platformSettings) {
        setPlatformSettings(data.platformSettings);
        localStorage.setItem('app_platform_settings', JSON.stringify(data.platformSettings));
      }
      if (Array.isArray(data.passwordResetRequests)) {
        setPasswordResetRequests(data.passwordResetRequests);
      }

      consecutiveFailuresRef.current = 0;
      pollingPausedRef.current = false;
      setDbStatus('connected');
      isHydratedFromDb.current = true;
      return true;
    } catch (err) {
      registerSyncFailure();
      console.warn(
        `API sync warn (${consecutiveFailuresRef.current}/${MAX_CONSECUTIVE_FAILURES}):`,
        err
      );
      setDbStatus('error');
      return false;
    } finally {
      isFetchingStateRef.current = false;
      setIsSyncing(false);
    }
  };

  const scheduleNextPoll = () => {
    clearPollTimer();
    if (!isMountedRef.current || pollingPausedRef.current) return;

    const failures = consecutiveFailuresRef.current;
    const delay =
      failures === 0
        ? POLL_INTERVAL_MS
        : Math.min(POLL_INTERVAL_MS * Math.pow(2, failures), POLL_MAX_BACKOFF_MS);

    pollTimeoutRef.current = setTimeout(async () => {
      if (!isMountedRef.current || pollingPausedRef.current) return;
      try {
        const res = await fetch('/api/version');
        if (!res.ok) {
          registerSyncFailure();
          if (res.status >= 500) {
            setDbStatus('error');
          }
          scheduleNextPoll();
          return;
        }
        const vData = await res.json();
        consecutiveFailuresRef.current = 0;
        if (vData?.version && vData.version !== lastVersionRef.current) {
          lastVersionRef.current = vData.version;
          await fetchStateFromDb(true);
        }
      } catch {
        registerSyncFailure();
      }
      scheduleNextPoll();
    }, delay);
  };

  const refetchState = async () => {
    consecutiveFailuresRef.current = 0;
    pollingPausedRef.current = false;
    clearPollTimer();
    const ok = await fetchStateFromDb(false);
    if (ok && isMountedRef.current) {
      scheduleNextPoll();
    }
  };

  // Real-time synchronization across devices (Polling with exponential backoff + Window Focus)
  useEffect(() => {
    isMountedRef.current = true;

    // 1. Initial hydration on mount, then start adaptive polling loop
    fetchStateFromDb(false).finally(() => {
      if (isMountedRef.current && !pollingPausedRef.current) {
        scheduleNextPoll();
      }
    });

    // 2. Auto-refresh when tab gains focus (only when polling is healthy and active)
    const handleVisibilityOrFocus = () => {
      if (
        document.visibilityState === 'visible' &&
        !pollingPausedRef.current &&
        consecutiveFailuresRef.current === 0
      ) {
        fetchStateFromDb(true);
      }
    };

    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);

    return () => {
      isMountedRef.current = false;
      clearPollTimer();
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
    };
  }, []);

  // Sync current user to LocalStorage & enforce strict vendor isolation
  useEffect(() => {
    localStorage.setItem('app_current_user', JSON.stringify(currentUser));
    if (currentUser?.role === 'VENDOR' && currentUser.vendorId) {
      setActiveVendorId(currentUser.vendorId);
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('app_cart_items', JSON.stringify(cartItems));
    localStorage.setItem('app_cart_vendor_id', JSON.stringify(cartVendorId));
    localStorage.setItem('app_cart_vendor_name', JSON.stringify(cartVendorName));
  }, [cartItems, cartVendorId, cartVendorName]);

  const addToast = (type: ToastMessage['type'], title: string, message?: string) => {
    const id = Date.now().toString() + Math.random().toString().slice(2, 5);
    setToasts((prev) => [...prev, { id, type, title, message }]);
    setTimeout(() => {
      removeToast(id);
    }, 4500);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Login handler
  const login = (username: string, password: string) => {
    const cleanUsername = username.trim();
    const cleanPassword = password.trim();

    if (!cleanUsername || !cleanPassword) {
      return { success: false, message: 'يرجى كتابة اسم المستخدم وكلمة المرور' };
    }

    const user = users.find(
      (u) => u.username.toLowerCase() === cleanUsername.toLowerCase()
    );

    if (!user) {
      return { success: false, message: 'اسم المستخدم غير موجود بالنظام' };
    }

    if (user.password !== password) {
      return { success: false, message: 'كلمة المرور غير صحيحة' };
    }

    setCurrentUser(user);
    setCurrentRole(user.role);

    if (user.role === 'VENDOR' && user.vendorId) {
      setActiveVendorId(user.vendorId);
    }

    addToast(
      'success',
      `أهلاً بك، ${user.name} 👋`,
      `تم تسجيل الدخول بنجاح بصلاحيات: ${
        user.role === 'ADMIN' ? 'المدير العام' : user.role === 'VENDOR' ? 'مورد (أسرة منتجة)' : 'عميل'
      }`
    );

    return { success: true };
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('app_current_user');
    addToast('info', 'تم تسجيل الخروج', 'نتطلع لرؤيتك قريباً');
  };

  const checkPhoneDuplicate = (
    candidatePhone: string,
    options?: DuplicatePhoneCheckOptions
  ): DuplicatePhoneResult => {
    return checkPhoneDuplication(candidatePhone, users, vendors, options);
  };

  const registerUser = (data: RegisterUserParams) => {
    const existing = users.find(
      (u) => u.username.toLowerCase() === data.username.toLowerCase().trim()
    );

    if (existing) {
      return { success: false, message: 'اسم المستخدم محجوز مسبقاً، يرجى اختيار اسم آخر' };
    }

    const strength = evaluatePasswordStrength(data.password?.trim() || '');
    if (!strength.isValid) {
      return {
        success: false,
        message: strength.errorMessage || 'يرجى اختيار كلمة مرور قوية.'
      };
    }

    // Phone Validation & Duplication Check for Client and Vendor
    if (!data.phone || !data.phone.trim()) {
      return { success: false, message: 'رقم الجوال مطلوب لإنشاء الحساب' };
    }

    if (!isValidPhoneNumber(data.phone.trim())) {
      return {
        success: false,
        message: 'رقم الجوال غير صالح، يرجى كتابة رقم صحيح يتكون من 9 إلى 12 رقماً (مثال: 0512345678)'
      };
    }

    const phoneDup = checkPhoneDuplication(data.phone.trim(), users, vendors, {
      context: 'REGISTER_USER'
    });

    if (phoneDup.isDuplicate) {
      return {
        success: false,
        message: phoneDup.message || 'رقم الجوال مسجل مسبقاً في النظام. يرجى استخدام رقم جوال آخر.'
      };
    }

    let createdVendorId: string | undefined = undefined;

    // If registering as a Vendor, create Vendor store application
    if (data.role === 'VENDOR' && data.vendorData) {
      createdVendorId = `vendor-${Date.now()}`;
      const newVendor: Vendor = {
        id: createdVendorId,
        name: data.vendorData.storeName,
        ownerName: data.vendorData.ownerName,
        phone: data.phone.trim(),
        nationalIdOrCR: data.vendorData.nationalIdOrCR,
        city: data.city || 'الرياض',
        categoryIds: ['cat-1'],
        description: data.vendorData.description,
        logo: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=300&q=80',
        banner: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80',
        status: 'PENDING',
        submittedAt: new Date().toISOString(),
        bankAccount: {
          bankName: 'مصرف الراجحي',
          iban: data.vendorData.bankIban || 'SA0000000000000000000000',
          accountHolder: data.vendorData.ownerName
        },
        rating: 0,
        totalSalesCount: 0
      };

      setVendors((prev) => [...prev, newVendor]);

      // Direct persist new vendor to database with status PENDING
      fetch('/api/vendors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newVendor),
      }).catch(console.error);
    }

    const newUser: UserAccount = {
      id: `user-${Date.now()}`,
      username: data.username.trim(),
      password: data.password.trim(),
      name: data.name.trim(),
      role: data.role,
      vendorId: createdVendorId,
      phone: data.phone.trim(),
      city: data.city,
      address: data.address,
      createdAt: new Date().toISOString()
    };

    setUsers((prev) => [...prev, newUser]);
    setCurrentUser(newUser);
    setCurrentRole(newUser.role);

    // Direct persist new user account to database
    fetch('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newUser),
    }).catch(console.error);

    if (createdVendorId) {
      setActiveVendorId(createdVendorId);
    }

    return { success: true, user: newUser };
  };

  const updateUserProfile = async (
    data: Partial<Pick<UserAccount, 'name' | 'phone' | 'city' | 'address' | 'lat' | 'lng' | 'password' | 'paymentInfo'>>
  ): Promise<{ success: boolean; message?: string }> => {
    if (!currentUser) {
      return { success: false, message: 'يرجى تسجيل الدخول أولاً للتمكن من تعديل البيانات' };
    }

    if (data.name !== undefined && !data.name.trim()) {
      return { success: false, message: 'الاسم الكامل مطلوب ولا يمكن تركه فارغاً' };
    }

    if (data.phone !== undefined) {
      const cleanPhone = data.phone.trim();
      if (!cleanPhone) {
        return { success: false, message: 'رقم الجوال مطلوب لتسهيل التواصل واستلام الطلبات' };
      }
      if (!isValidPhoneNumber(cleanPhone)) {
        return {
          success: false,
          message: 'رقم الجوال غير صالح، يرجى كتابة رقم صحيح يتكون من 9 إلى 12 رقماً (مثال: 0512345678)'
        };
      }

      const dupCheck = checkPhoneDuplication(cleanPhone, users, vendors, {
        excludeUserId: currentUser.id,
        context: 'UPDATE_USER'
      });

      if (dupCheck.isDuplicate) {
        return {
          success: false,
          message: dupCheck.message || 'رقم الجوال مسجل مسبقاً لحساب آخر، يرجى استخدام رقم آخر.'
        };
      }
    }

    if (data.password !== undefined && data.password.trim() !== '') {
      const strength = evaluatePasswordStrength(data.password.trim());
      if (!strength.isValid) {
        return {
          success: false,
          message: strength.errorMessage || 'كلمة المرور يجب أن تكون قوية.'
        };
      }
    }

    const updatedUser: UserAccount = {
      ...currentUser,
      name: data.name !== undefined ? data.name.trim() : currentUser.name,
      phone: data.phone !== undefined ? data.phone.trim() : currentUser.phone,
      city: data.city !== undefined ? data.city : currentUser.city,
      address: data.address !== undefined ? data.address.trim() : currentUser.address,
      lat: data.lat !== undefined ? data.lat : currentUser.lat,
      lng: data.lng !== undefined ? data.lng : currentUser.lng,
      paymentInfo: data.paymentInfo !== undefined ? data.paymentInfo : currentUser.paymentInfo,
      password: data.password && data.password.trim() !== '' ? data.password : currentUser.password,
    };

    setCurrentUser(updatedUser);
    setUsers((prev) => prev.map((u) => (u.id === updatedUser.id ? updatedUser : u)));
    localStorage.setItem('app_current_user', JSON.stringify(updatedUser));
    localStorage.setItem(
      'app_users',
      JSON.stringify(users.map((u) => (u.id === updatedUser.id ? updatedUser : u)))
    );

    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedUser),
      });
      const resJson = await res.json().catch(() => null);
      if (!res.ok) {
        addToast('error', 'تنبيه في الخادم', resJson?.message || 'تعذر حفظ البيانات بالخادم');
        return { success: false, message: resJson?.message || 'فشل الحفظ في قاعدة البيانات' };
      }
    } catch (err: any) {
      console.warn('Backend sync error:', err);
    }

    addToast('success', 'تم حفظ التعديلات بنجاح ✨', 'تم تحديث معلومات ملفك الشخصي وعنوان التوصيل');
    return { success: true };
  };

  // DATA ISOLATION GETTERS & ACCESS CONTROL
  const effectiveVendorId =
    currentUser?.role === 'VENDOR' && currentUser.vendorId
      ? currentUser.vendorId
      : activeVendorId;

  const activeVendor =
    vendors.find((v) => v.id === effectiveVendorId) ||
    vendors.find((v) => v.id === activeVendorId) ||
    vendors[0];

  const handleSetActiveVendorId = (newVendorId: string) => {
    // A vendor can NEVER switch to another vendor's store
    if (currentUser?.role === 'VENDOR' && currentUser.vendorId) {
      if (currentUser.vendorId !== newVendorId) {
        addToast(
          'error',
          'محاولة غير مصرح بها ⛔',
          'لا تملك صلاحية استعراض أو التبديل لمتجر مورد آخر.'
        );
        return;
      }
    }
    setActiveVendorId(newVendorId);
  };

  // Client Orders: If client logged in, only return their orders
  const getClientOrders = (): Order[] => {
    if (!currentUser) return [];
    if (currentUser.role === 'ADMIN') return orders;
    return orders.filter((o) => o.clientId === currentUser.id || o.clientName === currentUser.name);
  };

  // Vendor Orders: Strictly return orders placed to their store only
  const getVendorOrders = (): Order[] => {
    if (!currentUser) return [];
    if (currentUser.role === 'ADMIN') return orders;
    const vId = effectiveVendorId;
    return orders.filter((o) => o.vendorId === vId);
  };

  // Vendor Products: Strictly products belonging to this vendor only
  const getVendorProducts = (): Product[] => {
    const vId = effectiveVendorId;
    return products.filter((p) => p.vendorId === vId);
  };

  // Filter products visible to Clients: Must be ACTIVE product AND Vendor must be APPROVED and NOT hidden or suspended!
  const getVisibleProductsForClient = (): Product[] => {
    return products.filter((p) => {
      if (p.status !== 'ACTIVE') return false;
      const vendor = vendors.find((v) => v.id === p.vendorId);
      return vendor && vendor.status === 'APPROVED' && !vendor.isHidden;
    });
  };

  // CART LOGIC - Single Vendor Restriction
  const addToCart = (product: Product, quantity = 1) => {
    if (!cartVendorId || cartItems.length === 0 || cartVendorId === product.vendorId) {
      setCartVendorId(product.vendorId);
      setCartVendorName(product.vendorName);

      setCartItems((prev) => {
        const existingIndex = prev.findIndex((item) => item.product.id === product.id);
        if (existingIndex > -1) {
          const updated = [...prev];
          updated[existingIndex].quantity += quantity;
          return updated;
        } else {
          return [...prev, { product, quantity }];
        }
      });

      addToast(
        'success',
        'تمت الإضافة للسلة',
        `تمت إضافة "${product.name}" من ${product.vendorName}`
      );
    } else {
      setCartConflictInfo({
        existingVendorId: cartVendorId,
        existingVendorName: cartVendorName || 'أسرة أخرى',
        newProduct: product,
        newQuantity: quantity
      });
    }
  };

  const confirmSwitchVendorAndAddToCart = () => {
    if (!cartConflictInfo) return;
    const { newProduct, newQuantity } = cartConflictInfo;

    setCartItems([{ product: newProduct, quantity: newQuantity }]);
    setCartVendorId(newProduct.vendorId);
    setCartVendorName(newProduct.vendorName);
    setCartConflictInfo(null);

    addToast(
      'info',
      'تم تغيير الأسرة المنتجة',
      `تم إفراغ السلة السابقة وبدء سلة جديدة لـ "${newProduct.vendorName}"`
    );
  };

  const dismissCartConflict = () => {
    setCartConflictInfo(null);
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCartItems((prev) =>
      prev.map((item) => (item.product.id === productId ? { ...item, quantity } : item))
    );
  };

  const removeFromCart = (productId: string) => {
    setCartItems((prev) => {
      const updated = prev.filter((item) => item.product.id !== productId);
      if (updated.length === 0) {
        setCartVendorId(null);
        setCartVendorName(null);
      }
      return updated;
    });
  };

  const clearCart = () => {
    setCartItems([]);
    setCartVendorId(null);
    setCartVendorName(null);
  };

  // Checkout Flow
  const checkoutCart = (
    deliveryAddress: string,
    paymentMethod: 'CARD' | 'MADA' | 'APPLE_PAY' | 'CASH',
    notes?: string,
    clientName = currentUser?.name || 'عميل المنصة',
    clientPhone = currentUser?.phone || '0500000000',
    clientLat = 24.8100,
    clientLng = 46.6500,
    giftDetails?: {
      isGift: boolean;
      recipientName?: string;
      recipientPhone?: string;
      giftMessage?: string;
    },
    paymentSummary?: string
  ): Order | null => {
    if (cartItems.length === 0 || !cartVendorId) {
      addToast('error', 'السلة فارغة', 'يرجى إضافة منتجات للسلة أولاً');
      return null;
    }

    const vendor = vendors.find((v) => v.id === cartVendorId);
    const vendorLat = vendor?.lat || 24.7950;
    const vendorLng = vendor?.lng || 46.6250;
    const vendorAddress = vendor?.address || `${vendor?.city || 'الرياض'} - المقر الرئيسي للأسرة`;
    const commissionRate = vendor?.commissionRate ?? platformSettings.defaultCommissionRate;

    // Subtotal product prices
    const subtotalAmount = cartItems.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    );

    // Calculate Tax Amount (VAT 15%)
    const taxRate = platformSettings.taxPercentage;
    const taxAmount = Math.round(((subtotalAmount * taxRate) / 100) * 100) / 100;

    // Calculate distance & dynamic delivery fee
    const distanceKm = calculateDistanceKm(vendorLat, vendorLng, clientLat, clientLng);
    const extraKm = Math.max(0, distanceKm - 3);
    const dynamicDeliveryFee = Math.round(
      platformSettings.defaultDeliveryFee + extraKm * platformSettings.baseDeliveryFeeKm
    );

    // Platform Commission
    const commissionAmount = Math.round(((subtotalAmount * commissionRate) / 100) * 100) / 100;

    // Grand Total (Products + Tax + Delivery)
    const grandTotal = Math.round((subtotalAmount + taxAmount + dynamicDeliveryFee) * 100) / 100;

    // Estimated preparation & delivery time
    const maxPrepTime = Math.max(...cartItems.map((ci) => ci.product.prepTimeMinutes || 15));
    const travelTime = Math.max(8, Math.round(distanceKm * 2.5));
    const estimatedDeliveryMinutes = maxPrepTime + travelTime;

    const newOrder: Order = {
      id: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
      clientId: currentUser?.id || 'client-user',
      clientName,
      clientPhone,
      vendorId: cartVendorId,
      vendorName: cartVendorName || 'الأسرة المنتجة',
      vendorAddress,
      vendorLat,
      vendorLng,
      items: cartItems.map((ci) => ({
        productId: ci.product.id,
        productName: ci.product.name,
        price: ci.product.price,
        quantity: ci.quantity,
        unit: ci.product.unit
      })),
      subtotalAmount,
      taxRate,
      taxAmount,
      deliveryFee: dynamicDeliveryFee,
      commissionRate,
      commissionAmount,
      grandTotal,
      deliveryAddress,
      clientLat,
      clientLng,
      distanceKm,
      estimatedDeliveryMinutes,
      driverLat: vendorLat,
      driverLng: vendorLng,
      paymentMethod,
      paymentSummary,
      isGift: giftDetails?.isGift || false,
      recipientName: giftDetails?.isGift ? giftDetails.recipientName : undefined,
      recipientPhone: giftDetails?.isGift ? giftDetails.recipientPhone : undefined,
      giftMessage: giftDetails?.isGift ? giftDetails.giftMessage : undefined,
      status: 'PENDING',
      notes,
      createdAt: new Date().toISOString()
    };

    setOrders((prev) => [newOrder, ...prev]);

    setVendors((prev) =>
      prev.map((v) =>
        v.id === cartVendorId
          ? { ...v, totalSalesCount: v.totalSalesCount + cartItems.length }
          : v
      )
    );

    clearCart();
    addToast('success', 'تم إرسال الطلب بنجاح! 🎉', `رقم الطلب: ${newOrder.id} للأسرة: ${newOrder.vendorName}`);

    // Direct API call
    fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newOrder),
    }).catch(console.error);

    return newOrder;
  };

  const updatePlatformSettings = (newSettings: Partial<PlatformSettings>) => {
    const updated = { ...platformSettings, ...newSettings };
    setPlatformSettings(updated);
    fetch('/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updated),
    }).catch(console.error);
    addToast('success', 'تم حفظ إعدادات المنصة', 'تم تحديث قيمة الضريبة ورسوم التوصيل والعمولة بنجاح.');
  };

  const updateVendorCommission = (vendorId: string, commissionRate: number) => {
    const vendor = vendors.find((v) => v.id === vendorId);
    if (vendor) {
      const updated = { ...vendor, commissionRate };
      setVendors((prev) =>
        prev.map((v) => (v.id === vendorId ? updated : v))
      );
      fetch('/api/vendors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated),
      }).catch(console.error);
    }
    addToast('success', 'تحديث نسبة العمولة', `تم تحديد نسبة عمولة المنصة للمورد بـ ${commissionRate}%`);
  };

  const updateTheme = (newTheme: Partial<ThemeSettings>) => {
    const currentTheme = platformSettings.theme || DEFAULT_THEME;
    const mergedTheme: ThemeSettings = {
      ...currentTheme,
      ...newTheme,
      primaryHoverColor:
        newTheme.primaryHoverColor ||
        (newTheme.primaryColor ? calculateHoverColor(newTheme.primaryColor) : currentTheme.primaryHoverColor),
      primaryLightColor:
        newTheme.primaryLightColor ||
        (newTheme.primaryColor ? calculateLightColor(newTheme.primaryColor, 0.15) : currentTheme.primaryLightColor)
    };
    const updated: PlatformSettings = { ...platformSettings, theme: mergedTheme };
    setPlatformSettings(updated);
    applyThemeToDom(mergedTheme);
    fetch('/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updated),
    }).catch(console.error);
    addToast('success', 'تم حفظ وتطبيق ألوان التطبيق 🎨', 'تم تحديث هوية المنصة وتطبيقها فورياً على جميع الشاشات.');
  };

  const resetTheme = () => {
    const updated: PlatformSettings = { ...platformSettings, theme: DEFAULT_THEME };
    setPlatformSettings(updated);
    applyThemeToDom(DEFAULT_THEME);
    fetch('/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updated),
    }).catch(console.error);
    addToast('info', 'تم استعادة الألوان الافتراضية', 'تمت استعادة هوية الذهب النجدي الأصيل بنجاح.');
  };

  const updateVendorLocation = (vendorId: string, address: string, lat: number, lng: number) => {
    const vendor = vendors.find((v) => v.id === vendorId);
    if (vendor) {
      const updated = { ...vendor, address, lat, lng };
      setVendors((prev) =>
        prev.map((v) => (v.id === vendorId ? updated : v))
      );
      fetch('/api/vendors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated),
      }).catch(console.error);
    }
    addToast('success', 'تحديث عنوان المتجر', 'تم حفظ الموقع الجغرافي والعنوان بنجاح');
  };

  const addReview = (
    productId: string,
    rating: number,
    comment: string,
    clientName: string
  ) => {
    const newRev: Review = {
      id: `rev-${Date.now()}`,
      productId,
      clientName: currentUser?.name || clientName,
      rating,
      comment,
      createdAt: new Date().toISOString()
    };

    setReviews((prev) => [newRev, ...prev]);

    setProducts((prev) =>
      prev.map((p) => {
        if (p.id === productId) {
          const prodReviews = [...reviews.filter((r) => r.productId === productId), newRev];
          const avg =
            prodReviews.reduce((sum, r) => sum + r.rating, 0) / prodReviews.length;
          return {
            ...p,
            rating: Number(avg.toFixed(1)),
            reviewCount: prodReviews.length
          };
        }
        return p;
      })
    );

    fetch('/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newRev),
    }).catch(console.error);

    addToast('success', 'شكراً لتقييمك', 'تم نشر تقييمك للمنتج بنجاح');
  };

  // VENDOR OPERATIONS
  const registerVendor = (
    data: Omit<Vendor, 'id' | 'status' | 'submittedAt' | 'rating' | 'totalSalesCount'>
  ): Vendor => {
    // Phone validation and duplicate check
    if (!data.phone || !data.phone.trim()) {
      addToast('error', 'رقم الجوال مطلوب', 'يرجى إدخال رقم جوال للتواصل مع المتجر');
      return null as any;
    }

    if (!isValidPhoneNumber(data.phone.trim())) {
      addToast('error', 'رقم جوال غير صالح', 'يرجى إدخال رقم جوال صحيح يتكون من 9 إلى 12 رقماً');
      return null as any;
    }

    const phoneDup = checkPhoneDuplication(data.phone.trim(), users, vendors, {
      excludeUserId: currentUser?.id,
      context: 'REGISTER_VENDOR'
    });

    if (phoneDup.isDuplicate) {
      addToast(
        'error',
        'رقم الجوال مسجل مسبقاً ⛔',
        phoneDup.message || 'لا يمكن تسجيل متجر بنفس رقم جوال مستخدم أو مورد آخر'
      );
      return null as any;
    }

    const newVendor: Vendor = {
      ...data,
      phone: data.phone.trim(),
      id: `vendor-${Date.now()}`,
      status: 'PENDING',
      submittedAt: new Date().toISOString(),
      rating: 0,
      totalSalesCount: 0
    };

    setVendors((prev) => [...prev, newVendor]);
    setActiveVendorId(newVendor.id);

    if (currentUser) {
      const updatedUser: UserAccount = {
        ...currentUser,
        role: 'VENDOR',
        vendorId: newVendor.id,
      };
      setCurrentUser(updatedUser);
      setCurrentRole('VENDOR');
      setUsers((prev) => prev.map((u) => (u.id === currentUser.id ? updatedUser : u)));
      fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedUser),
      }).catch(console.error);
    }

    fetch('/api/vendors', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newVendor),
    }).catch(console.error);

    addToast(
      'info',
      'تم إرسال طلب الانضمام',
      'طلبك الآن قيد المراجعة لدى إدارة المنصة. سيتم إشعارك فور الاعتماد.'
    );
    return newVendor;
  };

  const resubmitVendorApplication = (vendorId: string, updatedData: Partial<Vendor>) => {
    if (updatedData.phone) {
      if (!isValidPhoneNumber(updatedData.phone.trim())) {
        addToast('error', 'رقم جوال غير صالح', 'يرجى كتابة رقم جوال صحيح');
        return false;
      }
      const phoneDup = checkPhoneDuplication(updatedData.phone.trim(), users, vendors, {
        excludeVendorId: vendorId,
        excludeUserId: currentUser?.id,
        context: 'UPDATE_VENDOR'
      });
      if (phoneDup.isDuplicate) {
        addToast(
          'error',
          'رقم الجوال مسجل مسبقاً ⛔',
          phoneDup.message || 'لا يمكن استخدام رقم جوال مسجل مسبقاً لدى مورد أو عميل آخر'
        );
        return false;
      }
    }

    let targetVendor: Vendor | undefined;
    setVendors((prev) =>
      prev.map((v) => {
        if (v.id === vendorId) {
          targetVendor = {
            ...v,
            ...updatedData,
            status: 'PENDING',
            rejectionReason: undefined,
            submittedAt: new Date().toISOString()
          };
          return targetVendor;
        }
        return v;
      })
    );

    if (targetVendor) {
      fetch('/api/vendors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(targetVendor),
      }).catch(console.error);
    }

    addToast('info', 'تمت إعادة تقديم الطلب', 'تم تحديث البيانات وإعادة إرسال الطلب للمراجعة.');
  };

  const addProduct = (
    data: Omit<Product, 'id' | 'createdAt' | 'rating' | 'reviewCount'>
  ): boolean => {
    // Determine the strictly authorized vendor ID
    const targetVendorId =
      currentUser?.role === 'VENDOR' && currentUser.vendorId
        ? currentUser.vendorId
        : data.vendorId || effectiveVendorId;

    const vendor = vendors.find((v) => v.id === targetVendorId);
    if (!vendor || vendor.status !== 'APPROVED') {
      addToast(
        'error',
        'غير مصرح بتقديم المنتجات',
        'لا يمكنك إضافة منتجات إلا بعد اعتماد حسابك التجاري ورخصتك الرسمية من المدير.'
      );
      return false;
    }

    const newProd: Product = {
      ...data,
      id: `prod-${Date.now()}`,
      vendorId: targetVendorId,
      vendorName: vendor.name,
      rating: 5.0,
      reviewCount: 0,
      createdAt: new Date().toISOString()
    };

    setProducts((prev) => [newProd, ...prev]);

    // Direct save to PostgreSQL with requestingVendorId for authorization validation
    fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...newProd,
        requestingVendorId: targetVendorId,
      }),
    })
      .then((res) => {
        if (!res.ok) console.error('Failed to save product to DB');
      })
      .catch(console.error);

    addToast('success', 'تم إضافة المنتج', `تم حفظ "${newProd.name}" ونشره لقاعدة البيانات بنجاح`);
    return true;
  };

  const updateProduct = (productId: string, data: Partial<Product>) => {
    const existingProd = products.find((p) => p.id === productId);
    if (!existingProd) {
      addToast('error', 'غير موجود', 'المنتج المطلوب تعديله غير موجود');
      return;
    }

    // MULTI-TENANT ISOLATION CHECK:
    // A vendor can NEVER modify another vendor's product!
    if (currentUser?.role === 'VENDOR' && currentUser.vendorId) {
      if (existingProd.vendorId !== currentUser.vendorId) {
        addToast(
          'error',
          'ممنوع التعديل ⛔',
          'لا تملك صلاحية تعديل هذا المنتج لأنه يتبع متجر مورد آخر.'
        );
        return;
      }
    }

    // Strip attempts to alter vendorId or vendorName
    const safeData = { ...data };
    if (currentUser?.role === 'VENDOR') {
      delete (safeData as any).vendorId;
      delete (safeData as any).vendorName;
    }

    let updatedProd: Product | undefined;
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id === productId) {
          updatedProd = { ...p, ...safeData };
          return updatedProd;
        }
        return p;
      })
    );

    if (updatedProd) {
      fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...updatedProd,
          requestingVendorId: currentUser?.role === 'VENDOR' ? currentUser.vendorId : undefined,
        }),
      }).catch(console.error);
    }

    addToast('success', 'تم التحديث', 'تم حفظ تعديلات المنتج بنجاح');
  };

  const toggleProductStatus = (productId: string) => {
    const existingProd = products.find((p) => p.id === productId);
    if (!existingProd) return;

    // MULTI-TENANT ISOLATION CHECK:
    if (currentUser?.role === 'VENDOR' && currentUser.vendorId) {
      if (existingProd.vendorId !== currentUser.vendorId) {
        addToast(
          'error',
          'ممنوع الإجراء ⛔',
          'لا تملك صلاحية تغيير حالة منتج يتبع متجر مورد آخر.'
        );
        return;
      }
    }

    const nextStatus: ProductStatus = existingProd.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE';
    const updatedProd: Product = { ...existingProd, status: nextStatus };

    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? updatedProd : p))
    );

    fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...updatedProd,
        requestingVendorId: currentUser?.role === 'VENDOR' ? currentUser.vendorId : undefined,
      }),
    }).catch(console.error);

    addToast(
      'info',
      nextStatus === 'ACTIVE' ? 'تم تنشيط المنتج' : 'تم إيقاف المنتج مؤقتاً',
      `حالة المنتج الآن: ${nextStatus === 'ACTIVE' ? 'نشط ويظهر للعملاء' : 'موقوف ولا يظهر في السوق'}`
    );
  };

  const deleteProduct = (productId: string) => {
    const existingProd = products.find((p) => p.id === productId);
    if (!existingProd) return;

    // MULTI-TENANT ISOLATION CHECK:
    if (currentUser?.role === 'VENDOR' && currentUser.vendorId) {
      if (existingProd.vendorId !== currentUser.vendorId) {
        addToast(
          'error',
          'ممنوع الحذف ⛔',
          'لا تملك صلاحية حذف هذا المنتج لأنه يتبع متجر مورد آخر.'
        );
        return;
      }
    }

    setProducts((prev) => prev.filter((p) => p.id !== productId));
    const vendorQuery =
      currentUser?.role === 'VENDOR' && currentUser.vendorId
        ? `?vendorId=${currentUser.vendorId}`
        : '';
    fetch(`/api/products/${productId}${vendorQuery}`, { method: 'DELETE' }).catch(console.error);
    addToast('warning', 'تم حذف المنتج', 'تم إزالة المنتج من قائمة منتجاتك');
  };

  const updateOrderStatusByVendor = (orderId: string, newStatus: OrderStatus) => {
    const existingOrder = orders.find((o) => o.id === orderId);
    if (!existingOrder) return;

    // MULTI-TENANT ISOLATION CHECK:
    if (currentUser?.role === 'VENDOR' && currentUser.vendorId) {
      if (existingOrder.vendorId !== currentUser.vendorId) {
        addToast(
          'error',
          'غير مصرح ⛔',
          'لا تملك صلاحية تحديث حالة طلب موجه لمتجر مورد آخر.'
        );
        return;
      }
    }

    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
    );

    fetch(`/api/orders/${orderId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus }),
    }).catch(console.error);

    const statusLabels: Record<OrderStatus, string> = {
      PENDING: 'جديد قيد الانتظار',
      PREPARING: 'جاري التحضير',
      DELIVERING: 'جاري التوصيل',
      COMPLETED: 'تم التسليم بنجاح',
      CANCELLED: 'ملغي'
    };
    addToast('info', 'تحديث حالة الطلب', `تم تغيير حالة الطلب ${orderId} إلى: ${statusLabels[newStatus]}`);
  };

  // ADMIN OPERATIONS
  const approveVendor = (vendorId: string) => {
    const now = new Date().toISOString();
    let updatedVendor: Vendor | undefined;
    setVendors((prev) =>
      prev.map((v) => {
        if (v.id === vendorId) {
          updatedVendor = { ...v, status: 'APPROVED', approvedAt: now, rejectionReason: undefined };
          return updatedVendor;
        }
        return v;
      })
    );

    if (updatedVendor) {
      fetch('/api/vendors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedVendor),
      }).catch(console.error);
    }

    const vendor = vendors.find((v) => v.id === vendorId);
    addToast(
      'success',
      'تم اعتماد المورد رسمياً! ✅',
      `تم اعتماد "${vendor?.name || 'الأسرة'}" وأصبحت منتجاتها النشطة تظهر فوراً للعملاء.`
    );
  };

  const rejectVendor = (vendorId: string, rejectionReason: string) => {
    if (!rejectionReason.trim()) {
      addToast('error', 'سبب الرفض مطلوب', 'يرجى تدوين سبب الرفض لتوضيحه للمورد وزيادة الشفافية.');
      return;
    }

    let updatedVendor: Vendor | undefined;
    setVendors((prev) =>
      prev.map((v) => {
        if (v.id === vendorId) {
          updatedVendor = { ...v, status: 'REJECTED', rejectionReason: rejectionReason.trim() };
          return updatedVendor;
        }
        return v;
      })
    );

    if (updatedVendor) {
      fetch('/api/vendors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedVendor),
      }).catch(console.error);
    }

    const vendor = vendors.find((v) => v.id === vendorId);
    addToast(
      'warning',
      'تم رفض طلب المورد ❌',
      `تم تسجيل سبب الرفض وتنبيه "${vendor?.name || 'الأسرة'}" لتعديل بياناتها.`
    );
  };

  const updateVendorByAdmin = (vendorId: string, updatedData: Partial<Vendor>) => {
    if (updatedData.phone) {
      if (!isValidPhoneNumber(updatedData.phone.trim())) {
        addToast('error', 'رقم جوال غير صالح', 'يرجى كتابة رقم جوال صحيح');
        return false;
      }
      const phoneDup = checkPhoneDuplication(updatedData.phone.trim(), users, vendors, {
        excludeVendorId: vendorId,
        context: 'UPDATE_VENDOR'
      });
      if (phoneDup.isDuplicate) {
        addToast(
          'error',
          'رقم الجوال مسجل مسبقاً ⛔',
          phoneDup.message || 'لا يمكن حفظ رقم جوال مستخدم أو مورد آخر'
        );
        return false;
      }
    }

    let updatedVendor: Vendor | undefined;
    setVendors((prev) =>
      prev.map((v) => {
        if (v.id === vendorId) {
          updatedVendor = { ...v, ...updatedData };
          return updatedVendor;
        }
        return v;
      })
    );

    if (updatedVendor) {
      fetch('/api/vendors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedVendor),
      }).catch(console.error);
    }

    addToast('success', 'تم تعديل بيانات المورد ✏️', 'تم حفظ التعديلات الشاملة للمورد بواسطة الإدارة بنجاح.');
  };

  const toggleVendorVisibility = (vendorId: string) => {
    let updatedVendor: Vendor | undefined;
    setVendors((prev) =>
      prev.map((v) => {
        if (v.id === vendorId) {
          const isHidden = !v.isHidden;
          updatedVendor = { ...v, isHidden };
          addToast(
            'info',
            isHidden ? 'تم إخفاء المورد 👁️‍🗨️' : 'تم إظهار المورد 👁️',
            isHidden
              ? 'تم حجب المورد ومنتجاته عن سوق العملاء'
              : 'أصبح المورد ومنتجاته ظاهرين للعملاء في نتائج البحث'
          );
          return updatedVendor;
        }
        return v;
      })
    );

    if (updatedVendor) {
      fetch('/api/vendors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedVendor),
      }).catch(console.error);
    }
  };

  const toggleVendorContactVisibility = (vendorId: string) => {
    let updatedVendor: Vendor | undefined;
    setVendors((prev) =>
      prev.map((v) => {
        if (v.id === vendorId) {
          const hideContactDetails = !v.hideContactDetails;
          updatedVendor = { ...v, hideContactDetails };
          addToast(
            'info',
            hideContactDetails ? 'تم حجب البيانات 🔒' : 'تم إظهار البيانات 🔓',
            hideContactDetails
              ? 'تم إخفاء رقم التواصل والوثائق الرسمية للمورد عن العرض العام'
              : 'تمت إتاحة عرض بيانات التواصل والوثائق للعامة'
          );
          return updatedVendor;
        }
        return v;
      })
    );

    if (updatedVendor) {
      fetch('/api/vendors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedVendor),
      }).catch(console.error);
    }
  };

  const suspendVendor = (vendorId: string, reason?: string) => {
    let updatedVendor: Vendor | undefined;
    setVendors((prev) =>
      prev.map((v) => {
        if (v.id === vendorId) {
          updatedVendor = {
            ...v,
            status: 'SUSPENDED',
            suspensionReason: reason || 'تم إيقاف التعامل بقرار إداري تحفظي'
          };
          return updatedVendor;
        }
        return v;
      })
    );

    if (updatedVendor) {
      fetch('/api/vendors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedVendor),
      }).catch(console.error);
    }

    addToast('error', 'تم إيقاف التعامل مع المورد 🛑', 'تم تجميد حساب المورد وتعليق استلام الطلبات حتى إشعار آخر.');
  };

  const reactivateVendor = (vendorId: string) => {
    let updatedVendor: Vendor | undefined;
    setVendors((prev) =>
      prev.map((v) => {
        if (v.id === vendorId) {
          updatedVendor = {
            ...v,
            status: 'APPROVED',
            suspensionReason: undefined
          };
          return updatedVendor;
        }
        return v;
      })
    );

    if (updatedVendor) {
      fetch('/api/vendors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedVendor),
      }).catch(console.error);
    }

    addToast('success', 'تمت إعادة تفعيل التعامل ✅', 'تم رفع تجميد المورد وعودته للعمل بصفة منتظمة.');
  };

  const addCategory = (data: Omit<Category, 'id'>) => {
    const newCat: Category = {
      ...data,
      id: `cat-${Date.now()}`
    };
    setCategories((prev) => [...prev, newCat]);
    localStorage.setItem('app_categories', JSON.stringify([...categories, newCat]));
    fetch('/api/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newCat)
    }).catch((err) => console.warn('Failed to sync new category to backend:', err));
    addToast('success', 'قسم جديد', `تم إنشاء قسم "${newCat.name}" بنجاح`);
  };

  const updateCategory = (id: string, data: Partial<Category>) => {
    setCategories((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...data } : c))
    );
    fetch(`/api/categories/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).catch((err) => console.warn('Failed to update category on backend:', err));
    addToast('success', 'تم حفظ القسم', 'تم تحديث بيانات القسم بنجاح');
  };

  const deleteCategory = (id: string) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
    fetch(`/api/categories/${id}`, {
      method: 'DELETE'
    }).catch((err) => console.warn('Failed to delete category on backend:', err));
    addToast('warning', 'تم حذف القسم', 'تم إزالة القسم من شجرة أقسام السوق');
  };

  // PASSWORD RESET REQUESTS (Forgot Password)
  const pendingPasswordResetsCount = passwordResetRequests.filter(
    (r) => r.status === 'PENDING'
  ).length;

  const submitPasswordResetRequest = async (params: {
    usernameOrPhone: string;
    userNote?: string;
  }) => {
    try {
      const res = await fetch('/api/password-reset-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'فشل إرسال الطلب');
      }

      if (data.request) {
        setPasswordResetRequests((prev) => [
          data.request,
          ...prev.filter((r) => r.id !== data.request.id),
        ]);
      }
      refetchState();
      addToast('success', 'تم إرسال الطلب بنجاح', data.message);
      return { success: true, message: data.message };
    } catch (err: any) {
      const msg = err?.message || 'حدث خطأ أثناء إرسال الطلب';
      addToast('error', 'تعذر إرسال الطلب', msg);
      return { success: false, message: msg };
    }
  };

  const resolvePasswordResetRequest = async (params: {
    requestId: string;
    action: 'APPROVE' | 'REJECT';
    newPassword?: string;
    adminNotes?: string;
  }) => {
    try {
      if (params.action === 'APPROVE') {
        const strength = evaluatePasswordStrength(params.newPassword?.trim() || '');
        if (!strength.isValid) {
          const msg = strength.errorMessage || 'يرجى إدخال كلمة مرور قوية.';
          addToast('error', 'كلمة المرور غير قوية', msg);
          return { success: false, message: msg };
        }
      }

      const res = await fetch(`/api/password-reset-requests/${params.requestId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...params,
          adminName: currentUser?.name || 'المدير العام',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'فشل معالجة الطلب');
      }

      await refetchState();
      addToast(
        params.action === 'APPROVE' ? 'success' : 'info',
        params.action === 'APPROVE' ? 'تمت إعادة تعيين كلمة المرور' : 'تم رفض الطلب',
        data.message
      );
      return { success: true, message: data.message };
    } catch (err: any) {
      const msg = err?.message || 'حدث خطأ أثناء معالجة الطلب';
      addToast('error', 'خطأ في معالجة الطلب', msg);
      return { success: false, message: msg };
    }
  };

  const adminResetUserPassword = async (params: {
    userId: string;
    newPassword: string;
  }) => {
    try {
      const strength = evaluatePasswordStrength(params.newPassword?.trim() || '');
      if (!strength.isValid) {
        const msg = strength.errorMessage || 'يرجى إدخال كلمة مرور قوية.';
        addToast('error', 'كلمة المرور غير قوية', msg);
        return { success: false, message: msg };
      }

      const res = await fetch('/api/admin/reset-user-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...params,
          adminName: currentUser?.name || 'المدير العام',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'فشل تعيين كلمة المرور');
      }

      await refetchState();
      addToast('success', 'تم تعيين كلمة المرور بنجاح', data.message);
      return { success: true, message: data.message };
    } catch (err: any) {
      const msg = err?.message || 'حدث خطأ أثناء تعيين كلمة المرور';
      addToast('error', 'خطأ في تعيين كلمة المرور', msg);
      return { success: false, message: msg };
    }
  };

  const verifyUserForReset = async (usernameOrPhone: string) => {
    try {
      const res = await fetch('/api/auth/verify-user-for-reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ usernameOrPhone }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'تعذر العثور على الحساب');
      }
      return { success: true, user: data.user };
    } catch (err: any) {
      return { success: false, message: err?.message || 'تعذر التحقق من الحساب' };
    }
  };

  const resetPasswordWithPhone = async (params: {
    usernameOrPhone: string;
    newPassword: string;
    targetPhone?: string;
  }) => {
    try {
      const strength = evaluatePasswordStrength(params.newPassword?.trim() || '');
      if (!strength.isValid) {
        const msg = strength.errorMessage || 'يرجى إدخال كلمة مرور قوية.';
        addToast('error', 'كلمة المرور غير قوية', msg);
        return { success: false, message: msg };
      }

      const res = await fetch('/api/auth/reset-password-with-phone', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'فشل تحديث كلمة المرور');
      }

      await refetchState();
      addToast(
        'success',
        'تم تغيير كلمة المرور وتجهيز الرسالة 📱',
        `تم تحديث كلمة المرور للعميل وتجهيز الرسالة للرقم: ${data.phone}`
      );
      return {
        success: true,
        message: data.message,
        phone: data.phone,
        smsMessage: data.smsMessage,
        newPassword: data.newPassword,
        user: data.user,
      };
    } catch (err: any) {
      const msg = err?.message || 'حدث خطأ أثناء تحديث كلمة المرور';
      addToast('error', 'تعذر تعيين كلمة المرور', msg);
      return { success: false, message: msg };
    }
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        users,
        login,
        logout,
        registerUser,
        updateUserProfile,
        checkPhoneDuplicate,
        currentRole,
        setCurrentRole,
        activeVendorId,
        setActiveVendorId: handleSetActiveVendorId,
        activeVendor,
        isMobileSimulator,
        setIsMobileSimulator,
        platformSettings,
        updatePlatformSettings,
        updateVendorCommission,
        updateTheme,
        resetTheme,
        getClientOrders,
        getVendorOrders,
        getVendorProducts,
        vendors,
        categories,
        products,
        orders,
        reviews,
        cartItems,
        cartVendorId,
        cartVendorName,
        cartConflictInfo,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        confirmSwitchVendorAndAddToCart,
        dismissCartConflict,
        getVisibleProductsForClient,
        checkoutCart,
        addReview,
        registerVendor,
        resubmitVendorApplication,
        updateVendorLocation,
        addProduct,
        updateProduct,
        toggleProductStatus,
        deleteProduct,
        updateOrderStatusByVendor,
        approveVendor,
        rejectVendor,
        updateVendorByAdmin,
        toggleVendorVisibility,
        toggleVendorContactVisibility,
        suspendVendor,
        reactivateVendor,
        addCategory,
        updateCategory,
        deleteCategory,
        dbStatus,
        isSyncing,
        refetchState,
        passwordResetRequests,
        pendingPasswordResetsCount,
        submitPasswordResetRequest,
        resolvePasswordResetRequest,
        adminResetUserPassword,
        verifyUserForReset,
        resetPasswordWithPhone,
        toasts,
        addToast,
        removeToast
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

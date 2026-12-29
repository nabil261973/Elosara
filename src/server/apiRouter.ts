import express from 'express';
import { eq, sql } from 'drizzle-orm';
import { getDb } from '../db/index';
import {
  users as usersTable,
  vendors as vendorsTable,
  categories as categoriesTable,
  products as productsTable,
  orders as ordersTable,
  reviews as reviewsTable,
  platformSettingsTable,
  passwordResetRequests as passwordResetRequestsTable,
} from '../db/schema';
import {
  INITIAL_USERS,
  INITIAL_VENDORS,
  INITIAL_CATEGORIES,
  INITIAL_PRODUCTS,
  INITIAL_ORDERS,
  INITIAL_REVIEWS,
  INITIAL_PLATFORM_SETTINGS,
} from '../data/mockData';
import {
  UserAccount,
  Vendor,
  Category,
  Product,
  Order,
  Review,
  PlatformSettings,
  PasswordResetRequest,
} from '../types';
import { normalizePhoneNumber } from '../utils/phoneUtils';
import { evaluatePasswordStrength, generateStrongPassword } from '../utils/passwordUtils';

export const apiRouter = express.Router();

// Track a state version counter so clients can poll cheaply
let stateVersion = Date.now();

function touchState() {
  stateVersion = Date.now();
}

const mapRowToUser = (r: typeof usersTable.$inferSelect): UserAccount => ({
  id: r.id,
  username: r.username,
  password: r.password,
  name: r.name,
  role: r.role as UserAccount['role'],
  vendorId: r.vendorId ?? undefined,
  phone: r.phone ?? undefined,
  city: r.city ?? undefined,
  address: r.address ?? undefined,
  lat: r.lat ?? undefined,
  lng: r.lng ?? undefined,
  paymentInfo: r.paymentInfo ?? undefined,
  createdAt: r.createdAt,
});

const mapRowToVendor = (r: typeof vendorsTable.$inferSelect): Vendor => ({
  id: r.id,
  name: r.name,
  ownerName: r.ownerName,
  phone: r.phone,
  nationalIdOrCR: r.nationalIdOrCR,
  city: r.city,
  address: r.address ?? undefined,
  lat: r.lat ?? undefined,
  lng: r.lng ?? undefined,
  categoryIds: r.categoryIds || [],
  description: r.description,
  logo: r.logo,
  banner: r.banner,
  status: r.status as Vendor['status'],
  rejectionReason: r.rejectionReason ?? undefined,
  suspensionReason: r.suspensionReason ?? undefined,
  isHidden: r.isHidden ?? undefined,
  hideContactDetails: r.hideContactDetails ?? undefined,
  submittedAt: r.submittedAt,
  approvedAt: r.approvedAt ?? undefined,
  bankAccount: r.bankAccount || { bankName: '', iban: '', accountHolder: '' },
  commissionRate: r.commissionRate ?? undefined,
  rating: r.rating,
  totalSalesCount: r.totalSalesCount,
});

const mapRowToCategory = (r: typeof categoriesTable.$inferSelect): Category => ({
  id: r.id,
  name: r.name,
  icon: r.icon,
  description: r.description,
});

const mapRowToProduct = (r: typeof productsTable.$inferSelect): Product => ({
  id: r.id,
  vendorId: r.vendorId,
  vendorName: r.vendorName,
  name: r.name,
  description: r.description,
  price: r.price,
  categoryId: r.categoryId,
  image: r.image,
  status: r.status as Product['status'],
  stock: r.stock,
  unit: r.unit,
  prepTimeMinutes: r.prepTimeMinutes,
  rating: r.rating,
  reviewCount: r.reviewCount,
  createdAt: r.createdAt,
});

const mapRowToOrder = (r: typeof ordersTable.$inferSelect): Order => ({
  id: r.id,
  clientId: r.clientId,
  clientName: r.clientName,
  clientPhone: r.clientPhone,
  vendorId: r.vendorId,
  vendorName: r.vendorName,
  vendorAddress: r.vendorAddress ?? undefined,
  vendorLat: r.vendorLat ?? undefined,
  vendorLng: r.vendorLng ?? undefined,
  items: r.items || [],
  subtotalAmount: r.subtotalAmount ?? undefined,
  taxRate: r.taxRate ?? undefined,
  taxAmount: r.taxAmount ?? undefined,
  deliveryFee: r.deliveryFee,
  commissionRate: r.commissionRate ?? undefined,
  commissionAmount: r.commissionAmount ?? undefined,
  grandTotal: r.grandTotal,
  deliveryAddress: r.deliveryAddress,
  clientLat: r.clientLat ?? undefined,
  clientLng: r.clientLng ?? undefined,
  distanceKm: r.distanceKm ?? undefined,
  estimatedDeliveryMinutes: r.estimatedDeliveryMinutes ?? undefined,
  driverLat: r.driverLat ?? undefined,
  driverLng: r.driverLng ?? undefined,
  paymentMethod: (r.paymentMethod as Order['paymentMethod']) || 'MADA',
  paymentSummary: r.paymentSummary ?? undefined,
  isGift: r.isGift ?? false,
  recipientName: r.recipientName ?? undefined,
  recipientPhone: r.recipientPhone ?? undefined,
  giftMessage: r.giftMessage ?? undefined,
  status: r.status as Order['status'],
  notes: r.notes ?? undefined,
  createdAt: r.createdAt,
});

const mapRowToReview = (r: typeof reviewsTable.$inferSelect): Review => ({
  id: r.id,
  productId: r.productId,
  clientName: r.clientName,
  rating: r.rating,
  comment: r.comment,
  createdAt: r.createdAt,
});

const mapRowToPasswordResetRequest = (
  r: typeof passwordResetRequestsTable.$inferSelect
): PasswordResetRequest => ({
  id: r.id,
  userId: r.userId,
  username: r.username,
  name: r.name,
  userRole: r.userRole as PasswordResetRequest['userRole'],
  phone: r.phone ?? undefined,
  userNote: r.userNote ?? undefined,
  requestedAt: r.requestedAt,
  status: r.status as PasswordResetRequest['status'],
  resolvedAt: r.resolvedAt ?? undefined,
  resolvedBy: r.resolvedBy ?? undefined,
  adminNotes: r.adminNotes ?? undefined,
  tempPassword: r.tempPassword ?? undefined,
});

const sanitizeProductForDb = (p: Partial<Product> & { id: string }) => ({
  id: p.id,
  vendorId: p.vendorId || 'vendor-1',
  vendorName: p.vendorName || 'الأسرة المنتجة',
  categoryId: p.categoryId || 'cat-1',
  name: p.name || 'منتج جديد',
  description: p.description || '',
  price: Number(p.price) || 0,
  prepTimeHours: Math.ceil(((p.prepTimeMinutes || 45) / 60)),
  stock: p.stock !== undefined ? Number(p.stock) : 10,
  image: p.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600',
  status: p.status || 'AVAILABLE',
  unit: p.unit || 'طبق',
  prepTimeMinutes: p.prepTimeMinutes !== undefined ? Number(p.prepTimeMinutes) : 45,
  rating: p.rating !== undefined ? Number(p.rating) : 5,
  reviewCount: p.reviewCount !== undefined ? Number(p.reviewCount) : 0,
  createdAt: p.createdAt || new Date().toISOString(),
});

const sanitizeVendorForDb = (v: Partial<Vendor> & { id: string }) => ({
  id: v.id,
  name: v.name || '',
  ownerId: v.ownerName || '',
  ownerName: v.ownerName || '',
  phone: v.phone || '',
  bio: v.description || '',
  category: (v.categoryIds && v.categoryIds[0]) || '',
  addressText: v.address || '',
  locationLat: v.lat || 24.7136,
  locationLng: v.lng || 46.6753,
  status: v.status || 'PENDING',
  rejectionReason: v.rejectionReason,
  suspensionReason: v.suspensionReason,
  rating: v.rating !== undefined ? Number(v.rating) : 5,
  joinedAt: v.submittedAt || new Date().toISOString(),
  avatar: v.logo || '',
  coverImage: v.banner || '',
  deliveryFee: 15,
  commissionRate: v.commissionRate,
  nationalIdOrCR: v.nationalIdOrCR || '',
  city: v.city || 'الرياض',
  address: v.address,
  lat: v.lat,
  lng: v.lng,
  categoryIds: v.categoryIds || [],
  description: v.description || '',
  logo: v.logo || '',
  banner: v.banner || '',
  isHidden: v.isHidden || false,
  hideContactDetails: v.hideContactDetails || false,
  submittedAt: v.submittedAt || new Date().toISOString(),
  approvedAt: v.approvedAt,
  bankAccount: v.bankAccount || { bankName: '', iban: '', accountHolder: '' },
  totalSalesCount: v.totalSalesCount || 0,
});

let schemaColumnsEnsured = false;

async function ensureSchemaColumns(db: Awaited<ReturnType<typeof getDb>>) {
  if (schemaColumnsEnsured) return;

  const alterStatements = [
    // Users table columns
    `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "username" text DEFAULT '' NOT NULL`,
    `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "password" text DEFAULT '' NOT NULL`,
    `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "email" text DEFAULT '' NOT NULL`,
    `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "phone" text DEFAULT '' NOT NULL`,
    `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "status" text DEFAULT 'ACTIVE' NOT NULL`,
    `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "vendor_id" text`,
    `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "city" text`,
    `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "address" text`,
    `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "lat" double precision`,
    `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "lng" double precision`,
    `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "payment_info" jsonb`,
    // Vendors table columns
    `ALTER TABLE "vendors" ADD COLUMN IF NOT EXISTS "suspension_reason" text`,
    `ALTER TABLE "vendors" ADD COLUMN IF NOT EXISTS "is_hidden" boolean`,
    `ALTER TABLE "vendors" ADD COLUMN IF NOT EXISTS "hide_contact_details" boolean`,
    `ALTER TABLE "vendors" ADD COLUMN IF NOT EXISTS "approved_at" text`,
    `ALTER TABLE "vendors" ADD COLUMN IF NOT EXISTS "total_sales_count" integer DEFAULT 0 NOT NULL`,
    // Orders table columns (gift & payment details)
    `ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "vendor_address" text`,
    `ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "vendor_lat" double precision`,
    `ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "vendor_lng" double precision`,
    `ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "tax_rate" double precision`,
    `ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "tax_amount" double precision`,
    `ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "commission_rate" double precision`,
    `ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "commission_amount" double precision`,
    `ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "client_lat" double precision`,
    `ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "client_lng" double precision`,
    `ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "distance_km" double precision`,
    `ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "estimated_delivery_minutes" integer`,
    `ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "driver_lat" double precision`,
    `ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "driver_lng" double precision`,
    `ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "payment_method" text DEFAULT 'MADA'`,
    `ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "payment_summary" text`,
    `ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "is_gift" boolean DEFAULT false`,
    `ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "recipient_name" text`,
    `ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "recipient_phone" text`,
    `ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "gift_message" text`,
    // Platform settings columns
    `ALTER TABLE "platform_settings" ADD COLUMN IF NOT EXISTS "tax_percentage" double precision DEFAULT 15 NOT NULL`,
    `ALTER TABLE "platform_settings" ADD COLUMN IF NOT EXISTS "base_delivery_fee_km" double precision DEFAULT 2 NOT NULL`,
  ];

  for (const stmt of alterStatements) {
    await db.execute(sql.raw(stmt));
  }

  schemaColumnsEnsured = true;
}

async function ensureSeeded() {
  const db = await getDb();
  await ensureSchemaColumns(db);

  // Users check
  const existingUsers = await db.select().from(usersTable).limit(1);
  if (existingUsers.length === 0 && INITIAL_USERS.length > 0) {
    for (const u of INITIAL_USERS) {
      await db.insert(usersTable).values(u).onConflictDoNothing();
    }
  }

  // Vendors check
  const existingVendors = await db.select().from(vendorsTable).limit(1);
  if (existingVendors.length === 0 && INITIAL_VENDORS.length > 0) {
    for (const v of INITIAL_VENDORS) {
      await db.insert(vendorsTable).values(sanitizeVendorForDb(v)).onConflictDoNothing();
    }
  }

  // Categories check
  const existingCategories = await db.select().from(categoriesTable).limit(1);
  if (existingCategories.length === 0 && INITIAL_CATEGORIES.length > 0) {
    for (const c of INITIAL_CATEGORIES) {
      await db.insert(categoriesTable).values(c).onConflictDoNothing();
    }
  }

  // Products check
  const existingProducts = await db.select().from(productsTable).limit(1);
  if (existingProducts.length === 0 && INITIAL_PRODUCTS.length > 0) {
    for (const p of INITIAL_PRODUCTS) {
      await db.insert(productsTable).values(sanitizeProductForDb(p)).onConflictDoNothing();
    }
  }

  // Orders check
  const existingOrders = await db.select().from(ordersTable).limit(1);
  if (existingOrders.length === 0 && INITIAL_ORDERS.length > 0) {
    for (const o of INITIAL_ORDERS) {
      await db.insert(ordersTable).values(o).onConflictDoNothing();
    }
  }

  // Reviews check
  const existingReviews = await db.select().from(reviewsTable).limit(1);
  if (existingReviews.length === 0 && INITIAL_REVIEWS.length > 0) {
    for (const r of INITIAL_REVIEWS) {
      await db.insert(reviewsTable).values(r).onConflictDoNothing();
    }
  }

  // Platform Settings check
  const existingSettings = await db.select().from(platformSettingsTable).limit(1);
  if (existingSettings.length === 0) {
    await db
      .insert(platformSettingsTable)
      .values({ id: 'default', ...INITIAL_PLATFORM_SETTINGS })
      .onConflictDoNothing();
  }
}

// Health Check
apiRouter.get('/health', async (_req, res) => {
  try {
    await ensureSeeded();
    const isNeon = Boolean(process.env.DATABASE_URL || process.env.POSTGRES_URL);
    res.json({
      ok: true,
      database: isNeon ? 'Neon PostgreSQL' : 'Google Cloud SQL PostgreSQL (europe-west3)',
      version: stateVersion,
    });
  } catch (err: any) {
    res.status(500).json({ ok: false, error: err?.message || 'Database error' });
  }
});

// Lightweight version check for cheap polling
apiRouter.get('/version', (_req, res) => {
  try {
    res.json({ version: stateVersion });
  } catch (err: any) {
    console.error('Error returning version:', err);
    res.status(500).json({ ok: false, error: 'Failed to read version' });
  }
});

// Full state retrieval
apiRouter.get('/state', async (_req, res) => {
  try {
    await ensureSeeded();
    const db = await getDb();

    const [
      userRows,
      vendorRows,
      categoryRows,
      productRows,
      orderRows,
      reviewRows,
      settingsRows,
      resetRows,
    ] = await Promise.all([
      db.select().from(usersTable),
      db.select().from(vendorsTable),
      db.select().from(categoriesTable),
      db.select().from(productsTable),
      db.select().from(ordersTable),
      db.select().from(reviewsTable),
      db.select().from(platformSettingsTable),
      db.select().from(passwordResetRequestsTable),
    ]);

    const settingsRow = settingsRows[0];
    let loadedTheme: any = undefined;
    if (settingsRow?.announcementBanner) {
      try {
        if (settingsRow.announcementBanner.trim().startsWith('{')) {
          loadedTheme = JSON.parse(settingsRow.announcementBanner);
        }
      } catch (e) {
        // ignore parse error
      }
    }
    const platformSettings: PlatformSettings = settingsRow
      ? {
          taxPercentage: settingsRow.taxPercentage,
          defaultDeliveryFee: settingsRow.defaultDeliveryFee,
          defaultCommissionRate: settingsRow.defaultCommissionRate,
          baseDeliveryFeeKm: settingsRow.baseDeliveryFeeKm,
          theme: loadedTheme || INITIAL_PLATFORM_SETTINGS.theme,
        }
      : INITIAL_PLATFORM_SETTINGS;

    res.json({
      version: stateVersion,
      users: userRows.map(mapRowToUser),
      vendors: vendorRows.map(mapRowToVendor),
      categories: categoryRows.map(mapRowToCategory),
      products: productRows.map(mapRowToProduct),
      orders: orderRows.map(mapRowToOrder),
      reviews: reviewRows.map(mapRowToReview),
      passwordResetRequests: resetRows.map(mapRowToPasswordResetRequest),
      platformSettings,
    });
  } catch (err: any) {
    console.error('Error fetching state from PostgreSQL:', err);
    res.status(500).json({ error: err?.message || 'Failed to load state' });
  }
});

// Upsert a product (Add or Update)
apiRouter.post('/products', async (req, res) => {
  try {
    await ensureSeeded();
    const db = await getDb();
    const body = req.body as Product & { requestingVendorId?: string };
    if (!body || !body.id) {
      return res.status(400).json({ error: 'Missing product ID' });
    }

    // Security check: If updating an existing product, verify vendor ownership
    const [existing] = await db
      .select()
      .from(productsTable)
      .where(eq(productsTable.id, body.id));

    if (existing) {
      if (body.requestingVendorId && existing.vendorId !== body.requestingVendorId) {
        return res.status(403).json({ error: 'غير مصرح: لا يمكنك تعديل منتج يتبع مورداً آخر' });
      }
      // Never allow overwriting vendorId of existing product to prevent hijacking
      body.vendorId = existing.vendorId;
      body.vendorName = existing.vendorName;
    }

    const sanitized = sanitizeProductForDb(body);
    await db
      .insert(productsTable)
      .values(sanitized)
      .onConflictDoUpdate({
        target: productsTable.id,
        set: {
          name: sanitized.name,
          description: sanitized.description,
          price: sanitized.price,
          stock: sanitized.stock,
          image: sanitized.image,
          status: sanitized.status,
          unit: sanitized.unit,
          prepTimeMinutes: sanitized.prepTimeMinutes,
          rating: sanitized.rating,
          reviewCount: sanitized.reviewCount,
          categoryId: sanitized.categoryId,
          vendorId: sanitized.vendorId,
          vendorName: sanitized.vendorName,
        },
      });

    touchState();
    res.json({ ok: true, product: body, version: stateVersion });
  } catch (err: any) {
    console.error('Error upserting product:', err);
    res.status(500).json({ error: err?.message || 'Failed to upsert product' });
  }
});

// Delete a product
apiRouter.delete('/products/:id', async (req, res) => {
  try {
    await ensureSeeded();
    const db = await getDb();
    const { id } = req.params;
    const requestingVendorId = req.query.vendorId as string | undefined;

    if (requestingVendorId) {
      const [existing] = await db
        .select()
        .from(productsTable)
        .where(eq(productsTable.id, id));
      if (existing && existing.vendorId !== requestingVendorId) {
        return res.status(403).json({ error: 'غير مصرح: لا يمكنك حذف منتج يتبع مورداً آخر' });
      }
    }

    await db.delete(productsTable).where(eq(productsTable.id, id));
    touchState();
    res.json({ ok: true, id, version: stateVersion });
  } catch (err: any) {
    console.error('Error deleting product:', err);
    res.status(500).json({ error: err?.message || 'Failed to delete product' });
  }
});

// Create a new order
apiRouter.post('/orders', async (req, res) => {
  try {
    await ensureSeeded();
    const db = await getDb();
    const order = req.body as Order;
    if (!order || !order.id) {
      return res.status(400).json({ error: 'Missing order ID' });
    }

    await db
      .insert(ordersTable)
      .values(order)
      .onConflictDoUpdate({
        target: ordersTable.id,
        set: {
          status: order.status,
          driverLat: order.driverLat,
          driverLng: order.driverLng,
        },
      });

    touchState();
    res.json({ ok: true, order, version: stateVersion });
  } catch (err: any) {
    console.error('Error creating order:', err);
    res.status(500).json({ error: err?.message || 'Failed to create order' });
  }
});

// Update an order (e.g. status)
apiRouter.patch('/orders/:id', async (req, res) => {
  try {
    await ensureSeeded();
    const db = await getDb();
    const { id } = req.params;
    const updates = req.body as Partial<Order>;

    const setObj: Record<string, unknown> = {};
    if (updates.status) setObj.status = updates.status;
    if (updates.driverLat !== undefined) setObj.driverLat = updates.driverLat;
    if (updates.driverLng !== undefined) setObj.driverLng = updates.driverLng;

    await db.update(ordersTable).set(setObj).where(eq(ordersTable.id, id));
    touchState();
    res.json({ ok: true, id, version: stateVersion });
  } catch (err: any) {
    console.error('Error updating order:', err);
    res.status(500).json({ error: err?.message || 'Failed to update order' });
  }
});

// Upsert a vendor (register or update)
apiRouter.post('/vendors', async (req, res) => {
  try {
    await ensureSeeded();
    const db = await getDb();
    const vendor = req.body as Vendor;
    if (!vendor || !vendor.id) {
      return res.status(400).json({ error: 'Missing vendor ID' });
    }

    // Server-side Phone Duplication Check for Vendor
    if (vendor.phone && vendor.phone.trim()) {
      const candidateNorm = normalizePhoneNumber(vendor.phone);
      if (candidateNorm) {
        const [existingVendors, existingUsers] = await Promise.all([
          db.select().from(vendorsTable),
          db.select().from(usersTable),
        ]);

        const dupVendor = existingVendors.find(
          (v) => v.id !== vendor.id && normalizePhoneNumber(v.phone) === candidateNorm
        );
        if (dupVendor) {
          return res.status(409).json({
            ok: false,
            error: 'DUPLICATE_PHONE',
            message: `رقم الجوال مسجل مسبقاً لمتجر مورد آخر ("${dupVendor.name}"). لا يُسمح بتكرار أرقام الهواتف.`
          });
        }

        const dupUser = existingUsers.find(
          (u) => u.vendorId !== vendor.id && normalizePhoneNumber(u.phone) === candidateNorm
        );
        if (dupUser) {
          const roleLabel = dupUser.role === 'VENDOR' ? 'مورد' : dupUser.role === 'ADMIN' ? 'مدير' : 'عميل';
          return res.status(409).json({
            ok: false,
            error: 'DUPLICATE_PHONE',
            message: `رقم الجوال مسجل مسبقاً لحساب ${roleLabel} آخر ("${dupUser.name}"). يرجى استخدام رقم جوال آخر.`
          });
        }
      }
    }

    const sanitized = sanitizeVendorForDb(vendor);
    await db
      .insert(vendorsTable)
      .values(sanitized)
      .onConflictDoUpdate({
        target: vendorsTable.id,
        set: {
          name: sanitized.name,
          ownerName: sanitized.ownerName,
          phone: sanitized.phone,
          status: sanitized.status,
          rejectionReason: sanitized.rejectionReason,
          suspensionReason: sanitized.suspensionReason,
          isHidden: sanitized.isHidden,
          hideContactDetails: sanitized.hideContactDetails,
          commissionRate: sanitized.commissionRate,
          rating: sanitized.rating,
          description: sanitized.description,
          logo: sanitized.logo,
          banner: sanitized.banner,
          city: sanitized.city,
          address: sanitized.address,
          lat: sanitized.lat,
          lng: sanitized.lng,
          categoryIds: sanitized.categoryIds,
          approvedAt: sanitized.approvedAt,
          bankAccount: sanitized.bankAccount,
        },
      });

    touchState();
    res.json({ ok: true, vendor, version: stateVersion });
  } catch (err: any) {
    console.error('Error upserting vendor:', err);
    res.status(500).json({ error: err?.message || 'Failed to upsert vendor' });
  }
});

// Add a review
apiRouter.post('/reviews', async (req, res) => {
  try {
    await ensureSeeded();
    const db = await getDb();
    const review = req.body as Review;
    if (!review || !review.id) {
      return res.status(400).json({ error: 'Missing review ID' });
    }

    await db.insert(reviewsTable).values(review).onConflictDoNothing();

    // Recalculate average rating for the product
    const allProdReviews = await db
      .select()
      .from(reviewsTable)
      .where(eq(reviewsTable.productId, review.productId));

    if (allProdReviews.length > 0) {
      const avg =
        allProdReviews.reduce((sum, r) => sum + r.rating, 0) / allProdReviews.length;
      await db
        .update(productsTable)
        .set({
          rating: Number(avg.toFixed(1)),
          reviewCount: allProdReviews.length,
        })
        .where(eq(productsTable.id, review.productId));
    }

    touchState();
    res.json({ ok: true, review, version: stateVersion });
  } catch (err: any) {
    console.error('Error creating review:', err);
    res.status(500).json({ error: err?.message || 'Failed to create review' });
  }
});

// Register a user (Client, Vendor user, Admin)
apiRouter.post('/users', async (req, res) => {
  try {
    await ensureSeeded();
    const db = await getDb();
    const user = req.body as UserAccount;
    if (!user || !user.id) {
      return res.status(400).json({ error: 'Missing user ID' });
    }

    // Strong Password Enforcement on user registration or password change
    const existingUserRows = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.id, user.id));
    const existingUser = existingUserRows[0];
    const isPasswordBeingCreatedOrChanged =
      !existingUser || (user.password && user.password !== existingUser.password);

    if (isPasswordBeingCreatedOrChanged) {
      const strength = evaluatePasswordStrength((user.password || '').trim());
      if (!strength.isValid) {
        return res.status(400).json({
          ok: false,
          error: 'WEAK_PASSWORD',
          message: strength.errorMessage || 'يرجى إدخال كلمة مرور قوية.',
        });
      }
      user.password = user.password.trim();
    }

    // Server-side Phone Duplication Check for User
    if (user.phone && user.phone.trim()) {
      const candidateNorm = normalizePhoneNumber(user.phone);
      if (candidateNorm) {
        const [existingUsers, existingVendors] = await Promise.all([
          db.select().from(usersTable),
          db.select().from(vendorsTable),
        ]);

        const dupUser = existingUsers.find(
          (u) => u.id !== user.id && normalizePhoneNumber(u.phone) === candidateNorm
        );
        if (dupUser) {
          const roleLabel = dupUser.role === 'VENDOR' ? 'مورد' : dupUser.role === 'ADMIN' ? 'مدير' : 'عميل';
          return res.status(409).json({
            ok: false,
            error: 'DUPLICATE_PHONE',
            message: `رقم الجوال مسجل مسبقاً لحساب ${roleLabel} آخر ("${dupUser.name}"). لا يُسمح بتكرار أرقام الهواتف.`
          });
        }

        const dupVendor = existingVendors.find(
          (v) => (user.vendorId ? v.id !== user.vendorId : true) && normalizePhoneNumber(v.phone) === candidateNorm
        );
        if (dupVendor) {
          return res.status(409).json({
            ok: false,
            error: 'DUPLICATE_PHONE',
            message: `رقم الجوال مسجل مسبقاً لمتجر مورد ("${dupVendor.name}"). يرجى استخدام رقم جوال آخر.`
          });
        }
      }
    }

    await db
      .insert(usersTable)
      .values(user)
      .onConflictDoUpdate({
        target: usersTable.id,
        set: {
          name: user.name,
          username: user.username,
          password: user.password,
          role: user.role,
          vendorId: user.vendorId,
          phone: user.phone,
          city: user.city,
          address: user.address,
          lat: user.lat,
          lng: user.lng,
          paymentInfo: user.paymentInfo ?? null,
        },
      });
    touchState();
    res.json({ ok: true, user, version: stateVersion });
  } catch (err: any) {
    console.error('Error creating user:', err);
    res.status(500).json({ error: err?.message || 'Failed to create user' });
  }
});

// Check if a phone number is already registered
apiRouter.get('/check-phone', async (req, res) => {
  try {
    await ensureSeeded();
    const db = await getDb();
    const rawPhone = req.query.phone as string;
    const excludeUserId = req.query.excludeUserId as string | undefined;
    const excludeVendorId = req.query.excludeVendorId as string | undefined;

    if (!rawPhone || !rawPhone.trim()) {
      return res.json({ available: true });
    }

    const norm = normalizePhoneNumber(rawPhone);
    if (!norm) {
      return res.json({ available: true });
    }

    const [userRows, vendorRows] = await Promise.all([
      db.select().from(usersTable),
      db.select().from(vendorsTable),
    ]);

    const dupVendor = vendorRows.find(
      (v) => (excludeVendorId ? v.id !== excludeVendorId : true) && normalizePhoneNumber(v.phone) === norm
    );
    if (dupVendor) {
      return res.json({
        available: false,
        conflictType: 'VENDOR',
        conflictName: dupVendor.name,
        message: `رقم الجوال مسجل مسبقاً لمتجر مورد ("${dupVendor.name}").`
      });
    }

    const dupUser = userRows.find(
      (u) =>
        (excludeUserId ? u.id !== excludeUserId : true) &&
        (excludeVendorId ? u.vendorId !== excludeVendorId : true) &&
        normalizePhoneNumber(u.phone) === norm
    );
    if (dupUser) {
      const roleLabel = dupUser.role === 'VENDOR' ? 'مورد' : dupUser.role === 'ADMIN' ? 'مدير' : 'عميل';
      return res.json({
        available: false,
        conflictType: 'USER',
        conflictName: dupUser.name,
        message: `رقم الجوال مسجل مسبقاً لحساب ${roleLabel} ("${dupUser.name}").`
      });
    }

    return res.json({ available: true });
  } catch (err: any) {
    console.error('Error checking phone uniqueness:', err);
    res.status(500).json({ error: err?.message || 'Failed to check phone' });
  }
});

// Categories Management (Add, Update, Delete)
apiRouter.post('/categories', async (req, res) => {
  try {
    await ensureSeeded();
    const db = await getDb();
    const cat = req.body as Category;
    if (!cat.id || !cat.name) {
      return res.status(400).json({ error: 'Missing category id or name' });
    }

    await db
      .insert(categoriesTable)
      .values({
        id: cat.id,
        name: cat.name,
        description: cat.description || '',
        icon: cat.icon || 'UtensilsCrossed',
      })
      .onConflictDoUpdate({
        target: categoriesTable.id,
        set: {
          name: cat.name,
          description: cat.description || '',
          icon: cat.icon || 'UtensilsCrossed',
        },
      });

    touchState();
    res.json({ ok: true, category: cat, version: stateVersion });
  } catch (err: any) {
    console.error('Error creating category:', err);
    res.status(500).json({ error: err?.message || 'Failed to create category' });
  }
});

apiRouter.put('/categories/:id', async (req, res) => {
  try {
    await ensureSeeded();
    const db = await getDb();
    const { id } = req.params;
    const cat = req.body as Partial<Category>;

    await db
      .update(categoriesTable)
      .set({
        ...(cat.name ? { name: cat.name } : {}),
        ...(cat.description !== undefined ? { description: cat.description } : {}),
        ...(cat.icon ? { icon: cat.icon } : {}),
      })
      .where(eq(categoriesTable.id, id));

    touchState();
    res.json({ ok: true, version: stateVersion });
  } catch (err: any) {
    console.error('Error updating category:', err);
    res.status(500).json({ error: err?.message || 'Failed to update category' });
  }
});

apiRouter.delete('/categories/:id', async (req, res) => {
  try {
    await ensureSeeded();
    const db = await getDb();
    const { id } = req.params;

    await db.delete(categoriesTable).where(eq(categoriesTable.id, id));

    touchState();
    res.json({ ok: true, version: stateVersion });
  } catch (err: any) {
    console.error('Error deleting category:', err);
    res.status(500).json({ error: err?.message || 'Failed to delete category' });
  }
});

// Update Platform Settings
apiRouter.post('/settings', async (req, res) => {
  try {
    await ensureSeeded();
    const db = await getDb();
    const settings = req.body as PlatformSettings;
    const dbPayload: any = {
      id: 'default',
      taxPercentage: typeof settings.taxPercentage === 'number' ? settings.taxPercentage : 15,
      defaultDeliveryFee: typeof settings.defaultDeliveryFee === 'number' ? settings.defaultDeliveryFee : 15,
      defaultCommissionRate: typeof settings.defaultCommissionRate === 'number' ? settings.defaultCommissionRate : 10,
      baseDeliveryFeeKm: typeof settings.baseDeliveryFeeKm === 'number' ? settings.baseDeliveryFeeKm : 1.5,
    };
    if (settings.theme) {
      dbPayload.announcementBanner = JSON.stringify(settings.theme);
    }
    await db
      .insert(platformSettingsTable)
      .values(dbPayload)
      .onConflictDoUpdate({
        target: platformSettingsTable.id,
        set: dbPayload,
      });

    touchState();
    res.json({ ok: true, settings, version: stateVersion });
  } catch (err: any) {
    console.error('Error updating settings:', err);
    res.status(500).json({ error: err?.message || 'Failed to update settings' });
  }
});

// Bulk Safe Sync (Upsert, Never Blind Delete)
apiRouter.post('/sync', async (req, res) => {
  try {
    await ensureSeeded();
    const db = await getDb();
    const {
      users,
      vendors,
      categories,
      products,
      orders,
      reviews,
      platformSettings,
    } = req.body as {
      users?: UserAccount[];
      vendors?: Vendor[];
      categories?: Category[];
      products?: Product[];
      orders?: Order[];
      reviews?: Review[];
      platformSettings?: PlatformSettings;
    };

    if (Array.isArray(products) && products.length > 0) {
      for (const p of products) {
        const s = sanitizeProductForDb(p);
        await db
          .insert(productsTable)
          .values(s)
          .onConflictDoUpdate({
            target: productsTable.id,
            set: {
              name: s.name,
              description: s.description,
              price: s.price,
              stock: s.stock,
              image: s.image,
              status: s.status,
              unit: s.unit,
              prepTimeMinutes: s.prepTimeMinutes,
              rating: s.rating,
              reviewCount: s.reviewCount,
              categoryId: s.categoryId,
            },
          });
      }
    }

    if (Array.isArray(vendors) && vendors.length > 0) {
      for (const v of vendors) {
        const s = sanitizeVendorForDb(v);
        await db
          .insert(vendorsTable)
          .values(s)
          .onConflictDoUpdate({
            target: vendorsTable.id,
            set: {
              name: s.name,
              ownerName: s.ownerName,
              phone: s.phone,
              status: s.status,
              rejectionReason: s.rejectionReason,
              suspensionReason: s.suspensionReason,
              isHidden: s.isHidden,
              hideContactDetails: s.hideContactDetails,
              commissionRate: s.commissionRate,
              rating: s.rating,
              city: s.city,
              address: s.address,
              lat: s.lat,
              lng: s.lng,
            },
          });
      }
    }

    if (Array.isArray(orders) && orders.length > 0) {
      for (const o of orders) {
        await db.insert(ordersTable).values(o).onConflictDoUpdate({
          target: ordersTable.id,
          set: {
            status: o.status,
            driverLat: o.driverLat,
            driverLng: o.driverLng,
          },
        });
      }
    }

    if (Array.isArray(categories) && categories.length > 0) {
      for (const c of categories) {
        await db
          .insert(categoriesTable)
          .values({
            id: c.id,
            name: c.name,
            description: c.description || '',
            icon: c.icon || 'UtensilsCrossed',
          })
          .onConflictDoUpdate({
            target: categoriesTable.id,
            set: {
              name: c.name,
              description: c.description || '',
              icon: c.icon || 'UtensilsCrossed',
            },
          });
      }
    }

    if (Array.isArray(users) && users.length > 0) {
      for (const u of users) {
        await db.insert(usersTable).values(u).onConflictDoNothing();
      }
    }

    if (platformSettings) {
      await db
        .insert(platformSettingsTable)
        .values({ id: 'default', ...platformSettings })
        .onConflictDoUpdate({
          target: platformSettingsTable.id,
          set: platformSettings,
        });
    }

    touchState();
    res.json({ ok: true, version: stateVersion });
  } catch (err: any) {
    console.error('Error syncing state to PostgreSQL:', err);
    res.status(500).json({ error: err?.message || 'Failed to sync state' });
  }
});

// Submit a Password Reset Request (Client or Vendor)
apiRouter.post('/password-reset-requests', async (req, res) => {
  try {
    await ensureSeeded();
    const db = await getDb();
    const { usernameOrPhone, userNote, role } = req.body as {
      usernameOrPhone?: string;
      userNote?: string;
      role?: string;
    };

    if (!usernameOrPhone || !usernameOrPhone.trim()) {
      return res.status(400).json({ error: 'يرجى إدخال اسم المستخدم أو رقم الجوال' });
    }

    const term = usernameOrPhone.trim().toLowerCase();

    // Look up the user in database
    const allUsers = await db.select().from(usersTable);
    const matchedUser = allUsers.find(
      (u) =>
        u.username.toLowerCase() === term ||
        (u.phone && u.phone.replace(/\s+/g, '') === term.replace(/\s+/g, ''))
    );

    if (!matchedUser) {
      return res.status(404).json({
        error: 'لم نتمكن من العثور على حساب مسجل بهذا الاسم أو رقم الجوال. يرجى التأكد من البيانات أو التواصل مع الإدارة.',
      });
    }

    const newRequest: PasswordResetRequest = {
      id: `reset-${Date.now()}`,
      userId: matchedUser.id,
      username: matchedUser.username,
      name: matchedUser.name,
      userRole: matchedUser.role as PasswordResetRequest['userRole'],
      phone: matchedUser.phone || undefined,
      userNote: userNote?.trim() || undefined,
      requestedAt: new Date().toISOString(),
      status: 'PENDING',
    };

    await db.insert(passwordResetRequestsTable).values(newRequest);
    touchState();

    res.json({
      ok: true,
      message: 'تم إرسال طلب استعادة كلمة المرور إلى إدارة المنصة بنجاح. سيتم مراجعة الطلب وتعيين كلمة المرور.',
      request: newRequest,
      version: stateVersion,
    });
  } catch (err: any) {
    console.error('Error creating password reset request:', err);
    res.status(500).json({ error: err?.message || 'فشل إرسال طلب استعادة كلمة المرور' });
  }
});

// Admin resolves/rejects a password reset request
apiRouter.patch('/password-reset-requests/:id', async (req, res) => {
  try {
    await ensureSeeded();
    const db = await getDb();
    const { id } = req.params;
    const { action, newPassword, adminNotes, adminName } = req.body as {
      action: 'APPROVE' | 'REJECT';
      newPassword?: string;
      adminNotes?: string;
      adminName?: string;
    };

    const targetRequests = await db
      .select()
      .from(passwordResetRequestsTable)
      .where(eq(passwordResetRequestsTable.id, id));

    if (targetRequests.length === 0) {
      return res.status(404).json({ error: 'طلب استعادة كلمة المرور غير موجود' });
    }

    const resetReq = targetRequests[0];
    const now = new Date().toISOString();

    if (action === 'APPROVE') {
      const finalPassword = (newPassword && newPassword.trim()) || generateStrongPassword(12);
      const strength = evaluatePasswordStrength(finalPassword);
      if (!strength.isValid) {
        return res.status(400).json({
          error: strength.errorMessage || 'يرجى تعيين كلمة مرور قوية.',
        });
      }

      // 1. Update the user password in usersTable
      await db
        .update(usersTable)
        .set({ password: finalPassword })
        .where(eq(usersTable.id, resetReq.userId));

      // 2. Mark request as RESOLVED
      await db
        .update(passwordResetRequestsTable)
        .set({
          status: 'RESOLVED',
          resolvedAt: now,
          resolvedBy: adminName || 'المدير العام',
          tempPassword: finalPassword,
          adminNotes: adminNotes || 'تم تعيين كلمة المرور بنجاح بواسطة المدير',
        })
        .where(eq(passwordResetRequestsTable.id, id));

      touchState();
      return res.json({
        ok: true,
        message: `تم إعادة تعيين كلمة المرور للمستخدم (${resetReq.username}) إلى: ${finalPassword}`,
        newPassword: finalPassword,
        version: stateVersion,
      });
    } else {
      // REJECT action
      await db
        .update(passwordResetRequestsTable)
        .set({
          status: 'REJECTED',
          resolvedAt: now,
          resolvedBy: adminName || 'المدير العام',
          adminNotes: adminNotes || 'تم رفض طلب استعادة كلمة المرور لعدم تطابق البيانات',
        })
        .where(eq(passwordResetRequestsTable.id, id));

      touchState();
      return res.json({
        ok: true,
        message: 'تم رفض طلب استعادة كلمة المرور',
        version: stateVersion,
      });
    }
  } catch (err: any) {
    console.error('Error handling password reset request:', err);
    res.status(500).json({ error: err?.message || 'فشل معالجة طلب استعادة كلمة المرور' });
  }
});

// Admin Direct Password Reset for any user
apiRouter.post('/admin/reset-user-password', async (req, res) => {
  try {
    await ensureSeeded();
    const db = await getDb();
    const { userId, newPassword, adminName } = req.body as {
      userId: string;
      newPassword: string;
      adminName?: string;
    };

    if (!userId || !newPassword || !newPassword.trim()) {
      return res.status(400).json({ error: 'معرف المستخدم وكلمة المرور الجديدة مطلوبان' });
    }

    const strength = evaluatePasswordStrength(newPassword.trim());
    if (!strength.isValid) {
      return res.status(400).json({
        error: strength.errorMessage || 'يرجى تعيين كلمة مرور قوية.',
      });
    }

    const userRows = await db.select().from(usersTable).where(eq(usersTable.id, userId));
    if (userRows.length === 0) {
      return res.status(404).json({ error: 'المستخدم غير موجود' });
    }

    const targetUser = userRows[0];
    await db
      .update(usersTable)
      .set({ password: newPassword.trim() })
      .where(eq(usersTable.id, userId));

    touchState();
    res.json({
      ok: true,
      message: `تم تحديث كلمة المرور للمستخدم (${targetUser.name}) بنجاح`,
      version: stateVersion,
    });
  } catch (err: any) {
    console.error('Error directly resetting user password:', err);
    res.status(500).json({ error: err?.message || 'فشل تعيين كلمة المرور' });
  }
});

// Verify User for Password Reset
apiRouter.post('/auth/verify-user-for-reset', async (req, res) => {
  try {
    await ensureSeeded();
    const db = await getDb();
    const { usernameOrPhone } = req.body as { usernameOrPhone?: string };

    if (!usernameOrPhone || !usernameOrPhone.trim()) {
      return res.status(400).json({ error: 'يرجى إدخال اسم المستخدم أو رقم الجوال' });
    }

    const term = usernameOrPhone.trim().toLowerCase();
    const allUsers = await db.select().from(usersTable);
    const matchedUser = allUsers.find(
      (u) =>
        u.username.toLowerCase() === term ||
        (u.phone && u.phone.replace(/\s+/g, '') === term.replace(/\s+/g, ''))
    );

    if (!matchedUser) {
      return res.status(404).json({
        error: 'لم نتمكن من العثور على حساب مسجل بهذا الاسم أو رقم الجوال. يرجى التأكد من البيانات المدخلة.',
      });
    }

    res.json({
      ok: true,
      user: {
        id: matchedUser.id,
        name: matchedUser.name,
        username: matchedUser.username,
        role: matchedUser.role,
        phone: matchedUser.phone || '0501112233',
        city: matchedUser.city,
      },
    });
  } catch (err: any) {
    console.error('Error verifying user:', err);
    res.status(500).json({ error: err?.message || 'فشل التحقق من المستخدم' });
  }
});

// Self-service Reset Password with Phone Dispatch (Client or Vendor)
apiRouter.post('/auth/reset-password-with-phone', async (req, res) => {
  try {
    await ensureSeeded();
    const db = await getDb();
    const { usernameOrPhone, newPassword, targetPhone } = req.body as {
      usernameOrPhone?: string;
      newPassword?: string;
      targetPhone?: string;
    };

    if (!usernameOrPhone || !usernameOrPhone.trim()) {
      return res.status(400).json({ error: 'يرجى إدخال اسم المستخدم أو رقم الجوال' });
    }
    const phoneResetStrength = evaluatePasswordStrength((newPassword || '').trim());
    if (!phoneResetStrength.isValid) {
      return res.status(400).json({
        error: phoneResetStrength.errorMessage || 'يرجى إدخال كلمة مرور قوية.',
      });
    }

    const term = usernameOrPhone.trim().toLowerCase();
    const allUsers = await db.select().from(usersTable);
    const matchedUser = allUsers.find(
      (u) =>
        u.username.toLowerCase() === term ||
        (u.phone && u.phone.replace(/\s+/g, '') === term.replace(/\s+/g, ''))
    );

    if (!matchedUser) {
      return res.status(404).json({
        error: 'لم يتم العثور على حساب مطابق في النظام.',
      });
    }

    const finalPassword = newPassword.trim();
    let clientPhone = matchedUser.phone || '0501112233';

    if (targetPhone && targetPhone.trim() && targetPhone.trim() !== matchedUser.phone) {
      const candidateNorm = normalizePhoneNumber(targetPhone.trim());
      const allVendors = await db.select().from(vendorsTable);

      const dupUser = allUsers.find(
        (u) => u.id !== matchedUser.id && normalizePhoneNumber(u.phone) === candidateNorm
      );
      if (dupUser) {
        return res.status(409).json({
          error: `رقم الجوال (${targetPhone.trim()}) مسجل مسبقاً لحساب آخر ("${dupUser.name}"). لا يُسمح بتكرار أرقام الهواتف.`
        });
      }

      const dupVendor = allVendors.find(
        (v) => (matchedUser.vendorId ? v.id !== matchedUser.vendorId : true) && normalizePhoneNumber(v.phone) === candidateNorm
      );
      if (dupVendor) {
        return res.status(409).json({
          error: `رقم الجوال (${targetPhone.trim()}) مسجل مسبقاً لمتجر مورد آخر ("${dupVendor.name}"). لا يُسمح بتكرار أرقام الهواتف.`
        });
      }

      clientPhone = targetPhone.trim();
    }

    const now = new Date().toISOString();

    // 1. Update user password (and phone if provided) in usersTable
    await db
      .update(usersTable)
      .set({ password: finalPassword, phone: clientPhone })
      .where(eq(usersTable.id, matchedUser.id));

    // 2. Record this reset event in passwordResetRequestsTable as RESOLVED
    const resetRecord: PasswordResetRequest = {
      id: `reset-sms-${Date.now()}`,
      userId: matchedUser.id,
      username: matchedUser.username,
      name: matchedUser.name,
      userRole: matchedUser.role as PasswordResetRequest['userRole'],
      phone: clientPhone,
      userNote: 'تم طلب إعادة التعيين من العميل وتحديث كلمة المرور وإرسالها لجواله عبر SMS و WhatsApp',
      requestedAt: now,
      status: 'RESOLVED',
      resolvedAt: now,
      resolvedBy: 'النظام الآلي (تحقق الجوال)',
      adminNotes: `تم تجهيز رسالة التحقق والرمز الجديد وإرسالها إلى رقم هاتف العميل: ${clientPhone}`,
      tempPassword: finalPassword,
    };

    await db.insert(passwordResetRequestsTable).values(resetRecord);
    touchState();

    const smsMessage = `سوق الأسر المنتجة: مرحباً ${matchedUser.name}، تم تغيير كلمة المرور لحسابك (@${matchedUser.username}) بنجاح. كلمة المرور الجديدة هي: [ ${finalPassword} ]. يرجى الاحتفاظ بها وتسجيل الدخول الآن.`;

    res.json({
      ok: true,
      message: `تم تحديث كلمة المرور وتجهيز إرسالها إلى رقم جوال العميل: ${clientPhone}`,
      user: {
        id: matchedUser.id,
        name: matchedUser.name,
        username: matchedUser.username,
        role: matchedUser.role,
        phone: clientPhone,
      },
      newPassword: finalPassword,
      smsMessage,
      phone: clientPhone,
      version: stateVersion,
    });
  } catch (err: any) {
    console.error('Error resetting password with phone:', err);
    res.status(500).json({ error: err?.message || 'فشل تحديث كلمة المرور' });
  }
});

// Router-level JSON error handler so unexpected errors never drop the serverless function
apiRouter.use(
  (
    err: any,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction
  ) => {
    console.error('Unhandled apiRouter error:', err);
    if (res.headersSent) {
      return;
    }
    const status =
      typeof err?.status === 'number' && err.status >= 400 && err.status < 600
        ? err.status
        : 500;
    res.status(status).json({
      ok: false,
      error: err?.message || 'حدث خطأ غير متوقع في الخادم',
    });
  }
);

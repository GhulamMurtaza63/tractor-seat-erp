// Hybrid Database Adapter (LocalStorage Mock Fallback vs. Supabase PostgreSQL)
// Tractor Seat Cover Business Management System — v2.0
import { createClient } from '@supabase/supabase-js';

// Get Supabase credentials if defined in .env
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const isSupabaseConfigured = supabaseUrl !== '' && supabaseAnonKey !== '';

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

// ==========================================
// EXPENSE CATEGORIES — 3 GROUPS
// ==========================================

export const EXPENSE_CATEGORIES = {
  material: [
    'ریگزین شو',
    'سادہ ریگزین',
    'جیب والی ریگزین',
    'فومی ریگزین',
    'لیس سیمی',
    'لیس برشی',
    'لیس کنگری',
    'لیس پردہ',
    'ویلوٹ کپڑا',
    'فوم',
    'پلاسٹک گولا',
    'زین پٹی',
    'کوکا',
    'بریک دھاگہ',
    'موٹا دھاگہ',
    'پیکجنگ شاپر',
    'پولیتھین کپڑا',
    'پھول',
    'ستارے',
    'شیشے',
  ],
  business: [
    'دکان کرایہ',
    'بجلی بل',
    'فون کال بل',
    'ڈلیوری چارجز',
    'پیٹرول خرچ',
  ],
  labor: [
    'کاریگر کی سلائی مزدوری',
    'جیب مزدوری',
    'کٹائی مزدوری',
    'کوکا لگائی مزدوری',
  ],
};

export const ALL_EXPENSE_CATEGORIES = [
  ...EXPENSE_CATEGORIES.material,
  ...EXPENSE_CATEGORIES.business,
  ...EXPENSE_CATEGORIES.labor,
];

export const getExpenseCategoryGroup = (category: string): 'material' | 'business' | 'labor' | 'other' => {
  if (EXPENSE_CATEGORIES.material.includes(category)) return 'material';
  if (EXPENSE_CATEGORIES.business.includes(category)) return 'business';
  if (EXPENSE_CATEGORIES.labor.includes(category)) return 'labor';
  return 'other';
};

// ==========================================
// TRACTOR MODELS & PRODUCT TYPES
// ==========================================

export const TRACTOR_MODELS = ['میسی 375', 'میسی 240', 'غازی', 'فیئٹ', 'روسی'];
export const PRODUCT_TYPES = ['کوکا', 'ڈبل چالر کوکا', 'سادہ', 'پھول والی', 'کپڑے والی'];

// ==========================================
// MOCK DATA SEED INITIALIZATION
// ==========================================

const DEFAULT_USERS = [
  { id: 'u1', name: 'مالک (ایڈمن)', mobile_number: '03001234567', password: 'admin', role: 'admin' },
  { id: 'u2', name: 'اسٹاف یوزر', mobile_number: '03007654321', password: 'staff', role: 'staff' }
];

const DEFAULT_CUSTOMERS = [
  { id: 'c1', customer_code: 'CUST-001', name: 'احمد فاروق', mobile_number: '03214567890', city: 'لاہور', address: 'ملتان روڈ، نزد اسکیم موڑ', created_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString() },
  { id: 'c2', customer_code: 'CUST-002', name: 'گلزار خان', mobile_number: '03339876543', city: 'پشاور', address: 'کارخانو مارکیٹ', created_at: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString() },
  { id: 'c3', customer_code: 'CUST-003', name: 'سلیم محمد', mobile_number: '03451122334', city: 'فیصل آباد', address: 'سرگودھا روڈ، نزد لاری اڈا', created_at: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString() },
  { id: 'c4', customer_code: 'CUST-004', name: 'علی اینڈ سنز', mobile_number: '03008889991', city: 'گوجرانوالہ', address: 'جی ٹی روڈ، ہول سیل مارکیٹ', created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString() }
];

// Helper to build product seeds
function makeProduct(id: string, code: string, name: string, tractorModel: string, productType: string, purchasePrice: number, salePrice: number, stock: number) {
  return {
    id,
    product_code: code,
    name,
    category: 'ٹریکٹر سیٹ کور',
    tractor_model: tractorModel,
    product_type: productType,
    purchase_price: purchasePrice,
    sale_price: salePrice,
    stock_quantity: stock,
    min_stock_alert: 20,
  };
}

const DEFAULT_PRODUCTS = [
  // MASSEY FERGUSON 375
  makeProduct('p1',  'MF375-KK',  'میسی 375 کوکا',           'میسی 375', 'کوکا',          1100, 1600, 150),
  makeProduct('p2',  'MF375-DK',  'میسی 375 ڈبل چالر کوکا',  'میسی 375', 'ڈبل چالر کوکا', 1400, 2000, 80),
  makeProduct('p3',  'MF375-SD',  'میسی 375 سادہ',            'میسی 375', 'سادہ',           800,  1250, 200),
  makeProduct('p4',  'MF375-PH',  'میسی 375 پھول والی',       'میسی 375', 'پھول والی',      1300, 1900, 120),
  makeProduct('p5',  'MF375-KP',  'میسی 375 کپڑے والی',      'میسی 375', 'کپڑے والی',     1200, 1750, 90),
  // MASSEY FERGUSON 240
  makeProduct('p6',  'MF240-KK',  'میسی 240 کوکا',           'میسی 240', 'کوکا',          1050, 1550, 130),
  makeProduct('p7',  'MF240-DK',  'میسی 240 ڈبل چالر کوکا',  'میسی 240', 'ڈبل چالر کوکا', 1350, 1950, 70),
  makeProduct('p8',  'MF240-SD',  'میسی 240 سادہ',            'میسی 240', 'سادہ',           750,  1200, 180),
  makeProduct('p9',  'MF240-PH',  'میسی 240 پھول والی',       'میسی 240', 'پھول والی',      1250, 1850, 100),
  makeProduct('p10', 'MF240-KP',  'میسی 240 کپڑے والی',      'میسی 240', 'کپڑے والی',     1150, 1700, 85),
  // GHAZI TRACTOR
  makeProduct('p11', 'GZ-KK',    'غازی کوکا',               'غازی',    'کوکا',          1000, 1500, 110),
  makeProduct('p12', 'GZ-DK',    'غازی ڈبل چالر کوکا',      'غازی',    'ڈبل چالر کوکا', 1300, 1900, 60),
  makeProduct('p13', 'GZ-SD',    'غازی سادہ',                'غازی',    'سادہ',           700,  1150, 160),
  makeProduct('p14', 'GZ-PH',    'غازی پھول والی',           'غازی',    'پھول والی',      1200, 1800, 90),
  makeProduct('p15', 'GZ-KP',    'غازی کپڑے والی',          'غازی',    'کپڑے والی',     1100, 1650, 75),
  // FIAT TRACTOR
  makeProduct('p16', 'FT-KK',    'فیئٹ کوکا',               'فیئٹ',    'کوکا',          1050, 1550, 95),
  makeProduct('p17', 'FT-DK',    'فیئٹ ڈبل چالر کوکا',      'فیئٹ',    'ڈبل چالر کوکا', 1350, 1950, 50),
  makeProduct('p18', 'FT-SD',    'فیئٹ سادہ',                'فیئٹ',    'سادہ',           720,  1170, 140),
  makeProduct('p19', 'FT-PH',    'فیئٹ پھول والی',           'فیئٹ',    'پھول والی',      1220, 1820, 80),
  makeProduct('p20', 'FT-KP',    'فیئٹ کپڑے والی',          'فیئٹ',    'کپڑے والی',     1120, 1660, 65),
  // RUSSIAN TRACTOR
  makeProduct('p21', 'RS-KK',    'روسی کوکا',               'روسی',    'کوکا',          950,  1450, 85),
  makeProduct('p22', 'RS-DK',    'روسی ڈبل چالر کوکا',      'روسی',    'ڈبل چالر کوکا', 1250, 1850, 45),
  makeProduct('p23', 'RS-SD',    'روسی سادہ',                'روسی',    'سادہ',           680,  1130, 130),
  makeProduct('p24', 'RS-PH',    'روسی پھول والی',           'روسی',    'پھول والی',      1180, 1760, 70),
  makeProduct('p25', 'RS-KP',    'روسی کپڑے والی',          'روسی',    'کپڑے والی',     1080, 1620, 55),
];

const DEFAULT_STOCK_MOVEMENTS = [
  { id: 'sm1', product_id: 'p1', type: 'IN', quantity: 150, reason: 'ابتدائی اسٹاک', created_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString() },
  { id: 'sm2', product_id: 'p3', type: 'IN', quantity: 200, reason: 'ابتدائی اسٹاک', created_at: new Date(Date.now() - 28 * 24 * 60 * 60 * 1000).toISOString() },
  { id: 'sm3', product_id: 'p6', type: 'IN', quantity: 130, reason: 'ابتدائی اسٹاک', created_at: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString() },
];

const DEFAULT_SALES = [
  { id: 's1', invoice_number: 'INV-2026-0001', customer_id: 'c1', total_amount: 9600, paid_amount: 7000, due_amount: 2600, status: 'COMPLETED', created_by: 'u1', created_at: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString() },
  { id: 's2', invoice_number: 'INV-2026-0002', customer_id: 'c2', total_amount: 15500, paid_amount: 15500, due_amount: 0, status: 'COMPLETED', created_by: 'u2', created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString() },
  { id: 's3', invoice_number: 'INV-2026-0003', customer_id: 'c3', total_amount: 5250, paid_amount: 0, due_amount: 5250, status: 'COMPLETED', created_by: 'u1', created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() }
];

const DEFAULT_SALE_ITEMS = [
  { id: 'si1', sale_id: 's1', product_id: 'p1', quantity: 6, unit_price: 1600, total_price: 9600 },
  { id: 'si2', sale_id: 's2', product_id: 'p4', quantity: 5, unit_price: 1900, total_price: 9500 },
  { id: 'si3', sale_id: 's2', product_id: 'p8', quantity: 5, unit_price: 1200, total_price: 6000 },
  { id: 'si4', sale_id: 's3', product_id: 'p11', quantity: 3, unit_price: 1500, total_price: 4500 },
  { id: 'si5', sale_id: 's3', product_id: 'p13', quantity: 1, unit_price: 750, total_price: 750 },
];

const DEFAULT_EXPENSES = [
  { id: 'e1', category: 'دکان کرایہ', amount: 35000, date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], notes: 'فیکٹری کرایہ برائے جون', created_by: 'u1', created_at: new Date().toISOString() },
  { id: 'e2', category: 'بجلی بل', amount: 18500, date: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], notes: 'دکان اور فیکٹری بل', created_by: 'u1', created_at: new Date().toISOString() },
  { id: 'e3', category: 'ریگزین شو', amount: 45000, date: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], notes: 'ریگزین خریداری', created_by: 'u1', created_at: new Date().toISOString() },
  { id: 'e4', category: 'کاریگر کی سلائی مزدوری', amount: 28000, date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], notes: 'ماہانہ مزدوری', created_by: 'u1', created_at: new Date().toISOString() },
  { id: 'e5', category: 'فوم', amount: 22000, date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], notes: 'فوم خریداری', created_by: 'u1', created_at: new Date().toISOString() },
  { id: 'e6', category: 'پیٹرول خرچ', amount: 4500, date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], notes: 'ٹرانسپورٹ اور ڈلیوری', created_by: 'u2', created_at: new Date().toISOString() },
];

const DEFAULT_NOTIFICATIONS = [
  { id: 'n1', type: 'LOW_STOCK', message_ur: 'کچھ پروڈکٹس کا اسٹاک کم ہو رہا ہے۔', message_en: 'Some products are running low on stock.', read: false, created_at: new Date().toISOString() },
  { id: 'n2', type: 'OUTSTANDING', message_ur: 'کسٹمر "سلیم محمد" کا بقایا 5,250 روپے واجب الادا ہے۔', message_en: 'Customer "Saleem Muhammad" has an outstanding of Rs. 5,250.', read: false, created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() }
];

const DEFAULT_SETTINGS = {
  company_name: 'ٹریکٹر سیٹ کور مینوفیکچرنگ کمپنی',
  company_logo_base64: '',
  company_address: 'گارڈن ٹاؤن، لاہور، پاکستان',
  company_phone: '03001234567',
  updated_at: new Date().toISOString()
};

// ==========================================
// LOCAL STORAGE MANAGER UTILITIES
// ==========================================

function getLocalStorageData<T>(key: string, defaultData: T): T {
  if (typeof window === 'undefined') return defaultData;
  const item = localStorage.getItem(key);
  if (!item) {
    localStorage.setItem(key, JSON.stringify(defaultData));
    return defaultData;
  }
  try {
    return JSON.parse(item) as T;
  } catch (e) {
    return defaultData;
  }
}

function setLocalStorageData<T>(key: string, data: T) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(key, JSON.stringify(data));
}

// Safe migration — add new fields to existing products without removing any records
function migrateProductsV2() {
  if (typeof window === 'undefined') return;
  const raw = localStorage.getItem('products');
  if (!raw) return;
  try {
    const prods: any[] = JSON.parse(raw);
    // Check if migration needed
    const needsMigration = prods.some(p => !p.tractor_model || !p.product_type);
    if (!needsMigration) return;
    const migrated = prods.map(p => ({
      tractor_model: p.tractor_model || 'میسی 375',
      product_type: p.product_type || 'سادہ',
      ...p,
    }));
    localStorage.setItem('products', JSON.stringify(migrated));
  } catch (_) {}
}

// Initialize LocalStorage DB with Default Seeds on first access
export const initLocalStorageDB = () => {
  if (typeof window === 'undefined') return;

  // Only seed if keys don't exist yet (safe — never overwrites existing data)
  if (!localStorage.getItem('users')) setLocalStorageData('users', DEFAULT_USERS);
  if (!localStorage.getItem('customers')) setLocalStorageData('customers', DEFAULT_CUSTOMERS);
  if (!localStorage.getItem('products')) setLocalStorageData('products', DEFAULT_PRODUCTS);
  if (!localStorage.getItem('stock')) setLocalStorageData('stock', DEFAULT_STOCK_MOVEMENTS);
  if (!localStorage.getItem('sales')) setLocalStorageData('sales', DEFAULT_SALES);
  if (!localStorage.getItem('sale_items')) setLocalStorageData('sale_items', DEFAULT_SALE_ITEMS);
  if (!localStorage.getItem('expenses')) setLocalStorageData('expenses', DEFAULT_EXPENSES);
  if (!localStorage.getItem('notifications')) setLocalStorageData('notifications', DEFAULT_NOTIFICATIONS);
  if (!localStorage.getItem('settings')) setLocalStorageData('settings', DEFAULT_SETTINGS);

  // Safe migration: add new product fields to existing records
  migrateProductsV2();
};

// ==========================================
// DB ADAPTER INTERFACE DEFINITION
// ==========================================

export const dbAdapter = {
  // Database Initializer
  initLocalStorageDB,

  // Auth Operations
  auth: {
    async login(mobileNumber: string, password: string) {
      initLocalStorageDB();
      const users = getLocalStorageData('users', DEFAULT_USERS);
      const user = users.find(u => u.mobile_number === mobileNumber && u.password === password);
      if (!user) throw new Error('Incorrect credentials');
      if (typeof window !== 'undefined') {
        localStorage.setItem('currentUser', JSON.stringify(user));
      }
      return user;
    },

    getCurrentUser() {
      if (typeof window === 'undefined') return null;
      const user = localStorage.getItem('currentUser');
      return user ? JSON.parse(user) : null;
    },

    logout() {
      if (typeof window === 'undefined') return;
      localStorage.removeItem('currentUser');
    },

    rememberUser(mobileNumber: string) {
      if (typeof window === 'undefined') return;
      localStorage.setItem('remembered_mobile', mobileNumber);
    },

    getRememberedUser() {
      if (typeof window === 'undefined') return '';
      return localStorage.getItem('remembered_mobile') || '';
    }
  },

  // Customer Operations (CRM)
  customers: {
    async getAll() {
      initLocalStorageDB();
      return getLocalStorageData('customers', DEFAULT_CUSTOMERS);
    },

    async add(customerData: { name: string; mobile_number: string; city: string; address: string }) {
      initLocalStorageDB();
      const customers = getLocalStorageData('customers', DEFAULT_CUSTOMERS);
      const nextId = 'c' + (customers.length + 1);
      const code = 'CUST-' + String(customers.length + 1).padStart(3, '0');
      const newCustomer = {
        id: nextId, customer_code: code,
        name: customerData.name, mobile_number: customerData.mobile_number,
        city: customerData.city, address: customerData.address,
        created_at: new Date().toISOString()
      };
      customers.push(newCustomer);
      setLocalStorageData('customers', customers);
      return newCustomer;
    },

    async edit(id: string, customerData: { name: string; mobile_number: string; city: string; address: string }) {
      initLocalStorageDB();
      const customers = getLocalStorageData('customers', DEFAULT_CUSTOMERS);
      const idx = customers.findIndex(c => c.id === id);
      if (idx === -1) throw new Error('Customer not found');
      customers[idx] = { ...customers[idx], ...customerData };
      setLocalStorageData('customers', customers);
      return customers[idx];
    },

    async delete(id: string) {
      initLocalStorageDB();
      const customers = getLocalStorageData('customers', DEFAULT_CUSTOMERS);
      setLocalStorageData('customers', customers.filter(c => c.id !== id));
      return true;
    },

    async getLedger(customerId: string) {
      initLocalStorageDB();
      const sales = getLocalStorageData('sales', DEFAULT_SALES);
      const customerSales = sales.filter(s => s.customer_id === customerId);
      return {
        totalPurchases: customerSales.reduce((sum, s) => sum + s.total_amount, 0),
        totalPaid: customerSales.reduce((sum, s) => sum + s.paid_amount, 0),
        totalOutstanding: customerSales.reduce((sum, s) => sum + s.due_amount, 0),
        sales: customerSales
      };
    }
  },

  // Product Operations
  products: {
    async getAll() {
      initLocalStorageDB();
      return getLocalStorageData('products', DEFAULT_PRODUCTS) as typeof DEFAULT_PRODUCTS;
    },

    async add(productData: {
      name: string; category: string; tractor_model?: string; product_type?: string;
      purchase_price: number; sale_price: number; stock_quantity: number; min_stock_alert: number
    }) {
      initLocalStorageDB();
      const products = getLocalStorageData('products', DEFAULT_PRODUCTS);
      const nextId = 'p' + (products.length + 1);
      const code = 'TC-' + String(products.length + 1042);
      const newProduct = {
        id: nextId, product_code: code,
        name: productData.name, category: productData.category,
        tractor_model: productData.tractor_model || '',
        product_type: productData.product_type || '',
        purchase_price: Number(productData.purchase_price),
        sale_price: Number(productData.sale_price),
        stock_quantity: Number(productData.stock_quantity),
        min_stock_alert: Number(productData.min_stock_alert)
      };
      products.push(newProduct);
      setLocalStorageData('products', products);
      if (newProduct.stock_quantity > 0) {
        const movements = getLocalStorageData('stock', DEFAULT_STOCK_MOVEMENTS);
        movements.push({ id: 'sm' + (movements.length + 1), product_id: newProduct.id, type: 'IN', quantity: newProduct.stock_quantity, reason: 'ابتدائی اسٹاک', created_at: new Date().toISOString() });
        setLocalStorageData('stock', movements);
      }
      return newProduct;
    },

    async edit(id: string, productData: {
      name: string; category: string; tractor_model?: string; product_type?: string;
      purchase_price: number; sale_price: number; stock_quantity: number; min_stock_alert: number
    }) {
      initLocalStorageDB();
      const products = getLocalStorageData('products', DEFAULT_PRODUCTS);
      const idx = products.findIndex(p => p.id === id);
      if (idx === -1) throw new Error('Product not found');
      const oldQty = products[idx].stock_quantity;
      const newQty = Number(productData.stock_quantity);
      products[idx] = {
        ...products[idx],
        name: productData.name, category: productData.category,
        tractor_model: productData.tractor_model || (products[idx] as any).tractor_model || '',
        product_type: productData.product_type || (products[idx] as any).product_type || '',
        purchase_price: Number(productData.purchase_price),
        sale_price: Number(productData.sale_price),
        stock_quantity: newQty,
        min_stock_alert: Number(productData.min_stock_alert)
      };
      setLocalStorageData('products', products);
      if (oldQty !== newQty) {
        const movements = getLocalStorageData('stock', DEFAULT_STOCK_MOVEMENTS);
        movements.push({ id: 'sm' + (movements.length + 1), product_id: id, type: 'ADJUSTMENT', quantity: newQty, reason: `ترمیم: پہلے ${oldQty}، اب ${newQty}`, created_at: new Date().toISOString() });
        setLocalStorageData('stock', movements);
      }
      return products[idx];
    },

    async delete(id: string) {
      initLocalStorageDB();
      const products = getLocalStorageData('products', DEFAULT_PRODUCTS);
      setLocalStorageData('products', products.filter(p => p.id !== id));
      return true;
    }
  },

  // Stock Management Operations
  stock: {
    async getMovements() {
      initLocalStorageDB();
      const movements = getLocalStorageData('stock', DEFAULT_STOCK_MOVEMENTS);
      const products = getLocalStorageData('products', DEFAULT_PRODUCTS);
      return movements.map(m => {
        const prod = products.find(p => p.id === m.product_id);
        return { ...m, product_name: prod ? prod.name : 'Unknown', product_code: prod ? prod.product_code : 'N/A' };
      }).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    },

    async recordMovement(productId: string, type: 'IN' | 'OUT' | 'ADJUSTMENT', quantity: number, reason: string) {
      initLocalStorageDB();
      const movements = getLocalStorageData('stock', DEFAULT_STOCK_MOVEMENTS);
      const products = getLocalStorageData('products', DEFAULT_PRODUCTS);
      const prodIdx = products.findIndex(p => p.id === productId);
      if (prodIdx === -1) throw new Error('Product not found');
      const qty = Number(quantity);
      if (type === 'IN') products[prodIdx].stock_quantity += qty;
      else if (type === 'OUT') products[prodIdx].stock_quantity -= qty;
      else if (type === 'ADJUSTMENT') products[prodIdx].stock_quantity = qty;
      setLocalStorageData('products', products);
      const newMovement = { id: 'sm' + (movements.length + 1), product_id: productId, type, quantity: qty, reason, created_at: new Date().toISOString() };
      movements.push(newMovement);
      setLocalStorageData('stock', movements);
      if (products[prodIdx].stock_quantity <= products[prodIdx].min_stock_alert) {
        const notifications = getLocalStorageData('notifications', DEFAULT_NOTIFICATIONS);
        notifications.unshift({ id: 'n' + (notifications.length + 1), type: 'LOW_STOCK', message_ur: `"${products[prodIdx].name}" کا اسٹاک کم ہے (${products[prodIdx].stock_quantity} باقی)`, message_en: `"${products[prodIdx].name}" is low on stock (${products[prodIdx].stock_quantity} left)`, read: false, created_at: new Date().toISOString() });
        setLocalStorageData('notifications', notifications);
      }
      return newMovement;
    },

    async getValuation() {
      initLocalStorageDB();
      const products = getLocalStorageData('products', DEFAULT_PRODUCTS);
      return {
        totalValuation: products.reduce((sum, p) => sum + (p.purchase_price * p.stock_quantity), 0),
        totalItems: products.reduce((sum, p) => sum + p.stock_quantity, 0)
      };
    }
  },

  // Sales & Invoice Operations
  sales: {
    async getAll() {
      initLocalStorageDB();
      const sales = getLocalStorageData('sales', DEFAULT_SALES);
      const customers = getLocalStorageData('customers', DEFAULT_CUSTOMERS);
      return sales.map(s => {
        const cust = customers.find(c => c.id === s.customer_id);
        return { ...s, customer_name: cust ? cust.name : 'Unknown Customer' };
      }).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    },

    async getDetails(id: string) {
      initLocalStorageDB();
      const sales = getLocalStorageData('sales', DEFAULT_SALES);
      const sale = sales.find(s => s.id === id);
      if (!sale) throw new Error('Sale not found');
      const customers = getLocalStorageData('customers', DEFAULT_CUSTOMERS);
      const customer = customers.find(c => c.id === sale.customer_id);
      const saleItems = getLocalStorageData('sale_items', DEFAULT_SALE_ITEMS);
      const products = getLocalStorageData('products', DEFAULT_PRODUCTS);
      const items = saleItems.filter(si => si.sale_id === id).map(si => {
        const prod = products.find(p => p.id === si.product_id);
        return { ...si, product_name: prod ? prod.name : 'Unknown', product_code: prod ? prod.product_code : 'N/A' };
      });
      return { ...sale, customer, items };
    },

    async create(customerId: string, items: { productId: string; quantity: number; salePrice: number }[], paidAmount: number, createdBy: string) {
      initLocalStorageDB();
      const sales = getLocalStorageData('sales', DEFAULT_SALES);
      const saleItems = getLocalStorageData('sale_items', DEFAULT_SALE_ITEMS);
      const products = getLocalStorageData('products', DEFAULT_PRODUCTS);
      const stockMovements = getLocalStorageData('stock', DEFAULT_STOCK_MOVEMENTS);
      const nextSaleId = 's' + (sales.length + 1);
      const invoiceNumber = 'INV-2026-' + String(sales.length + 1).padStart(4, '0');
      let totalAmount = 0;
      const itemsToSave: any[] = [];
      items.forEach((item, index) => {
        const prodIdx = products.findIndex(p => p.id === item.productId);
        if (prodIdx === -1) throw new Error('Product not found');
        const qty = Number(item.quantity);
        const price = Number(item.salePrice);
        const subTotal = qty * price;
        totalAmount += subTotal;
        products[prodIdx].stock_quantity -= qty;
        itemsToSave.push({ id: `si_${nextSaleId}_${index + 1}`, sale_id: nextSaleId, product_id: item.productId, quantity: qty, unit_price: price, total_price: subTotal });
        stockMovements.push({ id: `sm_sale_${nextSaleId}_${index + 1}`, product_id: item.productId, type: 'OUT', quantity: qty, reason: `انوائس ${invoiceNumber}`, created_at: new Date().toISOString() });
        if (products[prodIdx].stock_quantity <= products[prodIdx].min_stock_alert) {
          const notifications = getLocalStorageData('notifications', DEFAULT_NOTIFICATIONS);
          notifications.unshift({ id: 'n' + (notifications.length + 1), type: 'LOW_STOCK', message_ur: `"${products[prodIdx].name}" کا اسٹاک کم ہے!`, message_en: `"${products[prodIdx].name}" is low on stock!`, read: false, created_at: new Date().toISOString() });
          setLocalStorageData('notifications', notifications);
        }
      });
      const paid = Number(paidAmount);
      const due = totalAmount - paid;
      const newSale = { id: nextSaleId, invoice_number: invoiceNumber, customer_id: customerId, total_amount: totalAmount, paid_amount: paid, due_amount: due, status: 'COMPLETED' as const, created_by: createdBy, created_at: new Date().toISOString(), updated_at: new Date().toISOString() };
      sales.push(newSale);
      setLocalStorageData('sales', sales);
      setLocalStorageData('sale_items', [...saleItems, ...itemsToSave]);
      setLocalStorageData('products', products);
      setLocalStorageData('stock', stockMovements);
      if (due > 0) {
        const customers = getLocalStorageData('customers', DEFAULT_CUSTOMERS);
        const custName = customers.find(c => c.id === customerId)?.name || 'Unknown';
        const notifications = getLocalStorageData('notifications', DEFAULT_NOTIFICATIONS);
        notifications.unshift({ id: 'n' + (notifications.length + 1), type: 'OUTSTANDING', message_ur: `"${custName}" کی ${due.toLocaleString()} روپے بقایا رقم واجب الادا ہے۔`, message_en: `"${custName}" has Rs. ${due.toLocaleString()} outstanding.`, read: false, created_at: new Date().toISOString() });
        setLocalStorageData('notifications', notifications);
      }
      return newSale;
    },

    async cancel(id: string) {
      initLocalStorageDB();
      const sales = getLocalStorageData('sales', DEFAULT_SALES);
      const saleIdx = sales.findIndex(s => s.id === id);
      if (saleIdx === -1) throw new Error('Sale not found');
      sales[saleIdx].status = 'CANCELLED';
      setLocalStorageData('sales', sales);
      const saleItems = getLocalStorageData('sale_items', DEFAULT_SALE_ITEMS);
      const products = getLocalStorageData('products', DEFAULT_PRODUCTS);
      const stockMovements = getLocalStorageData('stock', DEFAULT_STOCK_MOVEMENTS);
      saleItems.filter(si => si.sale_id === id).forEach(item => {
        const prodIdx = products.findIndex(p => p.id === item.product_id);
        if (prodIdx !== -1) {
          products[prodIdx].stock_quantity += item.quantity;
          stockMovements.push({ id: `sm_restore_${id}_${item.product_id}`, product_id: item.product_id, type: 'IN', quantity: item.quantity, reason: `منسوخ انوائس ${sales[saleIdx].invoice_number}`, created_at: new Date().toISOString() });
        }
      });
      setLocalStorageData('products', products);
      setLocalStorageData('stock', stockMovements);
      return true;
    }
  },

  // Expense Management Operations
  expenses: {
    async getAll() {
      initLocalStorageDB();
      const expenses = getLocalStorageData('expenses', DEFAULT_EXPENSES);
      return expenses.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    },

    async add(expenseData: { category: string; amount: number; date: string; notes: string; created_by: string }) {
      initLocalStorageDB();
      const expenses = getLocalStorageData('expenses', DEFAULT_EXPENSES);
      const newExpense = {
        id: 'e' + (expenses.length + 1),
        category: expenseData.category, amount: Number(expenseData.amount),
        date: expenseData.date, notes: expenseData.notes,
        created_by: expenseData.created_by, created_at: new Date().toISOString()
      };
      expenses.push(newExpense);
      setLocalStorageData('expenses', expenses);
      if (newExpense.amount >= 50000) {
        const notifications = getLocalStorageData('notifications', DEFAULT_NOTIFICATIONS);
        notifications.unshift({ id: 'n' + (notifications.length + 1), type: 'LARGE_EXPENSE', message_ur: `بڑا خرچ: "${newExpense.category}" کے تحت ${newExpense.amount.toLocaleString()} روپے`, message_en: `Large Expense: Rs. ${newExpense.amount.toLocaleString()} under "${newExpense.category}"`, read: false, created_at: new Date().toISOString() });
        setLocalStorageData('notifications', notifications);
      }
      return newExpense;
    },

    async edit(id: string, expenseData: { category: string; amount: number; date: string; notes: string }) {
      initLocalStorageDB();
      const expenses = getLocalStorageData('expenses', DEFAULT_EXPENSES);
      const idx = expenses.findIndex(e => e.id === id);
      if (idx === -1) throw new Error('Expense not found');
      expenses[idx] = { ...expenses[idx], category: expenseData.category, amount: Number(expenseData.amount), date: expenseData.date, notes: expenseData.notes };
      setLocalStorageData('expenses', expenses);
      return expenses[idx];
    },

    async delete(id: string) {
      initLocalStorageDB();
      const expenses = getLocalStorageData('expenses', DEFAULT_EXPENSES);
      setLocalStorageData('expenses', expenses.filter(e => e.id !== id));
      return true;
    }
  },

  // Profit and Loss Reports
  reports: {
    async getDashboardStats() {
      initLocalStorageDB();
      const sales = getLocalStorageData('sales', DEFAULT_SALES);
      const expenses = getLocalStorageData('expenses', DEFAULT_EXPENSES);
      const customers = getLocalStorageData('customers', DEFAULT_CUSTOMERS);
      const products = getLocalStorageData('products', DEFAULT_PRODUCTS);
      const saleItems = getLocalStorageData('sale_items', DEFAULT_SALE_ITEMS);

      const todayStr = new Date().toISOString().split('T')[0];
      const startOfMonthStr = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0];

      const activeSales = sales.filter(s => s.status === 'COMPLETED');
      const todaySales = activeSales.filter(s => s.created_at.startsWith(todayStr)).reduce((sum, s) => sum + s.total_amount, 0);
      const todayExpenses = expenses.filter(e => e.date === todayStr).reduce((sum, e) => sum + e.amount, 0);
      const todayProfit = todaySales - todayExpenses;
      const monthlySales = activeSales.filter(s => s.created_at >= startOfMonthStr).reduce((sum, s) => sum + s.total_amount, 0);
      const monthlyExpenses = expenses.filter(e => e.date >= startOfMonthStr).reduce((sum, e) => sum + e.amount, 0);
      const monthlyProfit = monthlySales - monthlyExpenses;
      const totalOutstanding = activeSales.reduce((sum, s) => sum + s.due_amount, 0);
      const currentStockValue = products.reduce((sum, p) => sum + (p.purchase_price * p.stock_quantity), 0);

      // Monthly expense breakdown by group
      const monthlyExpList = expenses.filter(e => e.date >= startOfMonthStr);
      const monthlyMaterialCost = monthlyExpList.filter(e => getExpenseCategoryGroup(e.category) === 'material').reduce((s, e) => s + e.amount, 0);
      const monthlyLaborCost = monthlyExpList.filter(e => getExpenseCategoryGroup(e.category) === 'labor').reduce((s, e) => s + e.amount, 0);
      const monthlyBusinessCost = monthlyExpList.filter(e => getExpenseCategoryGroup(e.category) === 'business').reduce((s, e) => s + e.amount, 0);
      const monthlyProductionCost = monthlyMaterialCost + monthlyLaborCost;

      // Top selling product (by qty)
      const productSoldMap: Record<string, number> = {};
      saleItems.forEach(si => {
        const matchSale = activeSales.find(s => s.id === si.sale_id);
        if (matchSale) productSoldMap[si.product_id] = (productSoldMap[si.product_id] || 0) + si.quantity;
      });
      const topSellingId = Object.entries(productSoldMap).sort((a, b) => b[1] - a[1])[0]?.[0];
      const topSellingProduct = products.find(p => p.id === topSellingId);

      // Top profit product (by sale_price - purchase_price)
      const topProfitProduct = [...products].sort((a, b) => (b.sale_price - b.purchase_price) - (a.sale_price - a.purchase_price))[0];

      // Most used material (by expense amount in material category this month)
      const materialExpMap: Record<string, number> = {};
      monthlyExpList.filter(e => getExpenseCategoryGroup(e.category) === 'material').forEach(e => {
        materialExpMap[e.category] = (materialExpMap[e.category] || 0) + e.amount;
      });
      const topMaterialEntry = Object.entries(materialExpMap).sort((a, b) => b[1] - a[1])[0];

      return {
        todaySales, todayExpenses, todayProfit,
        monthlySales, monthlyProfit, monthlyExpenses,
        monthlyMaterialCost, monthlyLaborCost, monthlyBusinessCost, monthlyProductionCost,
        totalOutstanding,
        totalCustomers: customers.length,
        totalProducts: products.length,
        currentStockValue,
        topSellingProduct: topSellingProduct ? topSellingProduct.name : '—',
        topProfitProduct: topProfitProduct ? topProfitProduct.name : '—',
        topProfitMargin: topProfitProduct ? topProfitProduct.sale_price - topProfitProduct.purchase_price : 0,
        topMaterial: topMaterialEntry ? topMaterialEntry[0] : '—',
        topMaterialAmount: topMaterialEntry ? topMaterialEntry[1] : 0,
      };
    },

    async getProfitAndLoss(startDateStr: string, endDateStr: string) {
      initLocalStorageDB();
      const sales = getLocalStorageData('sales', DEFAULT_SALES).filter(s => s.status === 'COMPLETED');
      const expenses = getLocalStorageData('expenses', DEFAULT_EXPENSES);

      const filteredSales = sales.filter(s => {
        const sDate = s.created_at.split('T')[0];
        return sDate >= startDateStr && sDate <= endDateStr;
      });
      const filteredExpenses = expenses.filter(e => e.date >= startDateStr && e.date <= endDateStr);

      const totalSales = filteredSales.reduce((sum, s) => sum + s.total_amount, 0);
      const totalPaidSales = filteredSales.reduce((sum, s) => sum + s.paid_amount, 0);
      const totalDueSales = filteredSales.reduce((sum, s) => sum + s.due_amount, 0);
      const totalExpenses = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);

      // Split by category group
      const materialExpenses = filteredExpenses.filter(e => getExpenseCategoryGroup(e.category) === 'material').reduce((s, e) => s + e.amount, 0);
      const laborExpenses = filteredExpenses.filter(e => getExpenseCategoryGroup(e.category) === 'labor').reduce((s, e) => s + e.amount, 0);
      const businessExpenses = filteredExpenses.filter(e => getExpenseCategoryGroup(e.category) === 'business').reduce((s, e) => s + e.amount, 0);
      const otherExpenses = filteredExpenses.filter(e => getExpenseCategoryGroup(e.category) === 'other').reduce((s, e) => s + e.amount, 0);

      const netProfit = totalSales - totalExpenses;

      // Group by category for pie chart
      const expenseByCategory: Record<string, number> = {};
      filteredExpenses.forEach(e => {
        expenseByCategory[e.category] = (expenseByCategory[e.category] || 0) + e.amount;
      });

      return {
        totalSales, totalPaidSales, totalDueSales,
        totalExpenses, materialExpenses, laborExpenses, businessExpenses, otherExpenses,
        netProfit,
        expenseBreakdown: Object.keys(expenseByCategory).map(cat => ({ name: cat, value: expenseByCategory[cat] })),
        salesCount: filteredSales.length,
        expensesCount: filteredExpenses.length
      };
    },

    // Product-wise sales report
    async getProductSalesReport(startDateStr: string, endDateStr: string) {
      initLocalStorageDB();
      const sales = getLocalStorageData('sales', DEFAULT_SALES).filter(s => s.status === 'COMPLETED');
      const saleItems = getLocalStorageData('sale_items', DEFAULT_SALE_ITEMS);
      const products = getLocalStorageData('products', DEFAULT_PRODUCTS);

      const filteredSales = sales.filter(s => {
        const sDate = s.created_at.split('T')[0];
        return sDate >= startDateStr && sDate <= endDateStr;
      });
      const filteredSaleIds = new Set(filteredSales.map(s => s.id));
      const filteredItems = saleItems.filter(si => filteredSaleIds.has(si.sale_id));

      const productMap: Record<string, { name: string; tractor_model: string; product_type: string; qty: number; revenue: number; profit: number }> = {};
      filteredItems.forEach(si => {
        const prod = products.find(p => p.id === si.product_id) as any;
        if (!prod) return;
        if (!productMap[si.product_id]) {
          productMap[si.product_id] = { name: prod.name, tractor_model: prod.tractor_model || '', product_type: prod.product_type || '', qty: 0, revenue: 0, profit: 0 };
        }
        productMap[si.product_id].qty += si.quantity;
        productMap[si.product_id].revenue += si.total_price;
        productMap[si.product_id].profit += (si.unit_price - prod.purchase_price) * si.quantity;
      });

      return Object.values(productMap).sort((a, b) => b.revenue - a.revenue);
    },

    // Tractor model wise sales
    async getTractorModelSalesReport(startDateStr: string, endDateStr: string) {
      initLocalStorageDB();
      const productReport = await dbAdapter.reports.getProductSalesReport(startDateStr, endDateStr);
      const modelMap: Record<string, { qty: number; revenue: number; profit: number }> = {};
      productReport.forEach(r => {
        const model = r.tractor_model || 'دیگر';
        if (!modelMap[model]) modelMap[model] = { qty: 0, revenue: 0, profit: 0 };
        modelMap[model].qty += r.qty;
        modelMap[model].revenue += r.revenue;
        modelMap[model].profit += r.profit;
      });
      return Object.entries(modelMap).map(([model, data]) => ({ model, ...data })).sort((a, b) => b.revenue - a.revenue);
    }
  },

  // Notification Alerts
  notifications: {
    async getAll() {
      initLocalStorageDB();
      return getLocalStorageData('notifications', DEFAULT_NOTIFICATIONS);
    },

    async markAllAsRead() {
      initLocalStorageDB();
      const notifications = getLocalStorageData('notifications', DEFAULT_NOTIFICATIONS);
      const updated = notifications.map(n => ({ ...n, read: true }));
      setLocalStorageData('notifications', updated);
      return updated;
    },

    async add(type: 'OUTSTANDING' | 'LOW_STOCK' | 'LARGE_EXPENSE' | 'SUMMARY', messageUr: string, messageEn: string) {
      initLocalStorageDB();
      const notifications = getLocalStorageData('notifications', DEFAULT_NOTIFICATIONS);
      const newNotif = { id: 'n' + (notifications.length + 1), type, message_ur: messageUr, message_en: messageEn, read: false, created_at: new Date().toISOString() };
      notifications.unshift(newNotif);
      setLocalStorageData('notifications', notifications);
      return newNotif;
    }
  },

  // Settings Panel Operations
  settings: {
    async get() {
      initLocalStorageDB();
      return getLocalStorageData('settings', DEFAULT_SETTINGS);
    },

    async save(settingsData: { company_name: string; company_address: string; company_phone: string; company_logo_base64: string }) {
      initLocalStorageDB();
      const settings = getLocalStorageData('settings', DEFAULT_SETTINGS);
      const updated = { ...settings, ...settingsData, updated_at: new Date().toISOString() };
      setLocalStorageData('settings', updated);
      return updated;
    },

    exportBackup() {
      initLocalStorageDB();
      const keys = ['users', 'customers', 'products', 'stock', 'sales', 'sale_items', 'expenses', 'notifications', 'settings'];
      const backup: Record<string, any> = {};
      keys.forEach(k => { const data = localStorage.getItem(k); if (data) backup[k] = JSON.parse(data); });
      return JSON.stringify(backup, null, 2);
    },

    importRestore(jsonString: string) {
      try {
        const backup = JSON.parse(jsonString);
        Object.keys(backup).forEach(k => localStorage.setItem(k, JSON.stringify(backup[k])));
        return true;
      } catch (e) {
        throw new Error('Invalid backup file');
      }
    }
  }
};

export type DbAdapter = typeof dbAdapter;
export type DbCustomer = typeof DEFAULT_CUSTOMERS[0];
export type DbProduct = typeof DEFAULT_PRODUCTS[0];
export type DbSale = typeof DEFAULT_SALES[0] & { customer_name?: string };
export type DbExpense = typeof DEFAULT_EXPENSES[0];
export type DbNotification = typeof DEFAULT_NOTIFICATIONS[0];
export type DbUser = typeof DEFAULT_USERS[0];

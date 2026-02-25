-- SQLite Schema for ASTAR-X Health Center
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT CHECK(role IN ('inventory', 'sales', 'admin')) NOT NULL
);

-- Insert initial users
INSERT OR IGNORE INTO users (username, password, role) VALUES ('inventory', '123', 'inventory');
INSERT OR IGNORE INTO users (username, password, role) VALUES ('sales', '123', 'sales');
INSERT OR IGNORE INTO users (username, password, role) VALUES ('admin', 'admin123', 'admin');

CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_code TEXT UNIQUE NOT NULL,
    product_name TEXT NOT NULL,
    category TEXT,
    unit TEXT,
    opening_stock INTEGER DEFAULT 0,
    current_stock INTEGER DEFAULT 0,
    low_stock_limit INTEGER DEFAULT 10,
    unit_price REAL DEFAULT 0.00,
    selling_price REAL DEFAULT 0.00,
    gst_rate REAL DEFAULT 12.00, -- Default GST rate
    barcode TEXT UNIQUE,
    expiry_date TEXT,
    batch_no TEXT
);

CREATE TABLE IF NOT EXISTS invoices (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    invoice_no TEXT UNIQUE NOT NULL,
    vendor_name TEXT,
    date TEXT NOT NULL,
    total_amount REAL DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS invoice_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    invoice_id INTEGER,
    product_id INTEGER,
    quantity INTEGER,
    price REAL,
    FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id)
);

CREATE TABLE IF NOT EXISTS sales (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    bill_no TEXT UNIQUE NOT NULL,
    customer_name TEXT,
    date TEXT NOT NULL,
    total_amount REAL DEFAULT 0.00,
    tax_amount REAL DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS sale_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sale_id INTEGER,
    product_id INTEGER,
    quantity INTEGER,
    price REAL,
    tax_rate REAL,
    tax_amount REAL,
    FOREIGN KEY (sale_id) REFERENCES sales(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id)
);

CREATE TABLE IF NOT EXISTS audit_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    action TEXT NOT NULL,
    table_name TEXT,
    record_id INTEGER,
    old_value TEXT,
    new_value TEXT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS purchase_orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    po_no TEXT UNIQUE NOT NULL,
    vendor_name TEXT,
    status TEXT DEFAULT 'pending',
    date TEXT NOT NULL,
    total_amount REAL DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS po_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    po_id INTEGER,
    product_id INTEGER,
    quantity INTEGER,
    unit_cost REAL,
    FOREIGN KEY (po_id) REFERENCES purchase_orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id)
);

CREATE TABLE IF NOT EXISTS center_config (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    location_city TEXT,
    location_village TEXT,
    center_name TEXT,
    default_vendor_name TEXT DEFAULT 'ASTAR-X Global Pharma'
);

INSERT OR IGNORE INTO center_config (id, location_city, location_village, center_name, default_vendor_name) VALUES (1, 'Coimbatore', 'Green Village', 'ASTAR-X Health Center', 'ASTAR-X Global Pharma');

-- Seed Products
INSERT OR IGNORE INTO products (product_code, product_name, category, unit, opening_stock, current_stock, low_stock_limit, unit_price, selling_price, gst_rate, expiry_date) VALUES 
('MED-001', 'Paracetamol 500mg', 'Analgesic', 'Tablet', 500, 550, 50, 5.00, 10.00, 12, '2026-12-01'),
('MED-002', 'Amoxicillin 250mg', 'Antibiotic', 'Capsule', 200, 180, 20, 12.50, 25.00, 12, '2026-06-15'),
('MED-003', 'Cetirizine 10mg', 'Antihistamine', 'Tablet', 100, 85, 10, 3.00, 8.00, 5, '2027-01-20'),
('MED-004', 'Insulin Glargine', 'Diabetes', 'Vial', 20, 5, 2, 450.00, 650.00, 12, '2026-03-10'),
('MED-005', 'Cough Syrup (Cherry)', 'Respiratory', 'Bottle', 50, 42, 5, 85.00, 150.00, 12, '2026-05-30');


-- AYANCIK ARÇELİK E-TİCARET VERİTABANI
-- Mevcut TikTok LIVE GAME veritabanına dokunmaz.

CREATE TABLE IF NOT EXISTS categories (
    id VARCHAR(60) PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    blurb VARCHAR(255),
    active BOOLEAN NOT NULL DEFAULT TRUE,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS products (
    id VARCHAR(100) PRIMARY KEY,
    model VARCHAR(100),
    name VARCHAR(255) NOT NULL,
    category_id VARCHAR(60) REFERENCES categories(id),
    price NUMERIC(12,2) NOT NULL DEFAULT 0,
    old_price NUMERIC(12,2),
    energy VARCHAR(20),
    capacity VARCHAR(100),
    wifi BOOLEAN NOT NULL DEFAULT FALSE,
    score INTEGER NOT NULL DEFAULT 0,
    popular BOOLEAN NOT NULL DEFAULT FALSE,
    is_new BOOLEAN NOT NULL DEFAULT FALSE,
    image TEXT,
    summary TEXT,
    features JSONB NOT NULL DEFAULT '[]'::jsonb,
    specs JSONB NOT NULL DEFAULT '[]'::jsonb,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    stock_quantity INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_products_category
ON products(category_id);

CREATE INDEX IF NOT EXISTS idx_products_active
ON products(active);

CREATE INDEX IF NOT EXISTS idx_products_popular
ON products(popular);

CREATE TABLE IF NOT EXISTS admins (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS customers (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    full_name VARCHAR(150) NOT NULL,
    phone VARCHAR(30) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS orders (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    order_number VARCHAR(40) NOT NULL UNIQUE,
    customer_id BIGINT REFERENCES customers(id),
    branch VARCHAR(30) NOT NULL,
    note VARCHAR(400),
    status VARCHAR(30) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'confirmed', 'preparing', 'completed', 'cancelled')),
    total_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_orders_status
ON orders(status);

CREATE INDEX IF NOT EXISTS idx_orders_created
ON orders(created_at DESC);

CREATE TABLE IF NOT EXISTS order_items (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    order_id BIGINT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id VARCHAR(100) REFERENCES products(id) ON DELETE SET NULL,
    product_name VARCHAR(255) NOT NULL,
    product_model VARCHAR(100),
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    unit_price NUMERIC(12,2) NOT NULL,
    line_total NUMERIC(12,2) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_order_items_order
ON order_items(order_id);

CREATE TABLE IF NOT EXISTS site_settings (
    setting_key VARCHAR(100) PRIMARY KEY,
    setting_value JSONB NOT NULL DEFAULT '{}'::jsonb,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Başlangıç kategorileri
INSERT INTO categories (id, name, blurb, sort_order)
VALUES
('camasir', 'Çamaşır Makineleri', '8, 9 ve 10 kg', 1),
('kurutma', 'Kurutma Makineleri', 'Isı pompalı ve kondenser', 2),
('buzdolabi', 'Buzdolapları', 'No-Frost seçenekler', 3),
('bulasik', 'Bulaşık Makineleri', '14 ve 16 kişilik', 4),
('klima', 'Klimalar', 'Inverter duvar tipi', 5),
('ankastre', 'Ankastre Ürünler', 'Fırın, ocak, davlumbaz', 6),
('kucuk', 'Küçük Ev Aletleri', 'Günlük kullanım', 7),
('paket', 'Paket Kampanyalar', 'Birlikte daha avantajlı', 8)
ON CONFLICT (id) DO NOTHING;

-- Mağaza ayarları
INSERT INTO site_settings (setting_key, setting_value)
VALUES
('store_name', '{"value":"Yıldırım Arçelik"}'::jsonb),
('currency', '{"value":"TRY"}'::jsonb),
('online_payment_enabled', '{"value":false}'::jsonb)
ON CONFLICT (setting_key) DO NOTHING;

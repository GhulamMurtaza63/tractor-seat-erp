-- Supabase PostgreSQL Relational Schema
-- Tractor Seat Cover Business Management System
-- Database Setup

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. Users Table
create table if not exists users (
    id uuid primary key default uuid_generate_v4(),
    name text not null,
    mobile_number text unique not null,
    password text not null, -- Stored hashed (or plain for simple fallback auth)
    role text not null check (role in ('admin', 'staff')),
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create index for user lookup
create index if not exists idx_users_mobile on users(mobile_number);

-- 2. Customers Table
create table if not exists customers (
    id uuid primary key default uuid_generate_v4(),
    customer_code text unique not null,
    name text not null,
    mobile_number text not null,
    city text not null,
    address text,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create index if not exists idx_customers_code on customers(customer_code);
create index if not exists idx_customers_mobile on customers(mobile_number);
create index if not exists idx_customers_name on customers(name);

-- 3. Products Table
create table if not exists products (
    id uuid primary key default uuid_generate_v4(),
    product_code text unique not null,
    name text not null,
    category text not null,
    purchase_price decimal(12, 2) not null default 0.00,
    sale_price decimal(12, 2) not null default 0.00,
    stock_quantity integer not null default 0,
    min_stock_alert integer not null default 10,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create index if not exists idx_products_code on products(product_code);
create index if not exists idx_products_name on products(name);
create index if not exists idx_products_category on products(category);

-- 4. Stock Table (Stock Movements / Log)
create table if not exists stock (
    id uuid primary key default uuid_generate_v4(),
    product_id uuid not null references products(id) on delete cascade,
    type text not null check (type in ('IN', 'OUT', 'ADJUSTMENT')),
    quantity integer not null,
    reason text,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create index if not exists idx_stock_product_id on stock(product_id);
create index if not exists idx_stock_created_at on stock(created_at);

-- 5. Sales Table
create table if not exists sales (
    id uuid primary key default uuid_generate_v4(),
    invoice_number text unique not null,
    customer_id uuid not null references customers(id) on delete restrict,
    total_amount decimal(12, 2) not null default 0.00,
    paid_amount decimal(12, 2) not null default 0.00,
    due_amount decimal(12, 2) not null default 0.00,
    status text not null check (status in ('COMPLETED', 'CANCELLED')),
    created_by uuid references users(id) on delete set null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create index if not exists idx_sales_invoice on sales(invoice_number);
create index if not exists idx_sales_customer_id on sales(customer_id);
create index if not exists idx_sales_created_at on sales(created_at);

-- 6. Sale Items Table
create table if not exists sale_items (
    id uuid primary key default uuid_generate_v4(),
    sale_id uuid not null references sales(id) on delete cascade,
    product_id uuid not null references products(id) on delete restrict,
    quantity integer not null check (quantity > 0),
    unit_price decimal(12, 2) not null default 0.00,
    total_price decimal(12, 2) not null default 0.00
);

create index if not exists idx_sale_items_sale_id on sale_items(sale_id);
create index if not exists idx_sale_items_product_id on sale_items(product_id);

-- 7. Expenses Table
create table if not exists expenses (
    id uuid primary key default uuid_generate_v4(),
    category text not null check (category in ('تنخواہ', 'کرایہ', 'بجلی', 'پٹرول', 'خام مال', 'ٹرانسپورٹ', 'دیگر اخراجات')),
    amount decimal(12, 2) not null default 0.00,
    date date not null default current_date,
    notes text,
    created_by uuid references users(id) on delete set null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create index if not exists idx_expenses_category on expenses(category);
create index if not exists idx_expenses_date on expenses(date);

-- 8. Invoices Table
create table if not exists invoices (
    id uuid primary key default uuid_generate_v4(),
    sale_id uuid not null references sales(id) on delete cascade,
    customer_id uuid not null references customers(id) on delete restrict,
    invoice_number text unique not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create index if not exists idx_invoices_number on invoices(invoice_number);
create index if not exists idx_invoices_sale_id on invoices(sale_id);

-- 9. Invoice Items Table
create table if not exists invoice_items (
    id uuid primary key default uuid_generate_v4(),
    invoice_id uuid not null references invoices(id) on delete cascade,
    product_id uuid not null references products(id) on delete restrict,
    quantity integer not null check (quantity > 0),
    unit_price decimal(12, 2) not null default 0.00,
    total_price decimal(12, 2) not null default 0.00
);

-- 10. Notifications Table
create table if not exists notifications (
    id uuid primary key default uuid_generate_v4(),
    type text not null check (type in ('OUTSTANDING', 'LOW_STOCK', 'LARGE_EXPENSE', 'SUMMARY')),
    message_ur text not null,
    message_en text not null,
    read boolean not null default false,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create index if not exists idx_notifications_read on notifications(read);
create index if not exists idx_notifications_created_at on notifications(created_at);

-- 11. Settings Table
create table if not exists settings (
    id uuid primary key default uuid_generate_v4(),
    company_name text not null default 'ٹریکٹر سیٹ کور مینوفیکچرنگ',
    company_logo_base64 text,
    company_address text default 'لاہور، پاکستان',
    company_phone text default '03001234567',
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Automatically insert default setting row if it doesn't exist
insert into settings (company_name, company_address, company_phone)
values ('ٹریکٹر سیٹ کور مینوفیکچرنگ', 'لاہور، پاکستان', '03001234567')
on conflict do nothing;


-- ==========================================
-- PostgreSQL Triggers for Stock Control
-- ==========================================

-- A. Trigger: Adjust stock count when a manual stock record is inserted
create or replace function process_stock_movement()
returns trigger as $$
begin
    if TG_OP = 'INSERT' then
        if NEW.type = 'IN' then
            update products 
            set stock_quantity = stock_quantity + NEW.quantity
            where id = NEW.product_id;
        elsif NEW.type = 'OUT' then
            update products 
            set stock_quantity = stock_quantity - NEW.quantity
            where id = NEW.product_id;
        elsif NEW.type = 'ADJUSTMENT' then
            update products 
            set stock_quantity = NEW.quantity
            where id = NEW.product_id;
        end if;
    end if;
    return NEW;
end;
$$ language plpgsql;

create trigger trigger_on_stock_movement
after insert on stock
for each row execute function process_stock_movement();


-- B. Trigger: Automatically subtract stock when a sale item is created
create or replace function process_sale_item_stock()
returns trigger as $$
begin
    -- Subtract from product stock
    update products
    set stock_quantity = stock_quantity - NEW.quantity
    where id = NEW.product_id;
    
    -- Insert stock movement record for tracking
    insert into stock (product_id, type, quantity, reason)
    values (
        NEW.product_id, 
        'OUT', 
        NEW.quantity, 
        'سیلز آرڈر کے تحت فروخت'
    );
    
    return NEW;
end;
$$ language plpgsql;

create trigger trigger_on_sale_item_insert
after insert on sale_items
for each row execute function process_sale_item_stock();


-- C. Seed initial admin user if not exists
-- Password set to "admin123" (should be hashed in production using Auth)
insert into users (name, mobile_number, password, role)
values ('مالک (ایڈمن)', '03001234567', 'admin123', 'admin')
on conflict do nothing;

insert into users (name, mobile_number, password, role)
values ('اسٹاف یوزر', '03007654321', 'staff123', 'staff')
on conflict do nothing;

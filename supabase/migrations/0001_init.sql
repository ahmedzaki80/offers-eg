-- 0001_init.sql — core schema for the local offers platform (Phase 2)
-- Run in the Supabase SQL editor, or with `supabase db push`.
-- Every table here exists in the Phase 1 design; RBAC tables and money tables arrive with the admin panel.

create extension if not exists pg_trgm;

-- ---------- enums ----------
create type offer_status as enum ('collected', 'pending_review', 'published', 'expired', 'removed');
create type business_status as enum ('pending', 'approved', 'suspended');
create type claim_status as enum ('pending', 'approved', 'rejected');
create type source_type as enum ('facebook_page', 'instagram', 'website', 'flyer', 'ad_library', 'whatsapp', 'manual');
create type verification_result as enum ('valid', 'not_found', 'changed');
create type user_role as enum ('customer', 'editor', 'admin');
create type takedown_status as enum ('open', 'done', 'rejected');

-- ---------- people ----------
create table profiles (
    id uuid primary key references auth.users (id) on delete cascade,
    full_name text,
    phone text,
    locale text not null default 'ar' check (locale in ('ar', 'en')),
    role user_role not null default 'customer',
    created_at timestamptz not null default now()
);

create table user_preferences (
    user_id uuid primary key references profiles (id) on delete cascade,
    governorate_id int,
    area_id int,
    notify_email boolean not null default true,
    notify_whatsapp boolean not null default false
);

create table user_interests (
    user_id uuid references profiles (id) on delete cascade,
    category_id int not null,
    primary key (user_id, category_id)
);

-- ---------- geography ----------
create table governorates (
    id int generated always as identity primary key,
    code text unique not null,
    name_ar text not null,
    name_en text not null
);

create table cities (
    id int generated always as identity primary key,
    governorate_id int not null references governorates (id) on delete restrict,
    name_ar text not null,
    name_en text not null,
    kind text not null default 'city' check (kind in ('city', 'markaz', 'new_city'))
);
create index cities_gov_idx on cities (governorate_id);

create table areas (
    id int generated always as identity primary key,
    city_id int not null references cities (id) on delete cascade,
    name_ar text not null,
    name_en text not null,
    kind text not null default 'hay' check (kind in ('hay', 'qism', 'village', 'compound'))
);
create index areas_city_idx on areas (city_id);

alter table user_preferences
    add constraint user_preferences_governorate_fk foreign key (governorate_id) references governorates (id) on delete set null;
alter table user_preferences
    add constraint user_preferences_area_fk foreign key (area_id) references areas (id) on delete set null;

-- ---------- catalog ----------
create table categories (
    id int generated always as identity primary key,
    parent_id int references categories (id) on delete restrict,
    slug text unique not null,
    name_ar text not null,
    name_en text not null,
    sort_order int not null default 0,
    is_active boolean not null default true
);
create index categories_parent_idx on categories (parent_id);

alter table user_interests
    add constraint user_interests_category_fk foreign key (category_id) references categories (id) on delete cascade;

create table brands (
    id uuid primary key default gen_random_uuid(),
    name_ar text not null,
    name_en text,
    logo_path text,
    website text
);

-- ---------- businesses ----------
create table businesses (
    id uuid primary key default gen_random_uuid(),
    name_ar text not null,
    name_en text,
    logo_path text,
    description text,
    status business_status not null default 'pending',
    is_claimed boolean not null default false,
    claimed_at timestamptz,
    claimed_by uuid references profiles (id),
    commercial_register text,
    created_at timestamptz not null default now()
);

create table business_categories (
    business_id uuid references businesses (id) on delete cascade,
    category_id int references categories (id) on delete cascade,
    primary key (business_id, category_id)
);

create table branches (
    id uuid primary key default gen_random_uuid(),
    business_id uuid not null references businesses (id) on delete cascade,
    area_id int not null references areas (id) on delete restrict,
    address_line text,
    lat double precision,
    lng double precision,
    phone text,
    opening_hours jsonb
);
create index branches_area_idx on branches (area_id);
create index branches_business_idx on branches (business_id);

-- ---------- sourcing ----------
create table sources (
    id uuid primary key default gen_random_uuid(),
    kind source_type not null,
    url text,
    label text,
    business_id uuid references businesses (id) on delete set null,
    is_allowed boolean not null default true,
    notes text,
    last_checked_at timestamptz
);

create table verifications (
    id uuid primary key default gen_random_uuid(),
    offer_id uuid not null,
    checked_by uuid references profiles (id),
    checked_at timestamptz not null default now(),
    result verification_result not null,
    note text
);

-- ---------- offers ----------
create table offers (
    id uuid primary key default gen_random_uuid(),
    business_id uuid not null references businesses (id) on delete restrict,
    category_id int not null references categories (id) on delete restrict,
    title_ar text not null,
    title_en text,
    description_ar text,
    description_en text,
    cover_path text,
    original_price numeric(10, 2),
    offer_price numeric(10, 2),
    discount_percent numeric(5, 2) generated always as (
        case when original_price > 0 and offer_price is not null and original_price > offer_price
             then round((1 - offer_price / original_price) * 100, 2) end
    ) stored,
    currency text not null default 'EGP',
    starts_at date not null default current_date,
    ends_at date not null,
    terms_ar text,
    status offer_status not null default 'collected',
    source_id uuid references sources (id) on delete set null,
    source_url text,
    source_captured_at timestamptz,
    collected_by uuid references profiles (id),
    attribution_text text,
    verified_at timestamptz,
    published_at timestamptz,
    created_at timestamptz not null default now(),
    constraint price_pair check (
        original_price is null or offer_price is null or offer_price <= original_price
    ),
    constraint dates_ordered check (ends_at >= starts_at)
);
create index offers_status_end_idx on offers (status, ends_at);
create index offers_cat_status_idx on offers (category_id, status);
create index offers_business_idx on offers (business_id);

create table offer_images (
    id uuid primary key default gen_random_uuid(),
    offer_id uuid not null references offers (id) on delete cascade,
    storage_path text not null,
    sort_order int not null default 0,
    alt text
);
create index offer_images_offer_idx on offer_images (offer_id);

create table offer_branches (
    offer_id uuid references offers (id) on delete cascade,
    branch_id uuid references branches (id) on delete cascade,
    primary key (offer_id, branch_id)
);

-- ---------- engagement ----------
create table favorites (
    user_id uuid references profiles (id) on delete cascade,
    offer_id uuid references offers (id) on delete cascade,
    created_at timestamptz not null default now(),
    primary key (user_id, offer_id)
);

create table offer_views (
    id bigserial primary key,
    offer_id uuid not null references offers (id) on delete cascade,
    user_id uuid references profiles (id) on delete set null,
    session_id text,
    viewed_at timestamptz not null default now(),
    referrer text
);
create index offer_views_offer_idx on offer_views (offer_id, viewed_at);

create table business_claims (
    id uuid primary key default gen_random_uuid(),
    business_id uuid not null references businesses (id) on delete cascade,
    user_id uuid not null references profiles (id) on delete cascade,
    method text not null check (method in ('phone_code', 'commercial_register')),
    evidence_path text,
    status claim_status not null default 'pending',
    reviewed_by uuid references profiles (id),
    reviewed_at timestamptz,
    rejection_reason text,
    created_at timestamptz not null default now()
);

create table takedown_requests (
    id uuid primary key default gen_random_uuid(),
    offer_id uuid references offers (id) on delete set null,
    business_id uuid references businesses (id) on delete set null,
    requester_name text,
    requester_contact text,
    reason text,
    status takedown_status not null default 'open',
    resolved_at timestamptz,
    created_at timestamptz not null default now(),
    constraint one_target check (num_nonnulls(offer_id, business_id) = 1)
);

create table reports (
    id uuid primary key default gen_random_uuid(),
    offer_id uuid references offers (id) on delete cascade,
    business_id uuid references businesses (id) on delete cascade,
    reporter_id uuid references profiles (id) on delete set null,
    reason text not null,
    status text not null default 'open',
    created_at timestamptz not null default now(),
    constraint report_one_target check (num_nonnulls(offer_id, business_id) = 1)
);

create table settings (
    key text primary key,
    value jsonb not null
);

create table audit_log (
    id bigserial primary key,
    actor_id uuid references profiles (id) on delete set null,
    action text not null,
    entity_type text not null,
    entity_id text,
    before jsonb,
    after jsonb,
    created_at timestamptz not null default now()
);

-- ---------- helpers ----------
create or replace function is_staff()
returns boolean
language sql
security definer
set search_path = public
as $$
    select exists (
        select 1 from profiles p
        where p.id = auth.uid() and p.role in ('editor', 'admin')
    );
$$;

create or replace function is_admin()
returns boolean
language sql
security definer
set search_path = public
as $$
    select exists (
        select 1 from profiles p
        where p.id = auth.uid() and p.role = 'admin'
    );
$$;

-- ---------- row level security ----------
alter table profiles enable row level security;
alter table user_preferences enable row level security;
alter table user_interests enable row level security;
alter table governorates enable row level security;
alter table cities enable row level security;
alter table areas enable row level security;
alter table categories enable row level security;
alter table brands enable row level security;
alter table businesses enable row level security;
alter table business_categories enable row level security;
alter table branches enable row level security;
alter table sources enable row level security;
alter table verifications enable row level security;
alter table offers enable row level security;
alter table offer_images enable row level security;
alter table offer_branches enable row level security;
alter table favorites enable row level security;
alter table offer_views enable row level security;
alter table business_claims enable row level security;
alter table takedown_requests enable row level security;
alter table reports enable row level security;
alter table settings enable row level security;
alter table audit_log enable row level security;

create policy profiles_self on profiles for select using (id = auth.uid() or is_staff());
create policy profiles_update_self on profiles for update using (id = auth.uid()) with check (id = auth.uid());
create policy profiles_insert_self on profiles for insert with check (id = auth.uid());

create policy prefs_self on user_preferences for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy interests_self on user_interests for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy geo_read on governorates for select using (true);
create policy cities_read on cities for select using (true);
create policy areas_read on areas for select using (true);
create policy categories_read on categories for select using (true);
create policy brands_read on brands for select using (true);

create policy businesses_public_read on businesses for select
    using (status = 'approved' or is_staff());
create policy businesses_staff_write on businesses for all
    using (is_staff()) with check (is_staff());

create policy business_categories_read on business_categories for select using (true);
create policy branches_read on branches for select using (true);
create policy branches_staff_write on branches for all using (is_staff()) with check (is_staff());

create policy sources_staff on sources for all using (is_staff()) with check (is_staff());
create policy verifications_staff on verifications for all using (is_staff()) with check (is_staff());

create policy offers_public_read on offers for select
    using ((status = 'published' and ends_at >= current_date) or is_staff());
create policy offers_staff_write on offers for all
    using (is_staff()) with check (is_staff());
create policy offers_claimed_write on offers for insert
    with check (exists (
        select 1 from businesses b
        where b.id = offers.business_id and b.claimed_by = auth.uid()
    ));

create policy offer_images_read on offer_images for select using (true);
create policy offer_images_staff on offer_images for all using (is_staff()) with check (is_staff());
create policy offer_branches_read on offer_branches for select using (true);
create policy offer_branches_staff on offer_branches for all using (is_staff()) with check (is_staff());

create policy favorites_self on favorites for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy views_insert_any on offer_views for insert with check (true);
create policy views_read_staff on offer_views for select using (is_staff());

create policy claims_self_insert on business_claims for insert with check (user_id = auth.uid());
create policy claims_read on business_claims for select using (user_id = auth.uid() or is_staff());
create policy claims_staff_write on business_claims for update using (is_staff()) with check (is_staff());

create policy takedown_insert_any on takedown_requests for insert with check (true);
create policy takedown_staff on takedown_requests for select using (is_staff());

create policy reports_insert_any on reports for insert with check (true);
create policy reports_staff on reports for select using (is_staff());

create policy settings_read on settings for select using (true);
create policy settings_admin on settings for all using (is_admin()) with check (is_admin());

create policy audit_staff on audit_log for select using (is_staff());

-- ---------- seed: Sharkia / Zagazig ----------
insert into governorates (code, name_ar, name_en) values ('EG-SHR', 'الشرقية', 'Sharqia');

insert into cities (governorate_id, name_ar, name_en, kind)
select id, 'الزقازيق', 'Zagazig', 'city' from governorates where code = 'EG-SHR';

insert into areas (city_id, name_ar, name_en, kind)
select c.id, a.name_ar, a.name_en, a.kind
from cities c
join governorates g on g.id = c.governorate_id and g.code = 'EG-SHR'
cross join (values
    ('الزقازيق أول', 'Zagazig 1', 'qism'),
    ('الزقازيق ثاني', 'Zagazig 2', 'qism'),
    ('القومية', 'El Qawmeya', 'hay'),
    ('الفلاحة', 'El Fallaha', 'hay'),
    ('الشيخ حسن', 'El Sheikh Hassan', 'hay'),
    ('الغابة', 'El Ghaba', 'hay'),
    ('ميدان المحطة', 'El Mahatta', 'hay')
) as a(name_ar, name_en, kind);

insert into categories (slug, name_ar, name_en, sort_order) values
    ('fashion', 'أزياء وملابس', 'Fashion', 10),
    ('restaurants', 'مطاعم', 'Restaurants', 20),
    ('cafes', 'كافيهات', 'Cafes', 30),
    ('supermarkets', 'سوبرماركت وهايبر', 'Supermarkets', 40),
    ('electronics', 'إلكترونيات', 'Electronics', 50),
    ('appliances', 'أجهزة منزلية', 'Home appliances', 60),
    ('beauty', 'جمال وعناية', 'Beauty', 70),
    ('sports', 'رياضة ولياقة', 'Sports', 80),
    ('entertainment', 'ترفيه', 'Entertainment', 90),
    ('services', 'خدمات أخرى', 'Other services', 100);

insert into categories (parent_id, slug, name_ar, name_en, sort_order)
select id, 'restaurants-fast', 'وجبات سريعة', 'Fast food', 21 from categories where slug = 'restaurants';
insert into categories (parent_id, slug, name_ar, name_en, sort_order)
select id, 'restaurants-traditional', 'أكل بلدي', 'Traditional food', 22 from categories where slug = 'restaurants';
insert into categories (parent_id, slug, name_ar, name_en, sort_order)
select id, 'restaurants-seafood', 'أسماك', 'Seafood', 23 from categories where slug = 'restaurants';
insert into categories (parent_id, slug, name_ar, name_en, sort_order)
select id, 'fashion-men', 'ملابس رجالي', 'Men''s clothing', 11 from categories where slug = 'fashion';
insert into categories (parent_id, slug, name_ar, name_en, sort_order)
select id, 'fashion-women', 'ملابس حريمي', 'Women''s clothing', 12 from categories where slug = 'fashion';
insert into categories (parent_id, slug, name_ar, name_en, sort_order)
select id, 'fashion-kids', 'ملابس أطفال', 'Kids clothing', 13 from categories where slug = 'fashion';
insert into categories (parent_id, slug, name_ar, name_en, sort_order)
select id, 'fashion-shoes', 'أحذية', 'Shoes', 14 from categories where slug = 'fashion';
insert into categories (parent_id, slug, name_ar, name_en, sort_order)
select id, 'fashion-accessories', 'إكسسوارات', 'Accessories', 15 from categories where slug = 'fashion';

-- Arabic-aware search column
alter table offers add column search_vector tsvector generated always as (
    to_tsvector('simple',
        coalesce(title_ar, '') || ' ' || coalesce(description_ar, '') || ' ' ||
        translate(coalesce(title_ar, ''), 'أإآىة', 'ااايه')
    )
) stored;
create index offers_search_idx on offers using gin (search_vector);
create index offers_title_trgm_idx on offers using gin (title_ar gin_trgm_ops);

-- ---------- new-user hook ----------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
    insert into public.profiles (id, full_name, phone)
    values (
        new.id,
        nullif(new.raw_user_meta_data ->> 'full_name', ''),
        new.phone
    )
    on conflict (id) do nothing;
    return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
    after insert on auth.users
    for each row execute function public.handle_new_user();

-- ---------- keep updated_at honest ----------
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
    new.updated_at = now();
    return new;
end;
$$;

-- ---------- privileges ----------
-- Supabase tables created outside the dashboard do not inherit grants, and RLS
-- alone is not enough: without these the anon key gets "permission denied" on
-- every table even though the policies allow it.
grant usage on schema public to anon, authenticated;

grant select on all tables in schema public to anon;
grant insert on offer_views, takedown_requests, reports to anon;

grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;

-- the server-side key keeps full access, the way Supabase expects it to
grant usage on schema public to service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;

alter default privileges in schema public grant select on tables to anon;
alter default privileges in schema public grant select, insert, update, delete on tables to authenticated;
alter default privileges in schema public grant all on tables to service_role;

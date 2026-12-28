-- 0005_business_brand_flag.sql — tell a recognised brand from a small local shop
--
-- The catalogue is brands-first: he does not want to review hundreds of small
-- independents to find the names he cares about. Nothing is deleted; a local
-- shop can be archived (status suspended) instead of sitting in the queue.

alter table businesses add column if not exists is_brand boolean not null default false;
create index if not exists businesses_brand_idx on businesses (is_brand, status);

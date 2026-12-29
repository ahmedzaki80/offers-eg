-- 0007_offer_cover_provenance.sql — every product photo remembers where it came from
--
-- The card used to fall back to the store's wordmark because no offer had a
-- photo. From now on an offer carries the product itself, and the photo is
-- stored in our own bucket: hotlinking a brand CDN breaks silently the moment
-- they rotate the file or start refusing referrers.
--
-- Two columns keep the chain honest: which page the photo was taken from, and
-- when. The offer page prints that link under the photo, so if anyone asks
-- where a picture belongs, the answer is on the page.

alter table offers add column if not exists cover_source_url text;
alter table offers add column if not exists cover_captured_at timestamptz;

comment on column offers.cover_source_url is 'the brand page the product photo was taken from';
comment on column offers.cover_captured_at is 'when the photo was copied from that page into our bucket';

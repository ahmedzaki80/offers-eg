import io
p = "/workspace/offers-eg/supabase/migrations/0001_init.sql"
s = io.open(p, encoding="utf-8").read()

s = s.replace("""create table user_preferences (
    user_id uuid primary key references profiles (id) on delete cascade,
    governorate_id int references governorates (id),
    area_id int references areas (id),""",
"""create table user_preferences (
    user_id uuid primary key references profiles (id) on delete cascade,
    governorate_id int,
    area_id int,""")

s = s.replace("""create index areas_city_idx on areas (city_id);""",
"""create index areas_city_idx on areas (city_id);

alter table user_preferences
    add constraint user_preferences_governorate_fk foreign key (governorate_id) references governorates (id) on delete set null;
alter table user_preferences
    add constraint user_preferences_area_fk foreign key (area_id) references areas (id) on delete set null;""")

io.open(p, "w", encoding="utf-8").write(s)
print("patched")

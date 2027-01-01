-- 🎂 Xüsusi tort: saytdan (almond-experience) gələn sifarişlər anbar proqramına avtomatik düşür.
-- Bir dəfə işlədilir (Supabase → SQL Editor → Run). Yalnız ƏLAVƏ edir, mövcud məlumatlara toxunmur. Təkrar işlətmək olar.
--
-- Sonra SQL Editor-da (parolu özünüz uydurun, ən azı 12 simvol; heç kimə yazmayın):
--   select almond.set_cake_key('BURAYA-PAROL');
-- Eyni parolu Vercel-də saytın Settings → Environment Variables bölməsinə ANBAR_KEY adı ilə yazın və Redeploy edin.

-- Parolun yalnız "barmaq izi" (sha256) saxlanır; parolun özü bazada olmur.
create table if not exists almond.cake_key (
  id   int  primary key default 1 check (id = 1),
  hash text not null,
  set_at timestamptz not null default now()
);
alter table almond.cake_key enable row level security;   -- heç bir siyasət yoxdur: proqramdan oxunmur

create or replace function almond.set_cake_key(p text) returns text
language plpgsql security definer set search_path = '' as $$
begin
  if p is null or length(p) < 12 then raise exception 'Parol ən azı 12 simvol olmalıdır'; end if;
  insert into almond.cake_key (id, hash, set_at) values (1, encode(sha256(convert_to(p, 'UTF8')), 'hex'), now())
  on conflict (id) do update set hash = excluded.hash, set_at = now();
  return 'Parol yadda saxlandı';
end $$;
revoke execute on function almond.set_cake_key(text) from public, anon, authenticated;

-- Sayt sifarişi göndərir: meta cake-<saytdakı №>. Yeni sifariş → status "new"; təkrar gələrsə yalnız "site" hissəsi yenilənir
-- (proqramda yazılan status, beh, qiymət, "alındı" qeydləri qalır).
create or replace function almond.cake_in(p_key text, p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare h text; no text; i text; d jsonb; nv int;
begin
  select k.hash into h from almond.cake_key k where k.id = 1;
  if h is null or p_key is null or encode(sha256(convert_to(p_key, 'UTF8')), 'hex') <> h then
    raise exception 'İcazə yoxdur' using errcode = '42501';
  end if;
  if p is null or jsonb_typeof(p) <> 'object' or octet_length(p::text) > 30000 then raise exception 'Səhv məlumat'; end if;
  no := p->>'no';
  if no is null or no !~ '^[0-9]{1,9}$' then raise exception 'Sifariş nömrəsi yoxdur'; end if;
  i := 'cake-' || no;
  if exists (select 1 from almond.records r where r.kind = 'meta' and r.id = i) then
    update almond.records r set data = jsonb_set(r.data, '{site}', p), version = r.version + 1, updated_at = clock_timestamp()
     where r.kind = 'meta' and r.id = i returning r.version, r.data into nv, d;
  else
    d := jsonb_build_object('id', no::bigint, 'site', p, 'status', 'new', 'in_at', now());
    insert into almond.records (kind, id, version, data) values ('meta', i, 1, d);
    nv := 1;
  end if;
  insert into almond.history (kind, id, version, data) values ('meta', i, nv, d);
  return jsonb_build_object('ok', true, 'id', i, 'version', nv);
end $$;
-- v132: sayt (anon) sxemə girə bilsin, amma yalnız cake_in-i çağıra bilsin: cədvəllər və qalan funksiyalar ona bağlı qalır.
-- Bu icazə olmadan saytın sorğusu "permission denied for schema almond" alır.
revoke all on all tables in schema almond from public, anon;
revoke execute on all functions in schema almond from public, anon;
grant usage on schema almond to anon;
grant execute on function almond.cake_in(text, jsonb) to anon, authenticated;

-- Tort şöbəsinin girişi (Authentication → Users → Add user: tort@almond.local, parol, Auto Confirm), sonra:
--   select almond.add_member('tort@almond.local', 'Xüsusi tort');

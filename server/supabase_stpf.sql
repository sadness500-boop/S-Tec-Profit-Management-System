-- =====================================================================
--  S-Tec Profit Management System(에스텍 손익관리·손익개선 시스템) — 통합 로그인 서버 작업
--  Designed & Developed by Rat Rae Choi
--
--  ● 어디에 실행하나요?  통합 로그인 Supabase 프로젝트(mnsuebexlzhvomxhrear) → SQL Editor → 이 파일 전체 붙여넣기 → Run
--  ● 무엇을 하나요?
--    1) 통합관리 시스템 「프로그램 등록부」(program_registry)에 손익관리 시스템(stpf)을 통합 출입관리(sort 110) 다음 카드(sort 115)로 등록
--    2) 프로그램별 권한(app_access)에서 stpf 지정 가능하게 함
--    3) 공유 손익 자료 pf_records + pf_put · pf_list · pf_delete
--       - kind: m(사업장×월 손익) · ct(계약) · oh(간접비) · task(개선과제) · leak(누수) · cfg(사업장 설정)
--       - 사용자는 자기 자료를 올리고 고침 · 제작자·관리자는 전체 · 담당 지사를 받은 사용자는 그 지사 자료
--       - 마감(st = closed)한 달은 제작자·관리자만 고칠 수 있음(재오픈)
--    4) 월간 손익 지표 pf_kpi + pf_kpi_put · pf_kpi_list → 성과관리 · 통합관리 메인이 읽음
--  ● 기존 자료는 지우지 않습니다. 다시 실행해도 안전합니다.
-- =====================================================================
do $$
declare c record;
begin
  if to_regclass('public.program_registry') is not null then
    insert into public.program_registry (code, name, full_name, url, icon, color, sort, uses_access, version, note)
    values ('stpf', '손익관리 시스템', 'S-Tec Profit Management System',
            'https://sadness500-boop.github.io/S-Tec-Profit-Management-System/',
            'assets/apps/stpf.png', '#0B6E4F', 115, true, '1.0.0',
            '사업장별 · 고객사별 · 계약별 손익 · 적자 원인 · 손익개선 과제 · 적정 계약금액 · 재계약 인상률')
    on conflict (code) do update set name = excluded.name, url = excluded.url, icon = excluded.icon, full_name = excluded.full_name,
      color = excluded.color, sort = excluded.sort, note = excluded.note, uses_access = excluded.uses_access, version = excluded.version;
  end if;
  if to_regclass('public.app_access') is not null then
    for c in select conname from pg_constraint
             where conrelid = 'public.app_access'::regclass and contype = 'c'
               and pg_get_constraintdef(oid) ilike '%(app = ANY%'
    loop
      execute format('alter table public.app_access drop constraint %I', c.conname);
    end loop;
  end if;
end $$;

-- 공유 손익 자료 --------------------------------------------------------------
create table if not exists public.pf_records (
  id          text primary key,                 -- m_사업장키_2026-11 · ct_사업장키 · oh_2026-11 · task_… · leak_… · cfg_사업장키
  owner       uuid not null default auth.uid(),
  site_key    text not null default '',
  site_name   text not null default '',
  org         text not null default '',
  br          text not null default '',
  kind        text not null,                    -- m · ct · oh · task · leak · cfg
  ym          text not null default '',         -- 2026-11 (m · oh)
  data        jsonb not null,
  updated_at  timestamptz not null default now()
);
create index if not exists pf_records_ym_idx on public.pf_records (ym);
create index if not exists pf_records_site_idx on public.pf_records (site_key, kind, ym);
alter table public.pf_records enable row level security;
-- 표에 직접 접근하는 정책은 두지 않고 아래 함수로만 읽고 씁니다(손익 · 급여 자료 보호).

create or replace function public._pf_scope() returns json
language plpgsql stable security definer set search_path = public as $$
declare pr public.profiles; br text[] := '{}';
begin
  select * into pr from public.profiles where id = auth.uid();
  if not found or pr.status <> 'active' then return json_build_object('ok', false); end if;
  if pr.role in ('owner','admin') then return json_build_object('ok', true, 'all', true); end if;
  if to_regclass('public.app_access') is not null then
    execute 'select coalesce(branches, ''{}'') from public.app_access where user_id = $1 and app = ''stpf'' and perm = ''use''' into br using pr.id;
  end if;
  return json_build_object('ok', true, 'all', false, 'branches', coalesce(br, '{}'));
end $$;

create or replace function public.pf_put(p_rows jsonb) returns json
language plpgsql security definer set search_path = public as $$
declare r jsonb; n int := 0; sc json := public._pf_scope(); cur public.pf_records; isall boolean;
begin
  if not (sc->>'ok')::boolean then raise exception '승인된 계정만 저장할 수 있습니다'; end if;
  if jsonb_typeof(p_rows) <> 'array' then raise exception '목록 형식이 아닙니다'; end if;
  if octet_length(p_rows::text) > 8000000 then raise exception '한 번에 올리는 자료가 너무 큽니다(8MB 초과)'; end if;
  isall := coalesce((sc->>'all')::boolean, false);
  for r in select * from jsonb_array_elements(p_rows) loop
    select * into cur from public.pf_records where id = r->>'id';
    if found and cur.owner <> auth.uid() and not isall then continue; end if;
    -- 마감한 달(손익)은 제작자·관리자만 고침(재오픈 포함)
    if found and cur.kind = 'm' and cur.data->>'st' = 'closed' and not isall then continue; end if;
    insert into public.pf_records (id, owner, site_key, site_name, org, br, kind, ym, data, updated_at)
    values (r->>'id', coalesce(cur.owner, auth.uid()), coalesce(r->>'site_key',''), coalesce(r->>'site_name',''), coalesce(r->>'org',''), coalesce(r->>'br',''),
            r->>'kind', coalesce(r->>'ym',''), r->'data', now())
    on conflict (id) do update set site_name = excluded.site_name, org = excluded.org, br = excluded.br, ym = excluded.ym, data = excluded.data, updated_at = now();
    n := n + 1;
  end loop;
  return json_build_object('ok', true, 'count', n);
end $$;

-- p_from · p_to = 'YYYY-MM' — 손익(m) · 간접비(oh)는 그 기간, 계약 · 과제 · 누수 · 설정은 모두
create or replace function public.pf_list(p_from text, p_to text) returns setof public.pf_records
language plpgsql stable security definer set search_path = public as $$
declare sc json := public._pf_scope(); brs text[];
begin
  if not (sc->>'ok')::boolean then return; end if;
  if (sc->>'all')::boolean then
    return query select * from public.pf_records where (kind not in ('m','oh')) or (ym between p_from and p_to) order by ym limit 50000;
  end if;
  select coalesce(array_agg(x), '{}') into brs from json_array_elements_text(sc->'branches') x;
  return query select * from public.pf_records
    where ((kind not in ('m','oh')) or (ym between p_from and p_to))
      and (owner = auth.uid() or (array_length(brs,1) > 0 and org = 'best' and br = any(brs)))
    order by ym limit 50000;
end $$;

create or replace function public.pf_delete(p_ids text[]) returns json
language plpgsql security definer set search_path = public as $$
declare sc json := public._pf_scope(); n int;
begin
  if not (sc->>'ok')::boolean then raise exception '승인된 계정만 지울 수 있습니다'; end if;
  delete from public.pf_records
   where id = any(p_ids)
     and (coalesce((sc->>'all')::boolean, false) or (owner = auth.uid() and not (kind = 'm' and data->>'st' = 'closed')));
  get diagnostics n = row_count;
  return json_build_object('ok', true, 'count', n);
end $$;

-- 월간 손익 지표(성과관리 · 통합관리 메인이 읽음) -----------------------------------
create table if not exists public.pf_kpi (
  site_key   text not null,
  ym         text not null,                    -- 2026-11
  site_name  text not null default '',
  org        text not null default '',
  br         text not null default '',
  data       jsonb not null,                   -- rev · direct · cm · op · op_rate · cm_rate · labor_rate · est_diff · fill · sub_rate · cls
  updated_at timestamptz not null default now(),
  primary key (site_key, ym)
);
alter table public.pf_kpi enable row level security;
create or replace function public.pf_kpi_put(p_rows jsonb) returns json
language plpgsql security definer set search_path = public as $$
declare r jsonb; n int := 0; sc json := public._pf_scope();
begin
  if not (sc->>'ok')::boolean then raise exception '승인된 계정만 저장할 수 있습니다'; end if;
  for r in select * from jsonb_array_elements(p_rows) loop
    insert into public.pf_kpi (site_key, ym, site_name, org, br, data, updated_at)
    values (r->>'site_key', r->>'ym', coalesce(r->>'site_name',''), coalesce(r->>'org',''), coalesce(r->>'br',''), r->'data', now())
    on conflict (site_key, ym) do update set site_name = excluded.site_name, data = excluded.data, updated_at = now();
    n := n + 1;
  end loop;
  return json_build_object('ok', true, 'count', n);
end $$;
-- 손익 지표는 민감 정보 — 제작자·관리자 전체, 그 밖에는 담당 지사(best) 사업장만
create or replace function public.pf_kpi_list(p_ym text) returns setof public.pf_kpi
language plpgsql stable security definer set search_path = public as $$
declare sc json := public._pf_scope(); brs text[];
begin
  if not (sc->>'ok')::boolean then return; end if;
  if (sc->>'all')::boolean then return query select * from public.pf_kpi where ym = p_ym; return; end if;
  select coalesce(array_agg(x), '{}') into brs from json_array_elements_text(sc->'branches') x;
  return query select * from public.pf_kpi where ym = p_ym and array_length(brs,1) > 0 and org = 'best' and br = any(brs);
end $$;

revoke all on function public._pf_scope() from public, anon;
revoke all on function public.pf_put(jsonb) from public, anon;
revoke all on function public.pf_list(text, text) from public, anon;
revoke all on function public.pf_delete(text[]) from public, anon;
revoke all on function public.pf_kpi_put(jsonb) from public, anon;
revoke all on function public.pf_kpi_list(text) from public, anon;
grant execute on function public.pf_put(jsonb), public.pf_list(text, text), public.pf_delete(text[]), public.pf_kpi_put(jsonb), public.pf_kpi_list(text) to authenticated;

-- 확인: stpf 한 줄 + 표 2개 0건 이상이 보이면 완료
select code, name, sort from public.program_registry where code = 'stpf';
select (select count(*) from public.pf_records) as pf_records, (select count(*) from public.pf_kpi) as pf_kpi;

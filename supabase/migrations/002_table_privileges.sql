-- KoDaLi: grant the SQL privileges required by PostgREST.
-- RLS remains enabled and continues to decide which rows each role can access.
alter table public.site_admins enable row level security;
alter table public.service_categories enable row level security;
alter table public.services enable row level security;
alter table public.certificates enable row level security;
alter table public.offers enable row level security;
alter table public.site_settings enable row level security;
alter table public.media enable row level security;

-- The public site reads published catalog and site information. RLS policies
-- still restrict catalog rows to visible entries for anon users.
grant select on table
  public.service_categories,
  public.services,
  public.certificates,
  public.offers,
  public.site_settings
to anon;

-- Authenticated owners can read and manage site content. Existing RLS policies
-- require public.is_site_admin() for mutations and expose hidden rows only to admins.
grant select, insert, update, delete on table
  public.service_categories,
  public.services,
  public.certificates,
  public.offers,
  public.site_settings,
  public.media
to authenticated;

-- Membership rows remain hidden from anon. RLS limits authenticated reads to
-- the caller's own UUID; admin checks use the is_site_admin() RPC.
grant select on table public.site_admins to authenticated;

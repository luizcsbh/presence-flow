-- PresenceFlow - Supabase Schema
-- Execute no SQL Editor do Supabase

-- ============================================================
-- EXTENSÕES
-- ============================================================
create extension if not exists "uuid-ossp";

-- ============================================================
-- TABELA: scanners (ESP32 registrados)
-- ============================================================
create table if not exists scanners (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  location    text,
  ip_address  text,
  last_seen   timestamptz,
  active      boolean default true,
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);

comment on table scanners is 'ESP32 scanners registrados no sistema';

-- ============================================================
-- TABELA: devices (dispositivos detectados)
-- ============================================================
create table if not exists devices (
  id           uuid primary key default gen_random_uuid(),
  mac_address  text unique not null,
  device_name  text,
  type         text default 'unknown' check (type in ('wifi', 'ble', 'unknown')),
  alias        text,
  trusted      boolean default false,
  first_seen   timestamptz default now(),
  last_seen    timestamptz default now(),
  created_at   timestamptz default now(),
  updated_at   timestamptz default now()
);

comment on table devices is 'Dispositivos Wi-Fi/BLE detectados';
comment on column devices.mac_address is 'Endereço MAC único do dispositivo';
comment on column devices.type is 'Tipo: wifi | ble | unknown';
comment on column devices.trusted is 'Dispositivo confiável/cadastrado';

-- ============================================================
-- TABELA: presence_logs (histórico de presença)
-- ============================================================
create table if not exists presence_logs (
  id           uuid primary key default gen_random_uuid(),
  device_id    uuid references devices(id) on delete cascade,
  scanner_id   uuid references scanners(id) on delete set null,
  rssi         integer,
  status       text default 'detected' check (status in ('detected', 'lost')),
  detected_at  timestamptz default now()
);

comment on table presence_logs is 'Histórico de eventos de presença';
comment on column presence_logs.rssi is 'Intensidade do sinal em dBm';
comment on column presence_logs.status is 'detected = entrou, lost = saiu';

-- ============================================================
-- ÍNDICES
-- ============================================================
create index if not exists idx_presence_logs_device_id    on presence_logs(device_id);
create index if not exists idx_presence_logs_scanner_id   on presence_logs(scanner_id);
create index if not exists idx_presence_logs_detected_at  on presence_logs(detected_at desc);
create index if not exists idx_presence_logs_status       on presence_logs(status);
create index if not exists idx_devices_mac                on devices(mac_address);
create index if not exists idx_devices_last_seen          on devices(last_seen desc);

-- ============================================================
-- TRIGGERS: updated_at automático
-- ============================================================
create or replace function update_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger trg_devices_updated_at
  before update on devices
  for each row execute function update_updated_at();

create trigger trg_scanners_updated_at
  before update on scanners
  for each row execute function update_updated_at();

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- Desabilitado por padrão para desenvolvimento.
-- Habilite e configure ao ir para produção.
-- ============================================================
alter table scanners     disable row level security;
alter table devices      disable row level security;
alter table presence_logs disable row level security;

-- Exemplo de policy para produção (descomente quando necessário):
-- alter table devices enable row level security;
-- create policy "Allow all" on devices for all using (true);

-- ============================================================
-- REALTIME
-- ============================================================
alter publication supabase_realtime add table presence_logs;
alter publication supabase_realtime add table devices;
alter publication supabase_realtime add table scanners;

-- ============================================================
-- DADOS INICIAIS (seed)
-- ============================================================
insert into scanners (name, location, ip_address) values
  ('ESP32-Lab', 'Laboratório Principal', '192.168.1.100')
on conflict do nothing;

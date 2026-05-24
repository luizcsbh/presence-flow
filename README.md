# PresenceFlow

Sistema de presença Wi-Fi/BLE utilizando ESP32 NodeMCU-32S V1, Node.js, Supabase e Vue.js.

---

# Tecnologias

## Firmware ESP32

- ESP-IDF
- FreeRTOS
- ESP-MQTT
- NimBLE (ESP-IDF port)

## Backend

- Node.js
- Fastify
- Socket.IO
- MQTT
- Supabase JS

## Frontend

- Vue 3
- Vite
- TailwindCSS
- Pinia
- Vue Router
- ApexCharts

---

# Funcionalidades

- scanner Wi-Fi
- scanner BLE
- dashboard realtime
- histórico de presença
- gráficos
- heatmap
- alertas
- WebSocket
- MQTT
- Supabase realtime

---

# Arquitetura

```txt
ESP32
 ├── BLE Scan
 ├── Wi-Fi Scan
 ├── RSSI Capture
 ├── HTTP/MQTT
 └── Node.js API

Node.js
 ├── Process Presence
 ├── Store Supabase
 ├── Emit WebSocket
 └── Manage Devices

Vue Dashboard
 ├── Online Devices
 ├── Presence Logs
 ├── Charts
 └── Heatmaps
```

---

# Estrutura do Projeto

```txt
presenceflow/
├── firmware/
├── backend/
├── dashboard/
├── docs/
└── docker/
```

---

# Instalação

## Clonar projeto

```bash
git clone https://github.com/seu-usuario/presenceflow.git
```

---

# Firmware ESP32

## Configurar ESP-IDF

Necessário ter o [ESP-IDF](https://docs.espressif.com/projects/esp-idf/en/latest/esp32/get-started/) instalado.

```bash
cd firmware
idf.py set-target esp32
idf.py menuconfig
idf.py build
idf.py flash monitor
```

---

# Configuração Wi-Fi

As configurações de Wi-Fi, MQTT e outros parâmetros devem ser feitas preferencialmente pelo `menuconfig`:

```bash
cd firmware
idf.py menuconfig
```

Ou editando os defines no código base.

---

# Instalar Backend

```bash
cd backend
npm install
```

---

# Configurar ambiente backend

Criar:

```txt
backend/.env
```

Exemplo:

```env
PORT=3000

SUPABASE_URL=https://xxxx.supabase.co
SUPABASE_KEY=your_key

MQTT_HOST=localhost
MQTT_PORT=1883
```

---

# Executar backend

```bash
npm run dev
```

---

# Instalar dashboard Vue

```bash
cd dashboard
npm install
```

---

# Executar dashboard

```bash
npm run dev
```

---

# Banco de Dados Supabase

## devices

```sql
create table devices (
  id uuid primary key default gen_random_uuid(),
  mac_address text unique,
  device_name text,
  type text,
  created_at timestamp default now()
);
```

## presence_logs

```sql
create table presence_logs (
  id uuid primary key default gen_random_uuid(),
  device_id uuid references devices(id),
  rssi integer,
  status text,
  detected_at timestamp default now()
);
```

---

# Fluxo do Sistema

```txt
ESP32
   ↓
Node.js API
   ↓
Supabase
   ↓
Vue Dashboard
```

---

# Dashboard

O painel fornece:

- dispositivos online
- intensidade do sinal
- gráficos
- alertas
- histórico
- heatmap

---

# Recursos Realtime

- Supabase Realtime
- Socket.IO
- MQTT

---

# Segurança

- JWT
- HTTPS
- Supabase Auth
- Row Level Security

---

# Casos de Uso

## Empresas

- monitoramento de presença
- ocupação de ambientes

## Eventos

- fluxo de visitantes

## Smart Home

- automação baseada em proximidade

## Comercial

- analytics de clientes

---

# Melhorias Futuras

- mobile app
- BLE Mesh
- IA
- mapas indoor
- multi-tenant

---

# Licença

MIT

---

# Autor

Luiz Santos

# CLAUDE.md

# PresenceFlow

Sistema de Presença Wi-Fi/BLE utilizando NodeMCU-32S V1 (ESP32), backend Node.js, Supabase e dashboard Vue.js.

---

# Visão Geral

PresenceFlow é uma plataforma IoT capaz de detectar dispositivos próximos utilizando Wi-Fi e Bluetooth Low Energy (BLE), enviando dados em tempo real para um backend Node.js conectado ao Supabase.

O sistema fornece:

- monitoramento de presença
- analytics em tempo real
- dashboard web moderno
- histórico de dispositivos
- alertas
- heatmaps
- integração MQTT/WebSocket

---

# Stack Oficial

## Firmware

- ESP32 NodeMCU-32S V1
- ESP-IDF
- FreeRTOS

## Backend

- Node.js
- Fastify
- Socket.IO
- MQTT
- Supabase

## Frontend

- Vue 3
- Vite
- Pinia
- TailwindCSS
- Vue Router
- ApexCharts

---

# Arquitetura

```txt
[ Smartphones / BLE Devices ]
               │
               ▼
┌────────────────────────┐
│ NodeMCU-32S V1 ESP32   │
│ Wi-Fi + BLE Scanner    │
└─────────────┬──────────┘
              │
              ▼
┌────────────────────────┐
│ Node.js API            │
│ Fastify + Socket.IO    │
└─────────────┬──────────┘
              │
              ▼
┌────────────────────────┐
│ Supabase               │
│ PostgreSQL + Realtime  │
└─────────────┬──────────┘
              ▼
┌────────────────────────┐
│ Vue Dashboard          │
│ Realtime Monitoring    │
└────────────────────────┘
```

---

# Funcionalidades

## Firmware ESP32

- Scanner BLE
- Scanner Wi-Fi
- Captura RSSI
- API REST Client
- MQTT Publisher
- WebSocket Client
- Dashboard local opcional

---

# Backend Node.js

## Responsabilidades

- Receber eventos do ESP32
- Processar presença
- Detectar entrada/saída
- Persistir dados no Supabase
- Emitir eventos realtime
- Gerenciar autenticação

---

# Dashboard Vue

## Recursos

- dispositivos online
- histórico
- intensidade do sinal
- heatmap
- gráficos
- alertas
- presença em tempo real
- filtros avançados

---

# Estrutura de Pastas

```txt
presenceflow/
├── firmware/
├── backend/
├── dashboard/
├── docs/
└── docker/
```

---

# Banco de Dados Supabase

## Tabelas principais

### devices

```sql
id
mac_address
device_name
type
created_at
updated_at
```

### presence_logs

```sql
id
device_id
rssi
status
detected_at
scanner_id
```

### scanners

```sql
id
name
location
ip_address
created_at
```

---

# Segurança

- JWT
- Supabase Auth
- HTTPS
- MQTT TLS
- Row Level Security (RLS)

---

# Casos de Uso

## Corporativo

- presença de funcionários
- ocupação de salas

## Eventos

- analytics de fluxo
- contagem de visitantes

## Smart Home

- automação baseada em presença

## Comercial

- monitoramento de clientes

---

# Melhorias Futuras

- BLE Mesh
- IA preditiva
- reconhecimento facial
- geofencing indoor
- multi-tenant SaaS
- mobile app

---

# Licença

MIT

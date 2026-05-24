# Guia de Setup e Instalação do PresenceFlow

Este guia cobre as etapas para inicializar localmente todos os módulos do projeto.

## Pré-requisitos
- Node.js (v18+)
- Framework [ESP-IDF (v5.0+)](https://docs.espressif.com/projects/esp-idf/en/latest/esp32/get-started/)
- Broker MQTT Local (Ex: Eclipse Mosquitto)
- Projeto Supabase criado para obter `SUPABASE_URL` e `SUPABASE_KEY`

---

## Passo 1: Inicializando o Broker MQTT
Caso utilize o Docker Compose configurado na pasta `docker/`:
```bash
cd docker
docker-compose up -d
```
*Isso iniciará um Broker MQTT rodando na porta `1883` do seu localhost.*

---

## Passo 2: Firmware (ESP32)
1. Navegue até o diretório do firmware e ative seu ambiente ESP-IDF:
```bash
cd firmware
get_idf  # Comando varia de acordo com o SO e instalação do IDF
```
2. Abra o menu de configuração para preencher suas credenciais de Wi-Fi e do Broker MQTT (caso tenha implementado como Kconfig) ou apenas edite os `#define` no código (`wifi_manager.c` e `mqtt_manager.c`).
```bash
idf.py menuconfig
```
3. Compile e envie para o hardware:
```bash
idf.py build
idf.py -p /dev/ttyUSB0 flash monitor
```

---

## Passo 3: Banco de Dados (Supabase)
Execute os scripts SQL disponíveis no seu projeto ou dashboard do Supabase para criar as tabelas necessárias:

```sql
CREATE TABLE devices (
  id uuid primary key default gen_random_uuid(),
  mac_address text unique,
  device_name text,
  type text,
  updated_at timestamp default now(),
  created_at timestamp default now()
);

CREATE TABLE presence_logs (
  id uuid primary key default gen_random_uuid(),
  device_id uuid references devices(id),
  rssi integer,
  status text,
  scanner_id text,
  detected_at timestamp default now()
);
```

---

## Passo 4: Servidor Backend (Node.js)
1. Navegue até a pasta, instale os pacotes e crie o `.env`:
```bash
cd backend
npm install
cp .env.example .env
```
2. Edite o `.env` preenchendo sua URL e KEY do Supabase, além dos dados do Broker MQTT (se for localhost, mantenha).
3. Inicie a API:
```bash
npm run dev
```

---

## Passo 5: Dashboard Frontend (Vue 3)
1. Com o backend já em pé e rodando, inicialize a interface:
```bash
cd dashboard
npm install
npm run dev
```
2. O servidor Vite lhe fornecerá uma URL local (normalmente `http://localhost:5173`). Abra em seu navegador e você deverá ver o sistema real-time captando os pings provenientes do ESP32!

# Arquitetura do PresenceFlow

O **PresenceFlow** foi desenhado com uma arquitetura de microsserviços baseada em eventos (Event-Driven Architecture) orientada a tempo real. A stack é separada em três camadas isoladas e com papéis muito bem definidos, interligadas por protocolos de baixa latência (MQTT e WebSocket).

## Visão Geral do Fluxo de Dados

```mermaid
graph TD
    A[Dispositivos BLE/Smartphones] -->|Advertise Packets| B(ESP32 Firmware)
    B -->|Publish via MQTT JSON| C(Broker MQTT Mosquitto)
    C -->|Subscribe| D(Backend Node.js)
    D -->|Upsert via REST| E[(Supabase DB)]
    D -->|Emit via WebSocket| F(Vue.js Dashboard)
    F -->|Fetch Inicial| D
```

## 1. Camada de Hardware (Firmware ESP32)
Desenvolvida utilizando o **ESP-IDF** nativo e orquestrada pelo **FreeRTOS**.
- **`wifi_manager`**: Gerencia de forma robusta a conexão e auto-reconexão no Wi-Fi.
- **`ble_scanner`**: Implementado com a biblioteca **NimBLE** em modo Passivo. Escuta os pulsos Bluetooth sem emitir avisos para poupar bateria e não ser detectado passivamente pelo usuário alvo. Captura o endereço MAC e avalia o RSSI.
- **`mqtt_manager`**: Responsável por manter o túnel com o Broker MQTT ativo e repassar a carga útil de leituras em tempo real de forma dessincronizada da task principal.

## 2. Camada de Integração (Backend Node.js)
Motor da regra de negócio que interliga a Nuvem ao Hardware. Escrito com **Fastify** para lidar com altas cargas de concorrência.
- **Ingestão e Parser (`presenceService`)**: Filtra eventos vazios, converte Strings em JSON, e aplica limites de Threshold para determinar se um sinal RSSI classifica a presença como `inside`, `nearby`, ou `outside`.
- **Persistência (`Supabase JS`)**: Utiliza chamadas assíncronas para atualizar tabelas PostgreSQL (`devices` e `presence_logs`). O comando *Upsert* é usado ativamente para evitar falhas de duplicação.
- **Broadcast (`Socket.IO`)**: Atua como o canal emissor multicast que alimenta o front-end quase sem latência.

## 3. Camada de Apresentação (Dashboard Vue 3)
Painel UI/UX Premium (utilizando TailwindCSS com efeitos de Glassmorphism) que dá vida aos dados puros.
- **`Store/Pinia`**: O cérebro do Frontend. Mantém um cache e um `Map` local dos MACs para garantir buscas em tempo `O(1)`. Além disso, remove visualmente (da contagem) aparelhos inativos por mais de 5 minutos.
- **Reatividade (`DeviceList`)**: Transforma números absolutos (como o RSSI em `-60dBm`) em componentes visuais, como barras de progresso animadas que variam de cor conforme a proximidade do aparelho monitorado.

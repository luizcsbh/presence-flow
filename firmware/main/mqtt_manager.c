#include "mqtt_manager.h"
#include "esp_log.h"
#include "mqtt_client.h"

static const char *TAG = "MQTT_MGR";
esp_mqtt_client_handle_t mqtt_client = NULL;

static void mqtt_event_handler(void *handler_args, esp_event_base_t base, int32_t event_id, void *event_data)
{
    esp_mqtt_event_handle_t event = event_data;
    switch ((esp_mqtt_event_id_t)event_id) {
    case MQTT_EVENT_CONNECTED:
        ESP_LOGI(TAG, "MQTT_EVENT_CONNECTED");
        // Topic example
        // esp_mqtt_client_subscribe(mqtt_client, "presence/config", 0);
        break;
    case MQTT_EVENT_DISCONNECTED:
        ESP_LOGI(TAG, "MQTT_EVENT_DISCONNECTED");
        break;
    case MQTT_EVENT_ERROR:
        ESP_LOGE(TAG, "MQTT_EVENT_ERROR");
        break;
    default:
        break;
    }
}

void mqtt_app_start(void) {
    ESP_LOGI(TAG, "MQTT client initialization started");

    // O IP seria trocado para o servidor MQTT do usuário
    esp_mqtt_client_config_t mqtt_cfg = {
        .broker.address.uri = "mqtt://192.168.0.36:1883", 
    };

    mqtt_client = esp_mqtt_client_init(&mqtt_cfg);
    if(mqtt_client == NULL) {
        ESP_LOGE(TAG, "Failed to init MQTT client");
        return;
    }
    
    esp_mqtt_client_register_event(mqtt_client, ESP_EVENT_ANY_ID, mqtt_event_handler, NULL);
    esp_mqtt_client_start(mqtt_client);
}

void mqtt_publish_presence(const char* mac, int rssi) {
    if (mqtt_client == NULL) return;
    
    char payload[128];
    // Scanner ID is hardcoded or could be configurable
    snprintf(payload, sizeof(payload), "{\"mac\": \"%s\", \"rssi\": %d, \"scanner_id\": \"esp32-scanner-01\"}", mac, rssi);
    
    int msg_id = esp_mqtt_client_publish(mqtt_client, "presence/devices", payload, 0, 0, 0);
    ESP_LOGI(TAG, "Published presence data, msg_id=%d, payload=%s", msg_id, payload);
}

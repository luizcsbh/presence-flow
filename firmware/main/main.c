#include <stdio.h>
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "esp_log.h"
#include "nvs_flash.h"
#include "esp_event.h"

// Component headers
#include "wifi_manager.h"
#include "ble_scanner.h"
#include "mqtt_manager.h"
#include "led_indicator.h"

static const char *TAG = "PresenceFlow";

void app_main(void)
{
    // Inicializa o indicador LED imediatamente (pisca lento = inicializando)
    led_indicator_init();
    led_indicator_set_mode(LED_MODE_BLINK_SLOW);

    // Initialize NVS for Wi-Fi and BLE storage
    esp_err_t ret = nvs_flash_init();
    if (ret == ESP_ERR_NVS_NO_FREE_PAGES || ret == ESP_ERR_NVS_NEW_VERSION_FOUND) {
      ESP_ERROR_CHECK(nvs_flash_erase());
      ret = nvs_flash_init();
    }
    ESP_ERROR_CHECK(ret);

    ESP_LOGI(TAG, "Starting PresenceFlow with ESP-IDF!");

    // Conectando ao Wi-Fi (pisca rápido)
    led_indicator_set_mode(LED_MODE_BLINK_FAST);
    wifi_init_sta();

    // Inicializa BLE scanner
    ble_scanner_init();

    // Conecta ao broker MQTT
    mqtt_app_start();

    // Sistema operando normalmente: heartbeat
    ESP_LOGI(TAG, "Sistema inicializado — LED em modo heartbeat");
    led_indicator_set_mode(LED_MODE_HEARTBEAT);

    while (1) {
        vTaskDelay(pdMS_TO_TICKS(10000));
    }
}

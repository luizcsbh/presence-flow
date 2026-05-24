idf_component_register(
    SRCS "main.c" "wifi_manager.c" "ble_scanner.c" "mqtt_manager.c" "led_indicator.c"
    INCLUDE_DIRS "."
    REQUIRES esp_wifi bt mqtt nvs_flash driver)
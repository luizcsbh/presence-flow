#include "led_indicator.h"

#include "driver/gpio.h"
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "freertos/semphr.h"
#include "esp_log.h"

static const char *TAG = "LED_IND";

/* Estado compartilhado entre app_main e a task de LED */
static volatile led_mode_t s_current_mode = LED_MODE_BLINK_SLOW;
static SemaphoreHandle_t   s_mode_mutex   = NULL;

/* ------------------------------------------------------------------ */
/*  Helpers                                                             */
/* ------------------------------------------------------------------ */

static inline void led_on(void)  { gpio_set_level(LED_ONBOARD_GPIO, 1); }
static inline void led_off(void) { gpio_set_level(LED_ONBOARD_GPIO, 0); }

static led_mode_t get_mode(void)
{
    led_mode_t m;
    xSemaphoreTake(s_mode_mutex, portMAX_DELAY);
    m = s_current_mode;
    xSemaphoreGive(s_mode_mutex);
    return m;
}

/* ------------------------------------------------------------------ */
/*  Task principal de controle do LED                                   */
/* ------------------------------------------------------------------ */

static void led_task(void *arg)
{
    (void)arg;

    for (;;) {
        switch (get_mode()) {

            /* ---- Apagado ------------------------------------------ */
            case LED_MODE_OFF:
                led_off();
                vTaskDelay(pdMS_TO_TICKS(100));
                break;

            /* ---- Aceso fixo --------------------------------------- */
            case LED_MODE_ON:
                led_on();
                vTaskDelay(pdMS_TO_TICKS(100));
                break;

            /* ---- Pisca lento: 500 ms ON / 500 ms OFF (1 Hz) ------- */
            case LED_MODE_BLINK_SLOW:
                led_on();
                vTaskDelay(pdMS_TO_TICKS(500));
                if (get_mode() != LED_MODE_BLINK_SLOW) break;
                led_off();
                vTaskDelay(pdMS_TO_TICKS(500));
                break;

            /* ---- Pisca rápido: 100 ms ON / 100 ms OFF (5 Hz) ------ */
            case LED_MODE_BLINK_FAST:
                led_on();
                vTaskDelay(pdMS_TO_TICKS(100));
                if (get_mode() != LED_MODE_BLINK_FAST) break;
                led_off();
                vTaskDelay(pdMS_TO_TICKS(100));
                break;

            /* ---- Tripla piscada + pausa longa (sinal de erro) ------ */
            case LED_MODE_BLINK_TRIPLE:
                for (int i = 0; i < 3; i++) {
                    if (get_mode() != LED_MODE_BLINK_TRIPLE) goto next_cycle;
                    led_on();
                    vTaskDelay(pdMS_TO_TICKS(100));
                    led_off();
                    vTaskDelay(pdMS_TO_TICKS(100));
                }
                vTaskDelay(pdMS_TO_TICKS(800));
                break;

            /* ---- Heartbeat: 2× rápido + pausa longa (operando) ---- */
            case LED_MODE_HEARTBEAT:
                for (int i = 0; i < 2; i++) {
                    if (get_mode() != LED_MODE_HEARTBEAT) goto next_cycle;
                    led_on();
                    vTaskDelay(pdMS_TO_TICKS(80));
                    led_off();
                    vTaskDelay(pdMS_TO_TICKS(80));
                }
                vTaskDelay(pdMS_TO_TICKS(1200));
                break;

            default:
                led_off();
                vTaskDelay(pdMS_TO_TICKS(100));
                break;
        }
        next_cycle:;
    }
}

/* ------------------------------------------------------------------ */
/*  API pública                                                         */
/* ------------------------------------------------------------------ */

void led_indicator_init(void)
{
    /* Configura GPIO do LED onboard como saída */
    gpio_config_t io_conf = {
        .pin_bit_mask = (1ULL << LED_ONBOARD_GPIO),
        .mode         = GPIO_MODE_OUTPUT,
        .pull_up_en   = GPIO_PULLUP_DISABLE,
        .pull_down_en = GPIO_PULLDOWN_DISABLE,
        .intr_type    = GPIO_INTR_DISABLE,
    };
    ESP_ERROR_CHECK(gpio_config(&io_conf));
    led_off();

    /* Mutex para acesso thread-safe ao modo */
    s_mode_mutex = xSemaphoreCreateMutex();
    configASSERT(s_mode_mutex != NULL);

    /* Cria task de controle do LED (stack 2 kB, prioridade 2) */
    BaseType_t ret = xTaskCreate(
        led_task,
        "led_task",
        2048,
        NULL,
        2,
        NULL
    );
    configASSERT(ret == pdPASS);

    ESP_LOGI(TAG, "LED indicator inicializado (GPIO %d)", LED_ONBOARD_GPIO);
}

void led_indicator_set_mode(led_mode_t mode)
{
    xSemaphoreTake(s_mode_mutex, portMAX_DELAY);
    s_current_mode = mode;
    xSemaphoreGive(s_mode_mutex);
    ESP_LOGD(TAG, "Modo alterado para %d", (int)mode);
}

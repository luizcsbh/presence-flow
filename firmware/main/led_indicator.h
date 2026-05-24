#pragma once

/**
 * @file led_indicator.h
 * @brief Indicador de status via LEDs embutidos no ESP32 NodeMCU-32S V1
 *
 * GPIO 2 → LED azul embutido (único LED onboard do NodeMCU-32S)
 *
 * Padrões de piscar:
 *  - LED_MODE_OFF         : LED apagado
 *  - LED_MODE_ON          : LED aceso (fixo)
 *  - LED_MODE_BLINK_SLOW  : pisca lento (1 Hz)  — aguardando Wi-Fi
 *  - LED_MODE_BLINK_FAST  : pisca rápido (5 Hz) — conectando / atividade BLE
 *  - LED_MODE_BLINK_TRIPLE: três piscadas rápidas + pausa — erro
 *  - LED_MODE_HEARTBEAT   : heartbeat suave (2 piscadas rápidas + pausa longa) — operando
 */

#include <stdint.h>

/** GPIOs dos LEDs disponíveis na placa */
#define LED_ONBOARD_GPIO  2   /**< LED azul embutido no NodeMCU-32S */

/** Modos de operação do indicador */
typedef enum {
    LED_MODE_OFF = 0,       /**< Apagado                                    */
    LED_MODE_ON,            /**< Aceso fixo                                 */
    LED_MODE_BLINK_SLOW,    /**< 1 Hz — aguardando/inicializando            */
    LED_MODE_BLINK_FAST,    /**< 5 Hz — atividade intensa / conectando      */
    LED_MODE_BLINK_TRIPLE,  /**< 3× rápido + pausa — erro                  */
    LED_MODE_HEARTBEAT,     /**< 2× rápido + pausa longa — operando normal  */
} led_mode_t;

/**
 * @brief Inicializa o driver de LED e cria a task FreeRTOS de controle.
 *        Deve ser chamado uma única vez em app_main().
 */
void led_indicator_init(void);

/**
 * @brief Altera o padrão de piscar do LED onboard em tempo real.
 *        Thread-safe — pode ser chamado de qualquer task.
 *
 * @param mode  Novo modo desejado (led_mode_t)
 */
void led_indicator_set_mode(led_mode_t mode);

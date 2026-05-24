#ifndef MQTT_MANAGER_H
#define MQTT_MANAGER_H

void mqtt_app_start(void);
void mqtt_publish_presence(const char* mac, int rssi);

#endif

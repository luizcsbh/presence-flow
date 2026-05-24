#!/usr/bin/env bash
set -e
# 1. Firmware
cd /Users/luizsantos/Projects/presence-flow/firmware
idf.py set-target esp32
idf.py build
idf.py -p /dev/ttyUSB0 flash monitor &

# 2. Backend
cd /Users/luizsantos/Projects/presence-flow/backend
npm run dev &

# 3. Dashboard
cd /Users/luizsantos/Projects/presence-flow/dashboard
npm run dev
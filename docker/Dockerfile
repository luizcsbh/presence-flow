# Dockerfile for building Presence Flow firmware with ESP-IDF
# ------------------------------------------------------------
# Multi‑stage build:
#   1️⃣ Builder image – installs ESP-IDF, Python, Ninja, CMake, and all toolchains.
#   2️⃣ Runtime image – contains only the compiled binary (optional for OTA).
# ------------------------------------------------------------
# Base image with all required packages (Ubuntu 22.04 is a common choice).
FROM ubuntu:22.04 AS builder

# Install required system packages
RUN apt-get update && \
    DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends \
        git wget ca-certificates python3 python3-pip python3-venv \
        cmake ninja-build gcc g++ libssl-dev libffi-dev && \
    rm -rf /var/lib/apt/lists/*

# Set ESP‑IDF version (matching the host version 6.1)
# Set ESP‑IDF version (matching the host version 6.1)
ARG IDF_VERSION=v6.1.0
ENV IDF_PATH=/opt/esp-idf

# Clone ESP‑IDF and install the toolchain
RUN git clone --depth 1 --branch $IDF_VERSION https://github.com/espressif/esp-idf $IDF_PATH && \
    $IDF_PATH/install.sh && \
    rm -rf $IDF_PATH/.git

# Create a Python virtual environment for the IDF tools (used by export script)
RUN python3 -m venv $IDF_PATH/esp-idf-tools && \
    $IDF_PATH/esp-idf-tools/bin/pip install -r $IDF_PATH/requirements.txt

# Copy the project source code into the container
WORKDIR /project
COPY . .

# Export the ESP‑IDF environment and build the firmware
RUN git clone https://github.com/espressif/esp-mqtt components/mqtt && \
    bash -c "source $IDF_PATH/export.sh && idf.py set-target esp32 && idf.py reconfigure && idf.py build"

# ------------------------------------------------------------
# Optional: create a lightweight image that contains only the built binaries
FROM alpine:3.19 AS runtime

# Copy the compiled firmware (binary and partition table) from the builder stage
COPY --from=builder /project/build/*.bin /app/
COPY --from=builder /project/build/*.elf /app/
COPY --from=builder /project/build/*.map /app/

WORKDIR /app

# The container entrypoint can be a simple shell to inspect the binaries.
# Users typically flash the binary from the host, so we just keep the files.
CMD ["/bin/sh"]

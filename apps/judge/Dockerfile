FROM node:22-bookworm-slim

ARG KOTLIN_VERSION=2.1.0

RUN apt-get update \
  && apt-get install --no-install-recommends -y ca-certificates curl g++ openjdk-17-jdk python3 unzip \
  && npm install --global typescript@5.7.3 \
  && curl --fail --location --silent --show-error \
    "https://github.com/JetBrains/kotlin/releases/download/v${KOTLIN_VERSION}/kotlin-compiler-${KOTLIN_VERSION}.zip" \
    --output /tmp/kotlin.zip \
  && unzip -q /tmp/kotlin.zip -d /opt \
  && ln -s /opt/kotlinc/bin/kotlinc /usr/local/bin/kotlinc \
  && rm -rf /tmp/kotlin.zip /var/lib/apt/lists/*

RUN useradd --create-home --uid 10001 runner
USER runner
WORKDIR /workspace

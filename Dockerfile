# ==============================================================================
# OmniFetch PRO — Universal Video Downloader & HLS Stream Muxer
# Multi-Stage Production Dockerfile
# ==============================================================================

FROM python:3.11-slim AS builder

WORKDIR /build

# Install build tools and compile dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    curl \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir --user -r requirements.txt

# Final Runtime Image
FROM python:3.11-slim AS runtime

# System metadata
LABEL maintainer="luminariadev <rizkianuari83@gmail.com>"
LABEL description="OmniFetch PRO: Universal Video Downloader & HLS Muxer with DoH ISP Bypass"
LABEL version="4.19.0"

WORKDIR /app

# Install runtime utilities: ffmpeg (for HLS muxing and transcoding) and curl (for DoH operations)
RUN apt-get update && apt-get install -y --no-install-recommends \
    ffmpeg \
    curl \
    ca-certificates \
    && rm -rf /var/lib/apt/lists/*

# Copy installed python dependencies from builder
COPY --from=builder /root/.local /root/.local
ENV PATH=/root/.local/bin:$PATH

# Create non-root directories with appropriate write permissions
RUN mkdir -p /app/downloads /app/cache

# Copy application source and assets
COPY app /app/app
COPY static /app/static
COPY requirements.txt /app/

# Expose standard application port
EXPOSE 8000

# Healthcheck configuration
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD curl -f http://127.0.0.1:8000/api/system-info || exit 1

# Launch production ASGI server
CMD ["python", "-m", "uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]

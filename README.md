# OmniFetch PRO — Universal Video Downloader & HLS Stream Muxer

<p align="center">
  <img src="https://img.shields.io/badge/OmniFetch_PRO-v4.19.0-3b82f6?style=for-the-badge&logo=fastapi&logoColor=white" alt="OmniFetch PRO Version" />
  <img src="https://img.shields.io/badge/Python-3.11+-3776ab?style=for-the-badge&logo=python&logoColor=white" alt="Python" />
  <img src="https://img.shields.io/badge/FastAPI-0.100+-009688?style=for-the-badge&logo=fastapi&logoColor=white" alt="FastAPI" />
  <img src="https://img.shields.io/badge/FFmpeg-8.1-007808?style=for-the-badge&logo=ffmpeg&logoColor=white" alt="FFmpeg" />
  <img src="https://img.shields.io/badge/Docker-Ready-2496ed?style=for-the-badge&logo=docker&logoColor=white" alt="Docker" />
  <img src="https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge" alt="License" />
</p>

---

## ⚡ Overview

**OmniFetch PRO** is an enterprise-grade, privacy-first media ingestion engine and live HLS stream muxer designed to extract, transcode, and archive high-definition video and audio streams from modern web platforms. 

Built on a robust **FastAPI** backend and wrapped in the **Liquid Crystal Pro** glassmorphism interface (inspired by Apple macOS HIG), OmniFetch PRO solves the three hardest problems in web media extraction:
1. **Aggressive Anti-Hotlinking & CDN 403 Forbidden**: Solved via built-in reverse proxying, `no-referrer` isolation, and dynamic vector fallback posters.
2. **Login-Walls & Ephemeral Stories**: Solved via a built-in Netscape `cookies.txt` Session Importer for authenticated Instagram & Facebook extraction.
3. **ISP DNS Hijacking & Censorship**: Solved via native **DNS-over-HTTPS (DoH)** resolver integration (Google, Cloudflare, Quad9) with real-time latency diagnostics.

---

## 🖼️ Application Interface & Studio Previews

<div align="center">

### 1. Universal Media Downloader & In-Studio Player
*Real-time media inspection, renditions matrix, and instant streaming player wrapped in macOS HIG glassmorphism.*
<br/>
<img src="docs/screenshots/universal_downloader.png" alt="Universal Downloader" width="100%" />

<br/><br/>

### 2. HLS Stream Capture & FFmpeg Muxer Lab
*Multi-variant `.m3u8` manifest parsing, stream copy vs. NVIDIA NVENC GPU transcoding, and live segment capture.*
<br/>
<img src="docs/screenshots/hls_stream_muxer.png" alt="HLS Stream Muxer" width="100%" />

<br/><br/>

### 3. Queue & Active Downloads Studio
*Real-time download task supervisor, chunk throughput monitor, and local directory dispatcher.*
<br/>
<img src="docs/screenshots/queue_downloads.png" alt="Queue Downloads" width="100%" />

<br/><br/>

### 4. Network Diagnostics & DNS-over-HTTPS (DoH) Studio
*Google, Cloudflare, and Quad9 upstream DoH latency benchmarking and Netscape Session Cookie Importer.*
<br/>
<img src="docs/screenshots/network_doh_settings.png" alt="Network and DoH Diagnostics" width="100%" />

</div>

---

## 🎯 Key Features & Capabilities

### 1. 🎬 Universal Multi-Engine Extraction
- **TikTok Stripper**: 100% watermark-free HD video download without third-party web scrapers.
- **Instagram & Facebook**: Dedicated Reels, Stories, and carousel downloader with Netscape session cookie support to bypass Meta's login-wall and rate limits.
- **WhatsApp Web Status Sniffer**: Direct blob and streaming buffer capture for ephemeral WhatsApp Web statuses and media messages.
- **Niche & Embedded Players**: Deep AST parsing and iframe unpacking for encrypted streaming services (`jwplyr`, `vidmonstr`, `vidovr`, `vidoy`).
- **yt-dlp Core Engine**: Full integration with the latest `yt-dlp` backend supporting thousands of media platforms.

### 2. 🎛️ HLS Stream Capture & FFmpeg Muxer Lab
- Parse and validate multi-bitrate HLS master manifests (`.m3u8`) and DASH MPD streams.
- Live stream transcoding and lossless muxing directly into **MP4**, **MKV**, or **TS**.
- Video encoding flexibility: Lossless stream copy (`-c copy`) for instant remuxing, or high-throughput GPU transcoding via **NVIDIA NVENC** (`h264_nvenc`).
- Real-time stream probe: Extracts audio codecs, video resolutions, bitrate profiles, and segment encryption states.

### 3. 🌐 DNS-over-HTTPS (DoH) ISP Bypass
- Query DNS records over encrypted TLS directly to upstream providers:
  - **Google Public DNS** (`dns.google` / `8.8.8.8`)
  - **Cloudflare 1.1.1.1** (`cloudflare-dns.com`)
  - **Quad9 Privacy DNS** (`dns.quad9.net` / `9.9.9.9`)
- Bypasses local ISP poisoning, transparent DNS proxies, and *Trust Positif / Internet Baik* blocks without requiring a system-wide VPN.
- Built-in ping latency benchmark in the Network Diagnostics studio.

### 4. 🍪 Netscape Cookie & Session Importer
- Import browser cookies in standard Netscape format (`cookies.txt`) via drag-and-drop or clipboard text paste.
- Automatically isolates and binds credentials to target domains (`.instagram.com`, `.facebook.com`, `.tiktok.com`).
- Live badge indicator reflecting active authentication state.

### 5. 💎 Liquid Crystal Pro Glassmorphism UI
- Fully responsive across all devices: 360px mobile viewports, tablets, and 4K desktop studio monitors.
- Mobile-optimized navigation header with sticky quick actions and touch-friendly controls.
- Dynamic responsive 2x2 pipeline mode selector and compact preview studio.
- In-studio video player with live duration, format, and bitrate meters.

---

## 🏗️ Architecture & Pipeline Flow

```mermaid
flowchart TD
    subgraph Client ["Client Browser (Liquid Crystal Pro UI)"]
        UI["Universal Downloader / HLS Muxer / Network Studio"]
        CookieUI["Session Cookie Importer Modal"]
    end

    subgraph API ["FastAPI Application Gateway"]
        Router["API Router (/api/*)"]
        ThumbProxy["DoH Thumbnail Proxy (/api/proxy-thumbnail)"]
        CookieMgr["Cookie & Session Manager"]
    end

    subgraph Pipeline ["Extraction & Ingestion Pipeline"]
        Manager["Pipeline Coordinator (app.extractors.manager)"]
        WA["WhatsApp Sniffer"]
        YTDL["yt-dlp Engine (+ Netscape Cookies)"]
        Niche["Niche Stream Parser (jwplyr/vidmonstr)"]
        Generic["Generic HTML5 / OpenGraph Scraper"]
    end

    subgraph Muxer ["HLS & Stream Processing"]
        HLSInspector["HLS Manifest Inspector"]
        FFmpegWorker["FFmpeg Muxer (Direct / NVENC GPU)"]
    end

    subgraph Network ["Network Transport Layer"]
        DoHResolver["DNS-over-HTTPS Resolver (8.8.8.8 / 1.1.1.1)"]
        CurlStream["Streaming Engine (curl + DoH pipe)"]
    end

    UI --> Router
    CookieUI --> CookieMgr
    Router --> Manager
    Router --> HLSInspector
    HLSInspector --> FFmpegWorker
    Manager --> WA
    Manager --> YTDL
    Manager --> Niche
    Manager --> Generic
    YTDL -.-> CookieMgr
    Router --> ThumbProxy
    ThumbProxy --> CurlStream
    CurlStream --> DoHResolver
    FFmpegWorker --> CurlStream
```

---

## 🚀 Getting Started

### Prerequisites
- **Python 3.11+** installed
- **FFmpeg 6.0+** installed and available in system `PATH`
- **cURL 7.80+** (with DoH `--doh-url` support)

### Option 1: One-Click Windows Launcher (Recommended)
Simply double-click the included batch script:
```cmd
run.bat
```
or via PowerShell:
```powershell
.\start.ps1
```
The application will boot on `http://127.0.0.1:8000` and automatically open your default browser.

### Option 2: Manual Local Setup
1. Clone the repository:
   ```bash
   git clone https://github.com/luminariadev/omnifetch-pro.git
   cd omnifetch-pro
   ```
2. Create and activate a virtual environment:
   ```bash
   python -m venv .venv
   # Windows:
   .venv\Scripts\activate
   # Linux/macOS:
   source .venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Run the development server:
   ```bash
   uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
   ```

### Option 3: Docker & Docker Compose
Deploy instantly inside an isolated multi-stage container:
```bash
docker compose up -d --build
```
Access the application at `http://localhost:8000`.

---

## 📡 REST API Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/` | Serves the Liquid Crystal Pro Web Application |
| `GET` | `/api/system-info` | Returns runtime health, feature list, and active cookie counts |
| `POST` | `/api/inspect` | Inspects a media URL and returns available resolutions and formats |
| `POST` | `/api/batch-inspect` | Concurrently inspects a batch array of media URLs |
| `GET` | `/api/download` | Streams remote media directly to client with custom filename |
| `GET` | `/api/preview` | Range-supported direct streaming for in-browser video playback |
| `GET` | `/api/proxy-thumbnail` | Proxies CDN thumbnails via DoH to bypass 403 hotlinking restrictions |
| `POST` | `/api/save-local` | Downloads and commits media directly to host machine filesystem |
| `GET` | `/api/cookies/status` | Reports presence and domain mappings of Netscape `cookies.txt` |
| `POST` | `/api/cookies/upload` | Uploads a `cookies.txt` session file |
| `POST` | `/api/cookies/save-text` | Imports raw Netscape cookie text from clipboard |
| `DELETE` | `/api/cookies` | Purges current session cookies from server memory and disk |
| `POST` | `/api/doh/test` | Benchmarks latency against Google, Cloudflare, or Quad9 DoH |
| `POST` | `/api/hls/inspect` | Parses an HLS `.m3u8` playlist for audio/video stream variants |
| `POST` | `/api/hls/mux` | Dispatches FFmpeg to download and mux an HLS stream into MP4/MKV/TS |
| `POST` | `/api/cache/purge` | Flushes cached temporary chunks and thumbnail buffers |

---

## 🧪 Testing & Quality Assurance

A comprehensive automated test suite covers the complete application lifecycle:
```bash
python -m pytest tests/ -v
```

GitHub Actions executes the full compilation and pytest suite on every push and pull request to `main`.

---

## 🔒 Security & Privacy Notice

- **Ephemeral Sessions**: OmniFetch PRO operates strictly on user-supplied cookies. All cookie storage is local and can be cleared at any time via the UI or `DELETE /api/cookies`.
- **Zero Telemetry**: No user analytics, tracking scripts, or external telemetry libraries are included.
- **Fair Use**: OmniFetch PRO is designed for personal archival, content creators backing up their own media, and educational network analysis. Respect the copyright and terms of service of any third-party platform.

---

## 📄 License & Maintainer

Distributed under the **MIT License**. See [LICENSE](file:///d:/Rizkia/Project%20Software/Video%20Downloader/LICENSE) for complete terms.

Crafted with precision by **[Luminaria / Rizkia Nuari](https://github.com/luminariadev)**.

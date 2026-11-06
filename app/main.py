import os
import shutil
import urllib.parse
from typing import List, Optional, Dict, Any
from fastapi import FastAPI, Query, HTTPException, UploadFile, File, Body
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, StreamingResponse, JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from app.models import (
    InspectRequest, InspectResponse,
    BatchInspectRequest,
    SaveLocalRequest, SaveLocalResponse
)
from app.extractors.manager import extract_media
from app.downloader import stream_via_curl, save_media_to_local_disk
from app.utils import sanitize_filename, get_default_downloads_dir, probe_media_headers
from app.cookie_manager import parse_cookies_file, save_cookies_text, clear_cookies, get_cookies_path
from app.hls_manager import inspect_hls_manifest, mux_hls_stream, test_doh_latency

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STATIC_DIR = os.path.join(BASE_DIR, "static")

app = FastAPI(
    title="OmniFetch PRO — Universal Video Downloader & HLS Muxer",
    description="High-performance media ingestion, DoH anti-blocking, and live HLS stream muxer suite.",
    version="4.19.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount static assets
app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")

@app.get("/")
@app.head("/")
def serve_index():
    return FileResponse(os.path.join(STATIC_DIR, "index.html"))

@app.get("/api/system-info")
def get_system_info():
    cookies_info = parse_cookies_file()
    return {
        "app_name": "OmniFetch PRO",
        "tagline": "Universal Video Downloader & HLS Muxer",
        "version": "4.19.0",
        "default_downloads_dir": get_default_downloads_dir(),
        "cookies": cookies_info,
        "supported_features": [
            "DNS-over-HTTPS (DoH) Google 8.8.8.8 / Cloudflare / Quad9",
            "TikTok Stripper (100% Watermark-free HD)",
            "Instagram & Facebook Session / Cookie Importer (Login-wall Bypass)",
            "WhatsApp Web Status & Media Direct Buffer Streaming",
            "HLS Stream Capture & FFmpeg Muxer Lab (.m3u8, .mpd)",
            "Hardware Acceleration (NVENC / QuickSync / AMF)",
            "Batch & Multi-link Ingestion Engine"
        ]
    }

# ----------------- Cookie / Session Importer Endpoints -----------------
class CookieTextRequest(BaseModel):
    cookies_text: str

@app.get("/api/cookies/status")
def get_cookie_status():
    return parse_cookies_file()

@app.post("/api/cookies/upload")
async def upload_cookies_file(file: UploadFile = File(None)):
    if not file:
        raise HTTPException(status_code=400, detail="No cookie file provided")
    content = await file.read()
    try:
        decoded = content.decode("utf-8", errors="replace")
        info = save_cookies_text(decoded)
        return {
            "success": True,
            "message": f"Berhasil mengimpor {info['total_cookies']} cookies!",
            "details": info
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/api/cookies/save-text")
def save_cookie_text(req: CookieTextRequest):
    if not req.cookies_text.strip():
        raise HTTPException(status_code=400, detail="Teks cookie tidak boleh kosong")
    try:
        info = save_cookies_text(req.cookies_text)
        return {
            "success": True,
            "message": f"Berhasil mengimpor {info['total_cookies']} cookies!",
            "details": info
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.delete("/api/cookies")
def delete_cookies():
    success = clear_cookies()
    return {
        "success": success,
        "message": "File cookies.txt berhasil dihapus." if success else "Gagal menghapus file cookies."
    }

# ----------------- DoH & Network Diagnostic Endpoints -----------------
class DohTestRequest(BaseModel):
    provider: str = "google"
    domain: str = "instagram.com"

@app.post("/api/doh/test")
def test_doh(req: DohTestRequest):
    return test_doh_latency(provider=req.provider, domain=req.domain)

# ----------------- HLS Muxer Endpoints -----------------
class HlsInspectRequest(BaseModel):
    url: str
    referer: Optional[str] = None
    use_doh: bool = True

class HlsMuxRequest(BaseModel):
    url: str
    output_format: str = "mp4"
    video_mode: str = "copy"
    output_name: Optional[str] = None

@app.post("/api/hls/inspect")
def inspect_hls(req: HlsInspectRequest):
    if not req.url or not req.url.strip():
        raise HTTPException(status_code=400, detail="URL HLS (.m3u8) tidak boleh kosong")
    return inspect_hls_manifest(url=req.url.strip(), referer=req.referer, use_doh=req.use_doh)

@app.post("/api/hls/mux")
def run_hls_mux(req: HlsMuxRequest):
    if not req.url or not req.url.strip():
        raise HTTPException(status_code=400, detail="URL HLS (.m3u8) tidak boleh kosong")
    res = mux_hls_stream(
        url=req.url.strip(),
        output_format=req.output_format,
        video_mode=req.video_mode,
        output_name=req.output_name
    )
    if not res.get("success"):
        raise HTTPException(status_code=500, detail=res.get("error", "Gagal memproses muxing"))
    return res

# ----------------- Core Extraction & Download Endpoints -----------------
@app.post("/api/inspect", response_model=InspectResponse)
def inspect_single(req: InspectRequest):
    if not req.url or not req.url.strip():
        raise HTTPException(status_code=400, detail="URL cannot be empty")
    return extract_media(req.url, use_doh=req.use_doh, include_images=req.include_images)

@app.post("/api/batch-inspect")
def inspect_batch(req: BatchInspectRequest):
    results = []
    for u in req.urls:
        u_clean = u.strip()
        if not u_clean:
            continue
        try:
            res = extract_media(u_clean, use_doh=req.use_doh, include_images=req.include_images)
            results.append(res)
        except Exception as e:
            results.append(InspectResponse(
                success=False,
                url=u_clean,
                platform="Error",
                items=[],
                error=str(e)
            ))
    return results

@app.get("/api/download")
def download_stream(
    url: str = Query(..., description="Direct media URL"),
    filename: str = Query("media.mp4", description="Filename for client save"),
    referer: str = Query(None, description="Optional Referer header for CDN"),
    doh: bool = Query(True, description="Enable DoH")
):
    safe_filename = sanitize_filename(filename)
    encoded_filename = urllib.parse.quote(safe_filename)
    
    # Probe content type and length
    size_bytes, content_type = probe_media_headers(url, referer=referer, use_doh=doh)
    headers = {
        "Content-Disposition": f'attachment; filename="{safe_filename}"; filename*=UTF-8\'\'{encoded_filename}',
        "Accept-Ranges": "bytes"
    }
    if content_type:
        headers["Content-Type"] = content_type
    else:
        headers["Content-Type"] = "application/octet-stream"
    if size_bytes:
        headers["Content-Length"] = str(size_bytes)
        
    return StreamingResponse(
        stream_via_curl(url, referer=referer, use_doh=doh),
        headers=headers,
        media_type=headers["Content-Type"]
    )

@app.get("/api/proxy-thumbnail")
def proxy_thumbnail(url: str = Query(..., description="Direct thumbnail URL")):
    """Proxies remote thumbnails using DoH curl to bypass ISP blocks & anti-hotlinking."""
    if not url:
        raise HTTPException(status_code=400, detail="URL required")
    headers = {
        "Cache-Control": "public, max-age=86400",
        "Content-Type": "image/jpeg"
    }
    return StreamingResponse(
        stream_via_curl(url, referer=None, use_doh=True),
        headers=headers,
        media_type="image/jpeg"
    )

@app.get("/api/preview")
def preview_stream(
    url: str = Query(..., description="Direct media URL"),
    referer: str = Query(None, description="Optional Referer header for CDN"),
    doh: bool = Query(True, description="Enable DoH")
):
    size_bytes, content_type = probe_media_headers(url, referer=referer, use_doh=doh)
    headers = {
        "Accept-Ranges": "bytes"
    }
    if content_type:
        headers["Content-Type"] = content_type
    else:
        headers["Content-Type"] = "video/mp4"
    if size_bytes:
        headers["Content-Length"] = str(size_bytes)
        
    return StreamingResponse(
        stream_via_curl(url, referer=referer, use_doh=doh),
        headers=headers,
        media_type=headers["Content-Type"]
    )

@app.post("/api/save-local", response_model=SaveLocalResponse)
def save_local(req: SaveLocalRequest):
    if not req.media_url:
        raise HTTPException(status_code=400, detail="media_url required")
        
    success, final_path_or_err, size_mb = save_media_to_local_disk(
        url=req.media_url,
        title=req.title,
        referer=req.referer,
        destination_folder=req.destination_folder,
        use_doh=True
    )
    
    if success:
        return SaveLocalResponse(
            success=True,
            message="Media berhasil diunduh dan disimpan ke folder komputer!",
            filename=os.path.basename(final_path_or_err),
            saved_path=final_path_or_err,
            size_mb=round(size_mb, 2)
        )
    else:
        return SaveLocalResponse(
            success=False,
            message=f"Gagal mengunduh media: {final_path_or_err}",
            error=final_path_or_err
        )

@app.post("/api/cache/purge")
def purge_cache():
    cache_dir = os.path.join(BASE_DIR, "cache")
    purged_bytes = 0
    if os.path.exists(cache_dir):
        for root, dirs, files in os.walk(cache_dir):
            for f in files:
                fp = os.path.join(root, f)
                try:
                    purged_bytes += os.path.getsize(fp)
                    os.remove(fp)
                except Exception:
                    pass
    return {
        "success": True,
        "message": f"Cache purged ({round(purged_bytes / (1024*1024), 2)} MB freed)",
        "bytes_freed": purged_bytes
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="127.0.0.1", port=8000, reload=True)

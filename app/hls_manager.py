import os
import re
import time
import subprocess
from typing import Dict, Any, List, Optional
from app.utils import fetch_content_curl, get_default_downloads_dir, get_unique_filepath, sanitize_filename

def test_doh_latency(provider: str = "google", domain: str = "instagram.com") -> Dict[str, Any]:
    """Tests DNS-over-HTTPS latency and resolution for a given provider."""
    provider_endpoints = {
        "google": "https://dns.google/dns-query",
        "cloudflare": "https://cloudflare-dns.com/dns-query",
        "quad9": "https://dns.quad9.net/dns-query"
    }
    doh_url = provider_endpoints.get(provider.lower(), provider)
    
    # Run curl to test resolving domain through DoH
    start = time.perf_counter()
    cmd = [
        'curl.exe', '-s',
        '-o', 'NUL',
        '-w', '%{time_namelookup},%{time_connect},%{time_appconnect},%{time_total}',
        '--doh-url', doh_url,
        f'https://{domain}'
    ]
    try:
        res = subprocess.run(cmd, capture_output=True, text=True, timeout=8)
        elapsed_ms = round((time.perf_counter() - start) * 1000, 1)
        timing_str = res.stdout.strip()
        parts = timing_str.split(',')
        namelookup_ms = round(float(parts[0]) * 1000, 1) if len(parts) > 0 and parts[0] else elapsed_ms
        return {
            "success": True,
            "provider": provider,
            "doh_url": doh_url,
            "domain": domain,
            "latency_ms": namelookup_ms if namelookup_ms > 0 else elapsed_ms,
            "total_ms": elapsed_ms,
            "status": "Operational (Bypass Active)"
        }
    except Exception as e:
        return {
            "success": False,
            "provider": provider,
            "doh_url": doh_url,
            "domain": domain,
            "error": str(e),
            "latency_ms": 999
        }

def inspect_hls_manifest(url: str, referer: Optional[str] = None, use_doh: bool = True) -> Dict[str, Any]:
    """Fetches and parses an HLS .m3u8 manifest into stream tracks and metadata."""
    manifest_text = fetch_content_curl(url, referer=referer, use_doh=use_doh, timeout=15)
    if not manifest_text or '#EXTM3U' not in manifest_text:
        return {
            "success": False,
            "url": url,
            "error": "Tautan bukan master playlist HLS yang valid (.m3u8) atau tidak dapat diakses."
        }

    streams: List[Dict[str, Any]] = []
    lines = manifest_text.splitlines()
    stream_idx = 0

    for i, line in enumerate(lines):
        line = line.strip()
        if line.startswith('#EXT-X-STREAM-INF:'):
            # Parse attributes
            attrs_str = line.replace('#EXT-X-STREAM-INF:', '')
            # Extract resolution
            res_match = re.search(r'RESOLUTION=(\d+x\d+)', attrs_str, re.I)
            resolution = res_match.group(1) if res_match else "Unknown"
            
            # Extract bandwidth
            bw_match = re.search(r'BANDWIDTH=(\d+)', attrs_str, re.I)
            bandwidth_bps = int(bw_match.group(1)) if bw_match else 0
            bandwidth_kbps = bandwidth_bps // 1000

            # Extract codecs
            codecs_match = re.search(r'CODECS="([^"]+)"', attrs_str, re.I)
            codecs = codecs_match.group(1) if codecs_match else "avc1"

            # Frame rate
            fps_match = re.search(r'FRAME-RATE=([\d.]+)', attrs_str, re.I)
            fps = float(fps_match.group(1)) if fps_match else 30.0

            # Target URL is typically next line
            stream_url = ""
            if i + 1 < len(lines):
                next_line = lines[i + 1].strip()
                if not next_line.startswith('#'):
                    stream_url = next_line

            # Resolution label
            res_label = "1080p FHD" if "1080" in resolution else "720p HD" if "720" in resolution else "480p" if "480" in resolution else resolution

            streams.append({
                "id": stream_idx,
                "label": f"Stream #{stream_idx} · Video {res_label} @ {int(fps)}fps",
                "resolution": resolution,
                "bandwidth_kbps": bandwidth_kbps,
                "codecs": codecs,
                "fps": fps,
                "url": stream_url
            })
            stream_idx += 1

    # Segment chunk estimation
    target_dur_match = re.search(r'#EXT-X-TARGETDURATION:(\d+)', manifest_text)
    target_duration = int(target_dur_match.group(1)) if target_dur_match else 2

    # Media audio tracks
    audio_tracks = []
    audio_matches = re.finditer(r'#EXT-X-MEDIA:TYPE=AUDIO.*?NAME="([^"]+)".*?GROUP-ID="([^"]+)"', manifest_text)
    for m in audio_matches:
        audio_tracks.append({
            "name": m.group(1),
            "group": m.group(2)
        })

    if not audio_tracks:
        audio_tracks.append({"name": "Audio Track (Primary Master)", "group": "audio-main"})

    return {
        "success": True,
        "url": url,
        "total_streams": len(streams),
        "streams": streams,
        "audio_tracks": audio_tracks,
        "target_duration_sec": target_duration,
        "is_master_playlist": len(streams) > 0,
        "raw_preview": manifest_text[:600]
    }

def mux_hls_stream(url: str, output_format: str = "mp4", video_mode: str = "copy", output_name: Optional[str] = None) -> Dict[str, Any]:
    """Muxes an HLS stream into MP4/MKV/TS using FFmpeg."""
    downloads_dir = get_default_downloads_dir()
    timestamp = time.strftime("%Y%m%d_%H%M%S")
    base_title = output_name or f"HLS_Mux_{timestamp}"
    filename = sanitize_filename(f"{base_title}.{output_format}", default_ext=output_format)
    final_path = get_unique_filepath(downloads_dir, filename)

    cmd = [
        'ffmpeg', '-y',
        '-headers', 'User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36\r\n',
        '-i', url
    ]

    if video_mode == "copy":
        cmd.extend(['-c', 'copy'])
    elif video_mode == "hevc_nvenc":
        cmd.extend(['-c:v', 'hevc_nvenc', '-preset', 'p4', '-c:a', 'copy'])
    else:
        cmd.extend(['-c:v', 'libx264', '-preset', 'fast', '-c:a', 'copy'])

    if output_format == "mp4":
        cmd.extend(['-movflags', '+faststart'])

    cmd.append(final_path)

    try:
        proc = subprocess.run(cmd, capture_output=True, text=True, timeout=600)
        if os.path.exists(final_path) and os.path.getsize(final_path) > 1024 * 10:
            size_mb = os.path.getsize(final_path) / (1024 * 1024)
            return {
                "success": True,
                "filename": filename,
                "saved_path": final_path,
                "size_mb": round(size_mb, 2),
                "message": f"HLS Muxing berhasil! Disimpan di {final_path}"
            }
        else:
            return {
                "success": False,
                "error": f"FFmpeg error: {proc.stderr[-300:] if proc.stderr else 'File output kosong'}"
            }
    except Exception as e:
        return {
            "success": False,
            "error": str(e)
        }

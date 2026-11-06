import os
import json
import subprocess
import shutil
from typing import Optional, List
from app.models import MediaItem, InspectResponse
from app.utils import sanitize_filename, format_size
from app.cookie_manager import get_cookies_path, has_active_cookies

def is_ytdlp_available() -> bool:
    return shutil.which("yt-dlp") is not None

def extract_ytdlp(url: str) -> Optional[InspectResponse]:
    """Uses yt-dlp to extract media metadata and formats, with automatic cookie injection."""
    if not is_ytdlp_available():
        return None
        
    cmd = [
        'yt-dlp',
        '--dump-single-json',
        '--no-playlist',
        '--no-warnings',
        '--skip-download',
    ]

    # Inject cookies if available (Crucial for Instagram, Facebook, YouTube login-wall)
    if has_active_cookies():
        cmd.extend(['--cookies', get_cookies_path()])

    cmd.append(url)
    
    try:
        proc = subprocess.run(cmd, capture_output=True, text=True, errors='replace', timeout=35)
        if proc.returncode != 0 or not proc.stdout.strip():
            if proc.stderr:
                print(f"[yt-dlp stderr] {proc.stderr[:300]}")
            return None
            
        data = json.loads(proc.stdout)
        platform_key = data.get('extractor_key', 'yt-dlp')

        # Friendly platform naming
        clean_platform = platform_key
        lower_key = platform_key.lower()
        if "tiktok" in lower_key:
            clean_platform = "TikTok (Watermark Stripped)"
        elif "instagram" in lower_key:
            clean_platform = "Instagram"
        elif "facebook" in lower_key:
            clean_platform = "Facebook"
        elif "youtube" in lower_key:
            clean_platform = "YouTube"
        elif "twitter" in lower_key or "x" == lower_key:
            clean_platform = "X (Twitter)"
        
        # Check if single or entries
        entries = data.get('entries')
        if entries and isinstance(entries, list):
            items = []
            for entry in entries:
                if not entry:
                    continue
                item = _parse_entry(entry, url, clean_platform)
                if item:
                    items.append(item)
            return InspectResponse(
                success=True,
                url=url,
                platform=clean_platform,
                is_collection=True,
                total_items=len(items),
                items=items
            )
        else:
            item = _parse_entry(data, url, clean_platform)
            if item:
                return InspectResponse(
                    success=True,
                    url=url,
                    platform=clean_platform,
                    is_collection=False,
                    total_items=1,
                    items=[item]
                )
    except Exception as e:
        print(f"[yt-dlp extractor error] {e}")
        return None
    return None

def _parse_entry(entry: dict, source_url: str, platform_name: str = "yt-dlp") -> Optional[MediaItem]:
    title = entry.get('title', 'video')
    ext = entry.get('ext', 'mp4')
    filename = sanitize_filename(f"{title}.{ext}", default_ext=ext)
    
    # Best direct URL or fallback to formats
    video_url = entry.get('url')
    filesize = entry.get('filesize') or entry.get('filesize_approx')
    
    if not video_url and entry.get('formats'):
        # Pick best format that has both video and audio or highest resolution
        formats = [f for f in entry['formats'] if f.get('url')]
        if formats:
            # Prefer mp4 with vcodec and acodec
            valid = [f for f in formats if f.get('vcodec') != 'none' and f.get('acodec') != 'none']
            if valid:
                best = valid[-1]
            else:
                best = formats[-1]
            video_url = best.get('url')
            if not filesize:
                filesize = best.get('filesize') or best.get('filesize_approx')
                
    if not video_url:
        return None
        
    duration_sec = entry.get('duration')
    duration_str = None
    if duration_sec:
        mins, secs = divmod(int(duration_sec), 60)
        hours, mins = divmod(mins, 60)
        duration_str = f"{hours:02d}:{mins:02d}:{secs:02d}" if hours else f"{mins:02d}:{secs:02d}"
        
    return MediaItem(
        id=f"ytdlp_{entry.get('id', 'item')}",
        title=filename,
        url=video_url,
        source_page=source_url,
        media_type="video",
        format=ext,
        size_bytes=filesize,
        size_human=format_size(filesize),
        thumbnail=entry.get('thumbnail'),
        duration=duration_str,
        quality=entry.get('resolution') or f"{entry.get('width', '')}x{entry.get('height', '')}".strip('x') or "1080p",
        extractor=platform_name
    )

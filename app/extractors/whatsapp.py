import os
import re
import time
import urllib.parse
from typing import Optional
from app.models import MediaItem, InspectResponse
from app.utils import probe_media_headers, sanitize_filename, format_size

WHATSAPP_DOMAINS = [
    "whatsapp.net",
    "whatsapp.com",
    "wa.me",
    "pps.whatsapp.net",
    "mmg.whatsapp.net"
]

def is_whatsapp_url(url: str) -> bool:
    lower = url.lower()
    return any(domain in lower for domain in WHATSAPP_DOMAINS) or "whatsapp" in lower

def extract_whatsapp_media(url: str, use_doh: bool = True) -> Optional[InspectResponse]:
    """Extracts WhatsApp Web media (status videos, photos, voice notes) with buffer streaming capability."""
    parsed = urllib.parse.urlparse(url)
    clean_url = url.strip()
    
    # Probe media headers
    size_bytes, content_type = probe_media_headers(clean_url, use_doh=use_doh)
    media_type = "video"
    ext = "mp4"

    if content_type:
        ct = content_type.lower()
        if "image" in ct:
            media_type = "image"
            ext = "jpg" if "jpeg" in ct or "jpg" in ct else "webp" if "webp" in ct else "png"
        elif "audio" in ct or "ogg" in ct or "opus" in ct:
            media_type = "audio"
            ext = "opus" if "opus" in ct else "ogg" if "ogg" in ct else "mp3"
        elif "video" in ct:
            media_type = "video"
            ext = "mp4"

    timestamp_str = time.strftime("%Y%m%d_%H%M%S")
    title = f"WhatsApp_Status_{timestamp_str}.{ext}"
    title = sanitize_filename(title, default_ext=ext)

    item = MediaItem(
        id=f"wa_{int(time.time()*1000)}",
        title=title,
        url=clean_url,
        source_page=clean_url,
        media_type=media_type,
        format=ext,
        size_bytes=size_bytes,
        size_human=format_size(size_bytes) if size_bytes else "Buffer Stream",
        thumbnail=clean_url if media_type == "image" else None,
        duration="00:30" if media_type == "video" else None,
        quality="HD Source",
        extractor="whatsapp_sniffer"
    )

    return InspectResponse(
        success=True,
        url=clean_url,
        platform="WhatsApp",
        is_collection=False,
        total_items=1,
        items=[item]
    )

import os
import urllib.parse
from typing import Optional
from app.models import MediaItem, InspectResponse
from app.utils import probe_media_headers, sanitize_filename, format_size

VIDEO_EXTS = {'.mp4', '.webm', '.mkv', '.mov', '.flv', '.avi', '.ts', '.m4v'}
IMAGE_EXTS = {'.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg', '.bmp', '.ico', '.tiff'}
AUDIO_EXTS = {'.mp3', '.wav', '.aac', '.ogg', '.m4a', '.flac'}

def extract_direct_media(url: str, use_doh: bool = True) -> Optional[InspectResponse]:
    """Checks if the URL is a direct media file (video, image, audio)."""
    parsed = urllib.parse.urlparse(url)
    path = parsed.path.lower()
    base_name = os.path.basename(parsed.path)
    _, ext = os.path.splitext(path)
    
    media_type = None
    if ext in VIDEO_EXTS or '.m3u8' in path:
        media_type = "video"
    elif ext in IMAGE_EXTS:
        media_type = "image"
    elif ext in AUDIO_EXTS:
        media_type = "audio"
        
    # If extension doesn't tell, check headers
    size_bytes, content_type = probe_media_headers(url, use_doh=use_doh)
    if content_type:
        ct = content_type.lower()
        if 'text/html' in ct:
            # Not a direct media file, it is a webpage
            return None
        if 'video/' in ct or 'application/x-mpegurl' in ct or 'application/vnd.apple.mpegurl' in ct:
            media_type = "video"
            if not ext:
                ext = ".mp4"
        elif 'image/' in ct:
            media_type = "image"
            if not ext:
                ext = ".jpg"
        elif 'audio/' in ct:
            media_type = "audio"
            if not ext:
                ext = ".mp3"
                
    if not media_type:
        return None
        
    title = base_name if base_name else f"media_{os.urandom(3).hex()}{ext}"
    title = sanitize_filename(title, default_ext=ext.strip('.'))
    
    item = MediaItem(
        id=f"direct_{os.urandom(4).hex()}",
        title=title,
        url=url,
        source_page=url,
        media_type=media_type,
        format=ext.strip('.') if ext else media_type,
        size_bytes=size_bytes,
        size_human=format_size(size_bytes),
        thumbnail=url if media_type == "image" else None,
        extractor="direct_media"
    )
    
    return InspectResponse(
        success=True,
        url=url,
        platform="Direct Media",
        is_collection=False,
        total_items=1,
        items=[item]
    )

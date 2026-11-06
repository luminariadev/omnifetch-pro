import re
import os
import urllib.parse
from bs4 import BeautifulSoup
from typing import Optional, List, Set
from app.models import MediaItem, InspectResponse
from app.utils import fetch_content_curl, probe_media_headers, sanitize_filename, format_size

def extract_generic_web(url: str, use_doh: bool = True, include_images: bool = False) -> Optional[InspectResponse]:
    """Scrapes arbitrary web pages for embedded videos, audio, and media."""
    parsed = urllib.parse.urlparse(url)
    base_origin = f"{parsed.scheme}://{parsed.netloc}"
    
    html = fetch_content_curl(url, use_doh=use_doh)
    if not html:
        return None
        
    soup = BeautifulSoup(html, 'html.parser')
    page_title = soup.title.string.strip() if soup.title and soup.title.string else parsed.netloc
    
    found_items: List[MediaItem] = []
    seen_urls: Set[str] = set()
    
    def add_item(media_url: str, media_type: str, item_title: Optional[str] = None, thumb: Optional[str] = None):
        # Resolve relative URLs
        full_url = urllib.parse.urljoin(url, media_url.strip())
        if not full_url.startswith(('http://', 'https://')):
            return
        if full_url in seen_urls:
            return
        seen_urls.add(full_url)
        
        # Determine format/ext
        path = urllib.parse.urlparse(full_url).path
        _, ext = os.path.splitext(path)
        ext_clean = ext.strip('.').lower()
        if not ext_clean:
            ext_clean = "mp4" if media_type == "video" else ("jpg" if media_type == "image" else "mp3")
            
        t = item_title or f"{page_title}_{len(found_items)+1}.{ext_clean}"
        t = sanitize_filename(t, default_ext=ext_clean)
        
        # Probe size
        size_bytes, _ = probe_media_headers(full_url, referer=base_origin, use_doh=use_doh)
        
        found_items.append(MediaItem(
            id=f"gen_{os.urandom(4).hex()}",
            title=t,
            url=full_url,
            source_page=url,
            media_type=media_type,
            format=ext_clean,
            size_bytes=size_bytes,
            size_human=format_size(size_bytes),
            thumbnail=thumb or (full_url if media_type == "image" else None),
            referer=base_origin,
            extractor="generic_scraper"
        ))

    # 1. Look for <video> tags
    for vid in soup.find_all('video'):
        poster = vid.get('poster')
        if poster:
            poster = urllib.parse.urljoin(url, poster)
        if vid.get('src'):
            add_item(vid['src'], "video", thumb=poster)
        for src in vid.find_all('source'):
            if src.get('src'):
                add_item(src['src'], "video", thumb=poster)

    # 2. Look for <audio> tags
    for aud in soup.find_all('audio'):
        if aud.get('src'):
            add_item(aud['src'], "audio")
        for src in aud.find_all('source'):
            if src.get('src'):
                add_item(src['src'], "audio")

    # 3. OpenGraph and Twitter tags
    og_video = soup.find('meta', property=re.compile(r'og:video(?::url|:secure_url)?', re.I))
    if og_video and og_video.get('content'):
        og_img = soup.find('meta', property='og:image')
        thumb = og_img.get('content') if og_img else None
        add_item(og_video['content'], "video", thumb=thumb)

    tw_video = soup.find('meta', attrs={'name': 'twitter:player:stream'})
    if tw_video and tw_video.get('content'):
        add_item(tw_video['content'], "video")

    # 4. Search for direct video URLs in <script> tags
    script_video_matches = re.findall(
        r'[\'"](https?://[^\'"\s]+\.(?:mp4|webm|m3u8|mkv)[^\'"\s]*)[\'"]',
        html,
        re.I
    )
    for m in script_video_matches:
        add_item(m, "video")

    # 5. Extract images if requested
    if include_images:
        # OG Image
        for og_i in soup.find_all('meta', property=re.compile(r'og:image(?::url)?', re.I)):
            if og_i.get('content'):
                add_item(og_i['content'], "image")
                
        # <img> tags
        for img in soup.find_all('img'):
            src = img.get('src') or img.get('data-src') or img.get('data-original')
            if src and not src.startswith('data:'):
                # Filter out tiny badges / icons by name heuristics
                if not any(skip in src.lower() for skip in ['avatar', 'icon', 'logo', 'badge', 'pixel', 'analytics', '1x1']):
                    alt = img.get('alt')
                    img_title = f"{alt}.jpg" if alt and len(alt) > 3 else None
                    add_item(src, "image", item_title=img_title)

    if not found_items:
        return None

    return InspectResponse(
        success=True,
        url=url,
        platform=parsed.netloc,
        is_collection=len(found_items) > 1,
        total_items=len(found_items),
        items=found_items
    )

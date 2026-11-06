import re
import os
import html
import urllib.parse
from typing import List, Optional, Tuple
from app.models import MediaItem, InspectResponse
from app.utils import fetch_content_curl, probe_media_headers, sanitize_filename, format_size, post_json_curl

NICHE_DOMAINS = [
    'jwplyr.com', 'vidmonstr.com', 'vidovr.com', 'vidoy.com', 'vidoy.asia',
    'vidoycdn', 'overfetch.video', 'vqkd.de'
]

VIDARA_DOMAINS = [
    'vidara.to', 'vidara.so', 'gasobni.com', 'gaqghe.com', 'fuisaa.com', 'gobsao8u.com'
]

ACEIMG_DOMAINS = [
    'slicedrives.blog', 'aceimg.com'
]

def is_niche_stream(url: str) -> bool:
    """Checks if the URL matches niche streaming hosts."""
    parsed = urllib.parse.urlparse(url)
    domain = parsed.netloc.lower()
    return any(nd in domain for nd in NICHE_DOMAINS) or any(vd in domain for vd in VIDARA_DOMAINS) or any(ad in domain for ad in ACEIMG_DOMAINS)

def is_aceimg_stream(url: str) -> bool:
    parsed = urllib.parse.urlparse(url)
    domain = parsed.netloc.lower()
    return any(ad in domain for ad in ACEIMG_DOMAINS)

def resolve_aceimg_stream(page_url: str, use_doh: bool = True) -> Optional[MediaItem]:
    """Resolves aceimg or slicedrives blog iframe player."""
    html = fetch_content_curl(page_url, use_doh=use_doh)
    if not html:
        return None
        
    iframe_match = re.search(r'<iframe[^>]+src=["\']([^"\']+)["\']', html)
    target_url = page_url
    if iframe_match:
        target_url = iframe_match.group(1)
        
    f_match = re.search(r'[?&]f=([a-zA-Z0-9_\-\.]+)', target_url)
    if not f_match:
        f_match = re.search(r'[?&]f=([a-zA-Z0-9_\-\.]+)', html)
        
    if not f_match:
        return None
        
    file_id = f_match.group(1)
    video_url = f"https://cdn.aceimg.com/{file_id}"
    
    size_bytes, content_type = probe_media_headers(video_url, referer="https://aceimg.com/", use_doh=use_doh)
    clean_title = sanitize_filename(f"video_{file_id}", default_ext="mp4")
    
    return MediaItem(
        id=f"aceimg_{file_id}",
        title=clean_title,
        url=video_url,
        source_page=page_url,
        media_type="video",
        format="mp4",
        size_bytes=size_bytes,
        size_human=format_size(size_bytes),
        thumbnail=None,
        referer="https://aceimg.com/",
        extractor="aceimg_cdn"
    )

def is_vidara_stream(url: str) -> bool:
    """Checks if the URL matches Vidara network streaming hosts."""
    parsed = urllib.parse.urlparse(url)
    domain = parsed.netloc.lower()
    return any(vd in domain for vd in VIDARA_DOMAINS)

def resolve_vidara_stream(page_url: str, use_doh: bool = True) -> Optional[MediaItem]:
    """Resolves video stream from Vidara network (gasobni, vidara.to, gobsao8u, gaqghe, fuisaa)."""
    parsed = urllib.parse.urlparse(page_url)
    
    # 1. Fetch main page HTML
    page_html = fetch_content_curl(page_url, use_doh=use_doh)
    if not page_html:
        page_html = fetch_content_curl(page_url, use_doh=use_doh) # Retry once
    if not page_html:
        return None
        
    target_url = page_url
    target_origin = f"{parsed.scheme}://{parsed.netloc}"
    
    # Check if page embeds an iframe from gobsao8u or another vidara domain
    iframe_match = re.search(r'<iframe[^>]+src=["\']([^"\']+)["\']', page_html)
    if iframe_match:
        iframe_src = iframe_match.group(1)
        if iframe_src.startswith('/'):
            iframe_src = target_origin + iframe_src
        if any(vd in iframe_src for vd in VIDARA_DOMAINS):
            target_url = iframe_src
            p = urllib.parse.urlparse(target_url)
            target_origin = f"{p.scheme}://{p.netloc}"
            
    # Extract filecode from target_url: e.g. /e/<code> or /v/<code> or /d/<code>
    filecode_match = re.search(r'/(?:e|v|d)/([a-zA-Z0-9_\-]+)', target_url)
    if not filecode_match:
        return None
    filecode = filecode_match.group(1)
    
    # Extract clean title from page_html
    title_match = re.search(r'<title>(.*?)</title>', page_html, re.IGNORECASE)
    raw_title = title_match.group(1).strip() if title_match else ""
    if raw_title.startswith("Watch "):
        raw_title = raw_title[6:].strip()
    if not raw_title or raw_title.lower() in ['vidara', 'video', 'watch', 'unknown']:
        raw_title = f"video_{filecode}.mp4"
    clean_title = sanitize_filename(raw_title, default_ext="mp4")
    
    # 2. Call /api/stream endpoint
    api_url = f"{target_origin}/api/stream"
    body = {
        "filecode": filecode,
        "device": "web",
        "codecs": ["h265", "av1"]
    }
    
    data = post_json_curl(api_url, body, referer=target_url, use_doh=use_doh)
    if not data or not data.get('streaming_url'):
        data = post_json_curl(api_url, body, referer=None, use_doh=use_doh)
        
    if not data or not data.get('streaming_url'):
        return None
        
    stream_url = data['streaming_url']
    thumbnail_url = data.get('thumbnail')
    if data.get('title') and data['title'] != filecode:
        clean_title = sanitize_filename(data['title'], default_ext="mp4")
        
    size_bytes, content_type = probe_media_headers(stream_url, referer=target_origin, use_doh=use_doh)
    
    return MediaItem(
        id=f"vidara_{filecode}",
        title=clean_title,
        url=stream_url,
        source_page=page_url,
        media_type="video",
        format="m3u8" if "m3u8" in stream_url else "mp4",
        size_bytes=size_bytes,
        size_human=format_size(size_bytes),
        thumbnail=thumbnail_url,
        referer=target_origin,
        extractor="vidara_network"
    )


def extract_iframe_src(page_html: str) -> Optional[str]:
    """Extracts iframe src or endpoint from page HTML."""
    m = re.search(r'[\'"](/ip129jk\?id=[^\'"]+)[\'"]', page_html)
    if m:
        return m.group(1)
    m_id = re.search(r'var\s+iframeId\s*=\s*[\'"]([^\'"]+)[\'"]', page_html)
    m_tok = re.search(r'var\s+embedToken\s*=\s*[\'"]([^\'"]+)[\'"]', page_html)
    if m_id and m_tok:
        return f"/ip129jk?id={m_id.group(1)}&t={m_tok.group(1)}"
    m_src = re.search(r'var\s+SRC\s*=\s*[\'"]([^\'"]+)[\'"]', page_html)
    if m_src:
        return m_src.group(1)
    m_iframe = re.search(r'<iframe[^>]+src=[\'"]([^\'"]+)[\'"]', page_html)
    if m_iframe:
        return m_iframe.group(1)
    return None

def resolve_single_niche_video(page_url: str, use_doh: bool = True) -> Optional[MediaItem]:
    """Resolves a single video page from jwplyr, vidmonstr, vidovr, etc."""
    parsed = urllib.parse.urlparse(page_url)
    origin = f"{parsed.scheme}://{parsed.netloc}"
    
    # 1. Fetch main page
    page_html = fetch_content_curl(page_url, use_doh=use_doh)
    if not page_html:
        page_html = fetch_content_curl(page_url, use_doh=use_doh) # Retry once on cold start
    if not page_html:
        return None
        
    # Get Title
    title_match = re.search(r'<title>(.*?)</title>', page_html, re.IGNORECASE)
    raw_title = title_match.group(1).strip() if title_match else ""
    if not raw_title or raw_title.lower() in ['vidoy', 'vidmonstr', 'vidovr', 'jwplyr', 'unknown']:
        slug = os.path.basename(page_url.rstrip('/'))
        raw_title = f"video_{slug}.mp4"
    clean_title = sanitize_filename(raw_title, default_ext="mp4")
    
    # Get Thumbnail if present
    thumb_match = re.search(r'<img[^>]+class=[\'"]thumbnail[\'"][^>]+src=[\'"]([^\'"]+)[\'"]', page_html)
    if not thumb_match:
        thumb_match = re.search(r'poster=[\'"]([^\'"]+)[\'"]', page_html)
    thumbnail_url = thumb_match.group(1) if thumb_match else None
    
    # 2. Extract iframe source
    src = extract_iframe_src(page_html)
    if not src:
        return None
    if src.startswith('/'):
        src = origin + src
        
    # 3. Fetch iframe
    iframe_html = fetch_content_curl(src, referer=page_url, use_doh=use_doh)
    if not iframe_html:
        return None
        
    player_match = re.search(r'const\s+playerPath\s*=\s*["\']([^"\']+)["\']', iframe_html)
    if not player_match:
        player_match = re.search(r'<link\s+rel=["\']prefetch["\']\s+href=["\']([^"\']+)["\']', iframe_html)
    if not player_match:
        player_match = re.search(r'<iframe[^>]+src=["\']([^"\']+)["\']', iframe_html)
        
    if not player_match:
        return None
        
    player_url = player_match.group(1)
    player_url = html.unescape(player_url).replace(r'\u0026', '&')
    if player_url.startswith('/'):
        player_url = origin + player_url
        
    # 4. Fetch player stream page
    stream_html = fetch_content_curl(player_url, referer=src, use_doh=use_doh)
    if not stream_html:
        return None
        
    # Extract direct video link
    source_match = re.search(r'<source\s+[^>]*src=["\']([^"\']+)["\']', stream_html)
    if not source_match:
        source_match = re.search(r'[\'"](https?://[^"\']+\.(?:mp4|m3u8)[^"\']*)[\'"]', stream_html)
        
    if not source_match:
        return None
        
    video_url = source_match.group(1)
    
    # Probe size with origin referer
    size_bytes, content_type = probe_media_headers(video_url, referer=origin, use_doh=use_doh)
    
    # Fallback poster from stream_html if not yet found
    if not thumbnail_url:
        poster_match = re.search(r'poster=[\'"]([^\'"]+)[\'"]', stream_html)
        if poster_match:
            thumbnail_url = poster_match.group(1)
            
    video_id = os.path.basename(page_url.rstrip('/'))
    
    return MediaItem(
        id=f"niche_{video_id}",
        title=clean_title,
        url=video_url,
        source_page=page_url,
        media_type="video",
        format="mp4" if "mp4" in video_url else "m3u8",
        size_bytes=size_bytes,
        size_human=format_size(size_bytes),
        thumbnail=thumbnail_url,
        referer=origin,
        extractor="niche_stream"
    )

def extract_niche(url: str, use_doh: bool = True) -> InspectResponse:
    """Master extractor for niche stream hosts (supports folder /f/ and single /d/, /e/, /v/)."""
    parsed = urllib.parse.urlparse(url)
    origin = f"{parsed.scheme}://{parsed.netloc}"
    
    # 1. Vidara network check
    if is_vidara_stream(url):
        item = resolve_vidara_stream(url, use_doh=use_doh)
        if item:
            return InspectResponse(
                success=True,
                url=url,
                platform=parsed.netloc,
                is_collection=False,
                total_items=1,
                items=[item]
            )

    # 1b. Aceimg / Slicedrives check
    if is_aceimg_stream(url):
        item = resolve_aceimg_stream(url, use_doh=use_doh)
        if item:
            return InspectResponse(
                success=True,
                url=url,
                platform=parsed.netloc,
                is_collection=False,
                total_items=1,
                items=[item]
            )
            
    # 2. Check if this is a folder/collection link
    if '/f/' in url:
        folder_html = fetch_content_curl(url, use_doh=use_doh)
        links = re.findall(r'href=["\'](/d/[^"\']+)["\']', folder_html)
        
        seen = set()
        sub_urls = []
        for l in links:
            if l not in seen:
                seen.add(l)
                sub_urls.append(origin + l)
                
        items = []
        for sub_url in sub_urls:
            item = resolve_single_niche_video(sub_url, use_doh=use_doh)
            if item:
                items.append(item)
                
        return InspectResponse(
            success=True if items else False,
            url=url,
            platform=parsed.netloc,
            is_collection=True,
            total_items=len(items),
            items=items,
            error=None if items else "Gagal menemukan video di dalam folder."
        )
    else:
        if is_vidara_stream(url):
            item = resolve_vidara_stream(url, use_doh=use_doh)
        else:
            item = resolve_single_niche_video(url, use_doh=use_doh)
            if not item:
                time.sleep(0.6)
                item = resolve_single_niche_video(url, use_doh=use_doh)
            
        if item:
            return InspectResponse(
                success=True,
                url=url,
                platform=parsed.netloc,
                is_collection=False,
                total_items=1,
                items=[item]
            )
        else:
            return InspectResponse(
                success=False,
                url=url,
                platform=parsed.netloc,
                is_collection=False,
                total_items=0,
                items=[],
                error="Tidak dapat mengekstrak stream video dari halaman ini."
            )

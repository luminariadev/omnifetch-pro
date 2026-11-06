from typing import Optional
from app.models import InspectResponse
from app.extractors.whatsapp import is_whatsapp_url, extract_whatsapp_media
from app.extractors.niche_stream import is_niche_stream, extract_niche
from app.extractors.direct_media import extract_direct_media
from app.extractors.ytdlp_extractor import extract_ytdlp
from app.extractors.generic_scraper import extract_generic_web

def extract_media(url: str, use_doh: bool = True, include_images: bool = False) -> InspectResponse:
    """Master extractor pipeline coordinating all extraction strategies."""
    url = url.strip()
    if not url.startswith(('http://', 'https://')):
        url = 'https://' + url

    # 1. Check for WhatsApp status & web media
    if is_whatsapp_url(url):
        res = extract_whatsapp_media(url, use_doh=use_doh)
        if res and res.success and res.items:
            return res

    # 2. Check for niche streaming hosts (e.g. jwplyr, vidmonstr, vidovr, etc.)
    if is_niche_stream(url):
        res = extract_niche(url, use_doh=use_doh)
        if res.success and res.items:
            return res

    # 3. Check if URL is a direct media file
    res = extract_direct_media(url, use_doh=use_doh)
    if res and res.success and res.items:
        return res

    # 4. Try yt-dlp for known media platforms (TikTok, Instagram, Facebook, YouTube, X, etc.)
    ytdlp_res = extract_ytdlp(url)
    if ytdlp_res and ytdlp_res.success and ytdlp_res.items:
        return ytdlp_res

    # 5. Try generic HTML scraper / sniffer
    scraper_res = extract_generic_web(url, use_doh=use_doh, include_images=include_images)
    if scraper_res and scraper_res.success and scraper_res.items:
        return scraper_res

    return InspectResponse(
        success=False,
        url=url,
        platform="Unknown",
        is_collection=False,
        total_items=0,
        items=[],
        error="Tidak dapat mendeteksi video atau media pada tautan ini. Pastikan link dapat diakses atau periksa kembali format URL."
    )

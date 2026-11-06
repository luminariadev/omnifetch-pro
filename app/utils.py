import os
import re
import sys
import shutil
import subprocess
from typing import Optional, Dict, Tuple
from pathlib import Path

DEFAULT_USER_DOWNLOADS = str(Path.home() / "Downloads")

def get_default_downloads_dir() -> str:
    """Returns the user's default Downloads folder."""
    if os.path.exists(DEFAULT_USER_DOWNLOADS):
        return DEFAULT_USER_DOWNLOADS
    # Fallback to local 'downloads' inside project
    local_dl = os.path.join(os.path.dirname(os.path.dirname(__file__)), "downloads")
    os.makedirs(local_dl, exist_ok=True)
    return local_dl

def sanitize_filename(filename: str, default_ext: str = "mp4") -> str:
    """Sanitizes filename for Windows filesystem safety."""
    if not filename:
        filename = f"media_{os.urandom(4).hex()}"
        
    # Replace illegal characters
    cleaned = re.sub(r'[\\/*?:"<>|]', '_', filename)
    # Remove control characters and strip whitespace/dots
    cleaned = re.sub(r'[\x00-\x1f\x7f]', '', cleaned).strip(' .')
    
    # Trim excessive length
    if len(cleaned) > 200:
        base, ext = os.path.splitext(cleaned)
        cleaned = base[:190] + ext
        
    # Ensure extension
    if '.' not in cleaned:
        cleaned = f"{cleaned}.{default_ext}"
        
    return cleaned

def format_size(bytes_num: Optional[int]) -> str:
    """Converts bytes to human readable format (MB, GB, KB)."""
    if not bytes_num or bytes_num <= 0:
        return "Unknown size"
    for unit in ['B', 'KB', 'MB', 'GB', 'TB']:
        if bytes_num < 1024.0:
            return f"{bytes_num:.1f} {unit}"
        bytes_num /= 1024.0
    return f"{bytes_num:.1f} PB"

def get_unique_filepath(directory: str, filename: str) -> str:
    """Generates unique file path preventing accidental overwrite."""
    os.makedirs(directory, exist_ok=True)
    base, ext = os.path.splitext(filename)
    candidate = os.path.join(directory, filename)
    counter = 1
    while os.path.exists(candidate):
        candidate = os.path.join(directory, f"{base} ({counter}){ext}")
        counter += 1
    return candidate

def fetch_content_curl(url: str, referer: Optional[str] = None, use_doh: bool = True, timeout: int = 20) -> str:
    """Fetches text/html using curl.exe with DoH DNS resolution."""
    cmd = ['curl.exe', '-sL', '--max-time', str(timeout)]
    if use_doh:
        cmd.extend(['--doh-url', 'https://dns.google/dns-query'])
    if referer:
        cmd.extend(['-e', referer])
    cmd.extend([
        '-H', 'User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        '-H', 'Accept: text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        url
    ])
    try:
        res = subprocess.run(cmd, capture_output=True, text=True, errors='replace', timeout=timeout + 5)
        return res.stdout
    except Exception as e:
        print(f"[fetch_content_curl Error] {e} for {url}")
        return ""

def probe_media_headers(url: str, referer: Optional[str] = None, use_doh: bool = True) -> Tuple[Optional[int], Optional[str]]:
    """Probes media headers to get content length and content type rapidly."""
    if '.m3u8' in url.lower():
        return None, 'application/vnd.apple.mpegurl'

    # Use ranged GET (bytes 0-10) dumping headers via -D - so CDN streams won't hang on HEAD requests
    cmd = ['curl.exe', '-sL', '--max-time', '4', '-r', '0-10', '-D', '-', '-o', 'NUL']
    if use_doh:
        cmd.extend(['--doh-url', 'https://dns.google/dns-query'])
    if referer:
        cmd.extend(['-e', referer])
    cmd.extend([
        '-H', 'User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
        url
    ])
    try:
        res = subprocess.run(cmd, capture_output=True, text=True, errors='replace', timeout=6)
        content_length = None
        content_type = None
        for line in res.stdout.splitlines():
            line_clean = line.strip()
            if line_clean.lower().startswith('content-range:'):
                m = re.search(r'/(\d+)', line_clean)
                if m:
                    content_length = int(m.group(1))
            elif not content_length and line_clean.lower().startswith('content-length:'):
                try:
                    val = int(line_clean.split(':', 1)[1].strip())
                    if val > 100:  # Ignore 11-byte partial range length
                        content_length = val
                except ValueError:
                    pass
            elif line_clean.lower().startswith('content-type:'):
                content_type = line_clean.split(':', 1)[1].strip()
        return content_length, content_type
    except Exception:
        return None, None

def post_json_curl(url: str, data: dict, referer: Optional[str] = None, use_doh: bool = True, timeout: int = 15) -> Optional[dict]:
    """Sends JSON POST request using curl.exe with DoH DNS resolution."""
    import json
    cmd = ['curl.exe', '-sL', '--max-time', str(timeout)]
    if use_doh:
        cmd.extend(['--doh-url', 'https://dns.google/dns-query'])
    if referer:
        cmd.extend(['-e', referer])
    cmd.extend([
        '-X', 'POST',
        '-H', 'Content-Type: application/json',
        '-H', 'User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        '-d', json.dumps(data),
        url
    ])
    try:
        res = subprocess.run(cmd, capture_output=True, text=True, errors='replace', timeout=timeout + 5)
        if res.stdout:
            return json.loads(res.stdout)
    except Exception as e:
        print(f"[post_json_curl Error] {e} for {url}")
    return None


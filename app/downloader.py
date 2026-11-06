import os
import shutil
import subprocess
import time
from typing import Generator, Optional, Tuple
from fastapi.responses import StreamingResponse
from app.utils import sanitize_filename, get_unique_filepath, get_default_downloads_dir, probe_media_headers
from app.cookie_manager import get_cookies_path, has_active_cookies

def stream_via_curl(url: str, referer: Optional[str] = None, use_doh: bool = True) -> Generator[bytes, None, None]:
    """Streams data from remote URL using curl.exe or ffmpeg for HLS streams."""
    if '.m3u8' in url.lower():
        # Pipe HLS stream through ffmpeg as fragmented MP4
        headers_str = 'User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36\r\n'
        if referer:
            headers_str += f'Referer: {referer}\r\n'
        cmd = [
            'ffmpeg', '-y',
            '-headers', headers_str,
            '-i', url,
            '-c', 'copy',
            '-f', 'mp4',
            '-movflags', 'frag_keyframe+empty_moov',
            'pipe:1'
        ]
        proc = subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, bufsize=64 * 1024)
    else:
        cmd = ['curl.exe', '-sL']
        if use_doh:
            cmd.extend(['--doh-url', 'https://dns.google/dns-query'])
        if referer:
            cmd.extend(['-e', referer])
        if has_active_cookies():
            cmd.extend(['-b', get_cookies_path()])
        cmd.extend([
            '-H', 'User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
            url
        ])
        proc = subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, bufsize=64 * 1024)
        
    try:
        while True:
            chunk = proc.stdout.read(64 * 1024)
            if not chunk:
                break
            yield chunk
    finally:
        proc.stdout.close()
        proc.wait()

def save_media_to_local_disk(url: str, title: str, referer: Optional[str] = None, destination_folder: Optional[str] = None, use_doh: bool = True) -> Tuple[bool, str, float]:
    """Downloads media (both direct MP4 and HLS m3u8 streams) into the local PC directory."""
    target_dir = destination_folder or get_default_downloads_dir()
    os.makedirs(target_dir, exist_ok=True)
    
    clean_name = sanitize_filename(title)
    if not clean_name.lower().endswith(('.mp4', '.mkv', '.mp3', '.m4a', '.jpg', '.png', '.webp', '.ts')):
        clean_name += '.mp4'
        
    final_path = get_unique_filepath(target_dir, clean_name)
    
    # 1. If it's an HLS m3u8 stream, use ffmpeg with copy codec
    if '.m3u8' in url.lower():
        headers_str = 'User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36\r\n'
        if referer:
            headers_str += f'Referer: {referer}\r\n'
            
        cmd = [
            'ffmpeg', '-y',
            '-headers', headers_str,
            '-i', url,
            '-c', 'copy',
            '-bsf:a', 'aac_adtstoasc',
            final_path
        ]
        try:
            res = subprocess.run(cmd, capture_output=True, text=True, timeout=600)
            if os.path.exists(final_path) and os.path.getsize(final_path) > 1024 * 10:
                size_mb = os.path.getsize(final_path) / (1024 * 1024)
                return True, final_path, round(size_mb, 2)
        except Exception as e:
            print(f"[FFmpeg Error] {e}")
            
        # Fallback to yt-dlp if ffmpeg encountered an issue
        ytdlp_cmd = [
            'yt-dlp', '--no-check-certificates', '--no-warnings',
            '--user-agent', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            '-o', final_path
        ]
        if has_active_cookies():
            ytdlp_cmd.extend(['--cookies', get_cookies_path()])
        if referer:
            ytdlp_cmd.extend(['--referer', referer])
        ytdlp_cmd.append(url)
        try:
            subprocess.run(ytdlp_cmd, capture_output=True, text=True, timeout=600)
            if os.path.exists(final_path) and os.path.getsize(final_path) > 1024 * 10:
                size_mb = os.path.getsize(final_path) / (1024 * 1024)
                return True, final_path, round(size_mb, 2)
        except Exception as e:
            print(f"[yt-dlp Fallback Error] {e}")
            
        if os.path.exists(final_path):
            try:
                os.remove(final_path)
            except Exception:
                pass
        return False, "Gagal mengunduh stream HLS", 0.0

    # 2. Direct media file (e.g. MP4): use curl with DoH
    cmd = [
        'curl.exe',
        '-sL',
        '-f',
        '--max-time', '600',
        '-o', final_path
    ]
    if use_doh:
        cmd.extend(['--doh-url', 'https://dns.google/dns-query'])
    if referer:
        cmd.extend(['-e', referer])
    if has_active_cookies():
        cmd.extend(['-b', get_cookies_path()])
    cmd.extend([
        '-H', 'User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        url
    ])
    
    try:
        res = subprocess.run(cmd, timeout=620)
        if res.returncode == 0 and os.path.exists(final_path) and os.path.getsize(final_path) > 1024 * 10:
            size_mb = os.path.getsize(final_path) / (1024 * 1024)
            return True, final_path, round(size_mb, 2)
    except Exception as e:
        print(f"[curl Error] {e}")
        
    # Fallback to yt-dlp if curl failed
    ytdlp_cmd = [
        'yt-dlp', '--no-check-certificates', '--no-warnings',
        '--user-agent', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        '-o', final_path
    ]
    if has_active_cookies():
        ytdlp_cmd.extend(['--cookies', get_cookies_path()])
    if referer:
        ytdlp_cmd.extend(['--referer', referer])
    ytdlp_cmd.append(url)
    try:
        subprocess.run(ytdlp_cmd, capture_output=True, text=True, timeout=600)
        if os.path.exists(final_path) and os.path.getsize(final_path) > 1024 * 10:
            size_mb = os.path.getsize(final_path) / (1024 * 1024)
            return True, final_path, round(size_mb, 2)
    except Exception as e:
        print(f"[yt-dlp fallback Error] {e}")
        
    if os.path.exists(final_path):
        try:
            os.remove(final_path)
        except Exception:
            pass
    return False, "Gagal mengunduh file media dari remote server.", 0.0

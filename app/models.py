from typing import List, Optional, Dict
from pydantic import BaseModel, Field

class MediaItem(BaseModel):
    id: str
    title: str
    url: str
    source_page: str
    media_type: str = "video"  # "video", "image", "audio"
    format: str = "mp4"
    size_bytes: Optional[int] = None
    size_human: Optional[str] = None
    thumbnail: Optional[str] = None
    referer: Optional[str] = None
    headers: Optional[Dict[str, str]] = None
    duration: Optional[str] = None
    quality: Optional[str] = None
    extractor: str = "generic"

class InspectRequest(BaseModel):
    url: str
    use_doh: bool = True
    include_images: bool = False

class InspectResponse(BaseModel):
    success: bool
    url: str
    platform: str
    is_collection: bool = False
    total_items: int = 0
    items: List[MediaItem] = Field(default_factory=list)
    error: Optional[str] = None

class BatchInspectRequest(BaseModel):
    urls: List[str]
    use_doh: bool = True
    include_images: bool = False

class SaveLocalRequest(BaseModel):
    media_url: str
    title: str
    referer: Optional[str] = None
    destination_folder: Optional[str] = None

class SaveLocalResponse(BaseModel):
    success: bool
    message: str
    filename: Optional[str] = None
    saved_path: Optional[str] = None
    size_mb: Optional[float] = None
    error: Optional[str] = None

import hashlib
import re
import os
from pathlib import Path
from fastapi import HTTPException, status
from app.core.config import settings

def calculate_sha256(content: bytes) -> str:
    """Computes SHA-256 hash of byte content."""
    sha256_hash = hashlib.sha256()
    sha256_hash.update(content)
    return sha256_hash.hexdigest()

def sanitize_filename(filename: str) -> str:
    """
    Cleans filename to prevent path traversal or unsafe characters.
    Extracts base filename without path parts.
    """
    if not filename:
        return "unnamed_document"
    
    # Strip path separators
    filename = Path(filename).name
    # Keep only alphanumeric, dash, underscore, dot
    clean_name = re.sub(r'[^a-zA-Z0-9_\-\.]', '_', filename)
    clean_name = clean_name.strip("._")
    return clean_name if clean_name else "document"

def validate_file_signature(content: bytes, extension: str) -> bool:
    """
    Validates file magic numbers / signatures to ensure file content matches extension.
    """
    if not content:
        return False
    
    ext = extension.lower()
    if ext == ".pdf":
        return content.startswith(b"%PDF-")
    elif ext == ".png":
        return content.startswith(b"\x89PNG\r\n\x1a\n")
    elif ext in [".jpg", ".jpeg"]:
        return content.startswith(b"\xff\xd8\xff")
    elif ext == ".docx":
        # DOCX is a zip archive containing [Content_Types].xml
        return content.startswith(b"PK\x03\x04")
    elif ext == ".txt":
        try:
            content[:1024].decode('utf-8')
            return True
        except UnicodeDecodeError:
            try:
                content[:1024].decode('latin-1')
                return True
            except UnicodeDecodeError:
                return False
    return True

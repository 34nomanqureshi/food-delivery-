import os
import re
from django.core.exceptions import ValidationError

ALLOWED_IMAGE_EXTENSIONS = {'.jpg', '.jpeg', '.png', '.webp'}
MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024


def validate_image_file(file_obj):
    if not file_obj:
        return
    ext = os.path.splitext(file_obj.name)[1].lower()
    if ext not in ALLOWED_IMAGE_EXTENSIONS:
        raise ValidationError('Unsupported image format. Allowed: JPG, JPEG, PNG, WEBP.')
    if file_obj.size > MAX_IMAGE_SIZE_BYTES:
        raise ValidationError('Image file size must not exceed 5MB.')


def normalize_and_validate_phone(value):
    cleaned = re.sub(r'[\s\-+]', '', str(value or ''))
    if not re.match(r'^[0-9]{10,15}$', cleaned):
        raise ValidationError('Enter a valid 10 to 15 digit mobile number.')
    return cleaned


def validate_pincode_value(value):
    if not re.match(r'^[0-9]{6}$', str(value or '')):
        raise ValidationError('Enter a valid 6-digit pincode.')
    return value

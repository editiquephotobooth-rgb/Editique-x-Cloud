import mimetypes
import os
import urllib.error
import urllib.parse
import urllib.request
import uuid

import cloudinary
import cloudinary.uploader
from django.core.files.storage import Storage
from django.utils.deconstruct import deconstructible


@deconstructible
class SupabaseStorage(Storage):
    """Stores uploaded strip images in a public Supabase Storage bucket.

    Reads credentials from SUPABASE_URL, SUPABASE_SERVICE_KEY, and optional
    SUPABASE_BUCKET (defaults to 'cloud-coffee-strips').
    """

    def _cfg(self):
        base = os.environ['SUPABASE_URL'].rstrip('/')
        key = os.environ['SUPABASE_SERVICE_KEY']
        bucket = os.environ.get('SUPABASE_BUCKET', 'cloud-coffee-strips').strip('/')
        return base, key, bucket

    def _save(self, name, content):
        base, key, bucket = self._cfg()
        ext = os.path.splitext(name)[1].lower() or '.png'
        path = f"strips/{uuid.uuid4().hex}{ext}"
        content.seek(0)
        data = content.read()
        content_type = mimetypes.guess_type(path)[0] or 'image/png'

        endpoint = f"{base}/storage/v1/object/{bucket}/{urllib.parse.quote(path, safe='/')}"
        req = urllib.request.Request(
            endpoint,
            data=data,
            method='POST',
            headers={
                'Authorization': f'Bearer {key}',
                'apikey': key,
                'Content-Type': content_type,
                'x-upsert': 'true',
            },
        )
        with urllib.request.urlopen(req, timeout=30) as resp:
            resp.read()
        return path

    def exists(self, name):
        return False  # Every upload gets a unique UUID filename

    def url(self, name):
        base, _, bucket = self._cfg()
        return f"{base}/storage/v1/object/public/{bucket}/{urllib.parse.quote(name, safe='/')}"

    def delete(self, name):
        base, key, bucket = self._cfg()
        endpoint = f"{base}/storage/v1/object/{bucket}/{urllib.parse.quote(name, safe='/')}"
        req = urllib.request.Request(
            endpoint,
            method='DELETE',
            headers={
                'Authorization': f'Bearer {key}',
                'apikey': key,
            },
        )
        try:
            with urllib.request.urlopen(req, timeout=15) as resp:
                resp.read()
        except urllib.error.HTTPError as e:
            if e.code != 404:
                raise

    def _open(self, name, mode='rb'):
        raise NotImplementedError('Files are served by Supabase Storage, not opened by Django.')


@deconstructible
class CloudinaryStorage(Storage):
    """Stores uploaded images on Cloudinary. Reads credentials from CLOUDINARY_URL."""

    def _save(self, name, content):
        content.seek(0)
        result = cloudinary.uploader.upload(content, folder='strips', resource_type='image')
        # keep "public_id.format" in the database, e.g. strips/abc123.png
        return f"{result['public_id']}.{result['format']}"

    def exists(self, name):
        return False  # Cloudinary generates a unique name for every upload

    def url(self, name):
        return f"https://res.cloudinary.com/{cloudinary.config().cloud_name}/image/upload/{name}"

    def delete(self, name):
        public_id = name.rsplit('.', 1)[0]
        cloudinary.uploader.destroy(public_id, resource_type='image')

    def _open(self, name, mode='rb'):
        raise NotImplementedError('Files are served by Cloudinary, not opened by Django.')

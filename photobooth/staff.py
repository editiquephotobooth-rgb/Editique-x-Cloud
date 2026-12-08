import hashlib
import hmac
import json
import os

from django.core import signing
from django.core.cache import cache
from django.http import JsonResponse
from django.utils import timezone
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods

from .models import Strip

SALT = 'editique-staff'
TOKEN_MAX_AGE = 8 * 60 * 60  # staff stay signed in for 8 hours
LOCK_SECONDS = 15 * 60
MAX_FAILS_PER_IP = 5
MAX_FAILS_ALL = 50


def _reply(data, status=200):
    r = JsonResponse(data, status=status)
    r['Access-Control-Allow-Origin'] = '*'
    r['Access-Control-Allow-Methods'] = 'GET, POST, OPTIONS'
    r['Access-Control-Allow-Headers'] = 'Content-Type, X-CSRFToken, Authorization, X-Device-Id'
    return r


def _ip(request):
    fwd = request.META.get('HTTP_X_FORWARDED_FOR', '')
    return fwd.split(',')[0].strip() or request.META.get('REMOTE_ADDR', 'unknown')


def _bump(key):
    cache.add(key, 0, LOCK_SECONDS)
    try:
        cache.incr(key)
    except ValueError:
        cache.set(key, 1, LOCK_SECONDS)


def _version():
    # changing the password signs everyone out
    return hashlib.sha256(os.environ.get('STAFF_PASSWORD', '').encode()).hexdigest()[:12]


def _is_staff(request):
    if not os.environ.get('STAFF_PASSWORD'):
        return False
    header = request.headers.get('Authorization', '')
    if not header.startswith('Bearer '):
        return False
    try:
        data = signing.loads(header[7:], salt=SALT, max_age=TOKEN_MAX_AGE)
    except signing.BadSignature:
        return False
    return data.get('staff') is True and data.get('v') == _version()


@csrf_exempt
@require_http_methods(['POST', 'OPTIONS'])
def staff_login(request):
    if request.method == 'OPTIONS':
        return _reply({'ok': True})
    expected = os.environ.get('STAFF_PASSWORD', '')
    if not expected:
        return _reply({'error': 'Staff access is not set up yet.'}, 503)

    ip_key = f'staff-fails:{_ip(request)}'
    if cache.get(ip_key, 0) >= MAX_FAILS_PER_IP or cache.get('staff-fails:all', 0) >= MAX_FAILS_ALL:
        return _reply({'error': 'Too many attempts. Try again in 15 minutes.'}, 429)

    try:
        supplied = str(json.loads(request.body or b'{}').get('password', ''))
    except (ValueError, AttributeError):
        supplied = ''

    if not hmac.compare_digest(supplied.encode(), expected.encode()):
        _bump(ip_key)
        _bump('staff-fails:all')
        return _reply({'error': 'Wrong password.'}, 401)

    cache.delete(ip_key)
    token = signing.dumps({'staff': True, 'v': _version()}, salt=SALT)
    return _reply({'token': token})


@require_http_methods(['GET', 'OPTIONS'])
def staff_strips(request):
    if request.method == 'OPTIONS':
        return _reply({'ok': True})
    if not _is_staff(request):
        return _reply({'error': 'Unauthorized.'}, 401)
    now = timezone.now()
    strips = []
    for s in Strip.objects.order_by('-created_at')[:300]:
        try:
            url = s.image.url
        except Exception:
            url = ''
        strips.append({
            'id': s.id,
            'title': s.title,
            'url': url,
            'created_at': s.created_at.isoformat() if s.created_at else None,
            'expires_at': s.expires_at.isoformat() if s.expires_at else None,
            'expired': bool(s.expires_at and s.expires_at < now),
        })
    return _reply({'strips': strips, 'total': Strip.objects.count()})


@csrf_exempt
@require_http_methods(['POST', 'OPTIONS'])
def staff_delete(request, pk):
    if request.method == 'OPTIONS':
        return _reply({'ok': True})
    if not _is_staff(request):
        return _reply({'error': 'Unauthorized.'}, 401)
    strip = Strip.objects.filter(pk=pk).first()
    if strip is None:
        return _reply({'error': 'Strip not found.'}, 404)
    try:
        strip.image.delete(save=False)
    except Exception:
        return _reply({'error': 'Could not delete the file from storage. Try again.'}, 502)
    strip.delete()
    return _reply({'ok': True})
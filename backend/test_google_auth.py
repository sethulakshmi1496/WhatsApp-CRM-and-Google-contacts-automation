import os
import django
import sys

sys.path.append(os.getcwd())
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'whatsapp_backend.settings')
django.setup()

from api.models import GoogleAuth, User
from django.utils import timezone

print("Testing GoogleAuth.objects.update_or_create()...")
print("=" * 60)

try:
    # Get or create a test user
    user, created = User.objects.get_or_create(
        username='test_user',
        defaults={'email': 'test@example.com'}
    )
    print(f"Using user: {user.username} (ID: {user.id})")
    
    # This is the exact operation that fails in the callback
    print("\nAttempting update_or_create with admin=user...")
    auth, created = GoogleAuth.objects.update_or_create(
        admin=user,
        defaults={
            'access_token': 'test_token',
            'refresh_token': 'test_refresh',
            'expires_at': timezone.now() + timezone.timedelta(hours=1)
        }
    )
    
    print(f"✓ SUCCESS! Created: {created}")
    print(f"  GoogleAuth ID: {auth.id}")
    print(f"  Admin: {auth.admin}")
    print(f"  Access Token: {auth.access_token[:20]}...")
    
except Exception as e:
    print(f"✗ FAILED: {e}")
    import traceback
    traceback.print_exc()

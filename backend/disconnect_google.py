import os
import django
import sys

sys.path.append(os.getcwd())
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'whatsapp_backend.settings')
django.setup()

from api.models import GoogleAuth

try:
    # Delete all Google auth records
    deleted_count = GoogleAuth.objects.all().delete()[0]
    print(f"✅ Successfully disconnected Google account!")
    print(f"   Deleted {deleted_count} auth record(s)")
    print("\nYou can now reconnect by clicking 'Connect Google' in the dashboard.")
except Exception as e:
    print(f"❌ Error: {e}")

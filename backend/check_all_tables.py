import os
import django
import sys

sys.path.append(os.getcwd())
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'whatsapp_backend.settings')
django.setup()
from django.db import connection

for table in ['whatsapp_sessions', 'whatsapp_auths', 'message_categories', 'google_contacts_logs', 'tellme_api_logs']:
    try:
        with connection.cursor() as cursor:
            print(f"\n{table}:")
            cursor.execute(f"SHOW COLUMNS FROM {table};")
            for row in cursor.fetchall():
                print(f"  - {row[0]}")
    except Exception as e:
        print(f"  ERROR: {e}")

import os
import django
import sys

sys.path.append(os.getcwd())
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'whatsapp_backend.settings')
django.setup()
from django.db import connection

try:
    with connection.cursor() as cursor:
        print("Columns in 'customers' table:")
        cursor.execute("SHOW COLUMNS FROM customers;")
        for row in cursor.fetchall():
            print(f"  - {row[0]} ({row[1]})")
            
except Exception as e:
    print(f"ERROR: {e}")

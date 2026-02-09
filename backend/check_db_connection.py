import os
import django
import sys

sys.path.append(os.getcwd())
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'whatsapp_backend.settings')
django.setup()

from django.conf import settings
from django.db import connection

print("=" * 60)
print("DATABASE CONNECTION INFO")
print("=" * 60)
print(f"Database Name: {settings.DATABASES['default']['NAME']}")
print(f"Database User: {settings.DATABASES['default']['USER']}")
print(f"Database Host: {settings.DATABASES['default']['HOST']}")
print(f"Database Port: {settings.DATABASES['default']['PORT']}")
print("=" * 60)

print("\nTesting actual connection...")
try:
    with connection.cursor() as cursor:
        cursor.execute("SELECT DATABASE();")
        current_db = cursor.fetchone()[0]
        print(f"Currently connected to database: {current_db}")
        
        cursor.execute("SHOW TABLES LIKE 'google_auths';")
        table_exists = cursor.fetchone()
        if table_exists:
            print("✓ Table 'google_auths' exists")
            
            cursor.execute("SHOW COLUMNS FROM google_auths;")
            columns = [row[0] for row in cursor.fetchall()]
            print(f"✓ Columns: {', '.join(columns)}")
            
            if 'admin_id' in columns:
                print("✓ Column 'admin_id' EXISTS")
            else:
                print("✗ Column 'admin_id' MISSING!")
        else:
            print("✗ Table 'google_auths' does NOT exist")
            
except Exception as e:
    print(f"✗ ERROR: {e}")

print("\n" + "=" * 60)
print("Testing Django ORM query...")
print("=" * 60)
try:
    from api.models import GoogleAuth
    query = str(GoogleAuth.objects.all().query)
    print(f"Generated SQL:\n{query}")
    
    # Try to execute it
    result = GoogleAuth.objects.first()
    print(f"✓ Query executed successfully. Result: {result}")
except Exception as e:
    print(f"✗ Django ORM query FAILED: {e}")

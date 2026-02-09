import os
import django
import sys

sys.path.append(os.getcwd())
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'whatsapp_backend.settings')
django.setup()
from django.db import connection

try:
    with connection.cursor() as cursor:
        print("Testing SELECT query with admin_id...")
        # Assuming database has strict mode, this query should work if column exists
        cursor.execute("SELECT * FROM google_auths WHERE admin_id IS NULL OR admin_id IS NOT NULL LIMIT 1;")
        print("SELECT Success!")
        
        # Verify columns again
        cursor.execute("SHOW COLUMNS FROM google_auths;")
        columns = [row[0] for row in cursor.fetchall()]
        print(f"Columns in google_auths: {columns}")
        
        if 'admin_id' in columns:
            print("admin_id exists in columns.")
        else:
            print("admin_id MISSING!")
            
except Exception as e:
    print(f"ERROR: {e}")

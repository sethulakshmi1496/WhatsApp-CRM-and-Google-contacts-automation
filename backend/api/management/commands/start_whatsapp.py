"""
Django management command to start WhatsApp service
Usage: python manage.py start_whatsapp
"""
from django.core.management.base import BaseCommand
import sys
import os
# Add backend directory to path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(__file__)))))
from whatsapp_service import whatsapp_service

class Command(BaseCommand):
    help = 'Start WhatsApp Web automation service'

    def handle(self, *args, **options):
        self.stdout.write(self.style.SUCCESS('Starting WhatsApp service...'))
        
        try:
            whatsapp_service.initialize_driver()
            self.stdout.write(self.style.SUCCESS('WhatsApp browser opened. Waiting for QR code...'))
            
            qr = whatsapp_service.get_qr_code()
            if qr:
                self.stdout.write(self.style.SUCCESS('QR Code generated! Open your app to scan.'))
                self.stdout.write('Waiting for login...')
                
                if whatsapp_service.wait_for_login():
                    self.stdout.write(self.style.SUCCESS('✓ WhatsApp connected successfully!'))
                    self.stdout.write('Service is running. Keep this terminal open.')
                    
                    # Keep running
                    import time
                    while True:
                        time.sleep(1)
                else:
                    self.stdout.write(self.style.ERROR('Login timeout'))
            else:
                self.stdout.write(self.style.ERROR('Failed to get QR code'))
                
        except KeyboardInterrupt:
            self.stdout.write('\nShutting down...')
            whatsapp_service.disconnect()
        except Exception as e:
            self.stdout.write(self.style.ERROR(f'Error: {e}'))

"""
WhatsApp Web Automation Service using Undetected Chromedriver
This bypasses bot detection to allow QR code extraction.
"""

import undetected_chromedriver as uc
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
import base64
import time
import os
import threading

class WhatsAppServiceUndetected:
    def __init__(self):
        self.driver = None
        self.is_ready = False
        self.qr_code_data = None
        self.lock = threading.Lock()
        
    def initialize_driver(self):
        """Initialize Undetected Chrome driver"""
        with self.lock:
            if self.driver:
                return

            options = uc.ChromeOptions()
            options.add_argument('--no-sandbox')
            options.add_argument('--disable-dev-shm-usage')
            # options.add_argument('--headless') # Headless often gets detected

            # User data dir for session persistence
            user_data_dir = os.path.abspath("./whatsapp_session_ud")
            options.add_argument(f'--user-data-dir={user_data_dir}')

            self.driver = uc.Chrome(options=options, use_subprocess=True)
            self.driver.get('https://web.whatsapp.com')
        
    def get_qr_code(self):
        """Extract QR code from WhatsApp Web"""
        if not self.driver:
            self.initialize_driver()
            
        try:
            # Wait for QR code canvas
            qr_element = WebDriverWait(self.driver, 20).until(
                EC.presence_of_element_located((By.CSS_SELECTOR, "canvas[aria-label='Scan this QR code to link a device!']"))
            )
            
            # Take screenshot of QR
            # Script to get canvas data url
            canvas_base64 = self.driver.execute_script("""
                var canvas = document.querySelector("canvas[aria-label='Scan this QR code to link a device!']");
                if(canvas) return canvas.toDataURL('image/png');
                return null;
            """)
            
            if canvas_base64:
                self.qr_code_data = canvas_base64
                return canvas_base64
                
            # Fallback to screenshot
            png = qr_element.screenshot_as_png
            img_base64 = base64.b64encode(png).decode('utf-8')
            self.qr_code_data = f'data:image/png;base64,{img_base64}'
            return self.qr_code_data
            
        except Exception as e:
            print(f"Error getting QR code: {e}")
            # Check if logged in
            if self.check_status() == 'connected':
                return None
            return None

    def check_status(self):
        """Check if WhatsApp is connected"""
        if not self.driver:
            return 'disconnected'
        
        try:
            # Check for chat list
            self.driver.find_element(By.CSS_SELECTOR, "div[data-testid='chat-list']")
            self.is_ready = True
            return 'connected'
        except:
            return 'disconnected'
            
    def disconnect(self):
        if self.driver:
            self.driver.quit()
            self.driver = None
            self.is_ready = False
            self.qr_code_data = None

whatsapp_service = WhatsAppServiceUndetected()

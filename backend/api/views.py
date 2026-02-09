from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from django.shortcuts import get_object_or_404, redirect
from django.http import HttpResponse
from django.core import signing
from django.contrib.auth import get_user_model
from .models import Customer, Template, Message, MessageCategory, Log, GoogleAuth, WhatsappSession
from .serializers import (CustomerSerializer, TemplateSerializer, MessageSerializer, 
                          MessageCategorySerializer, LogSerializer, GoogleAuthSerializer)
import requests
from django.conf import settings
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import Flow
from googleapiclient.discovery import build
from django.utils import timezone

class CustomerViewSet(viewsets.ModelViewSet):
    serializer_class = CustomerSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Customer.objects.filter(admin=self.request.user)

    def perform_create(self, serializer):
        serializer.save(admin=self.request.user)

class TemplateViewSet(viewsets.ModelViewSet):
    queryset = Template.objects.all()
    serializer_class = TemplateSerializer
    permission_classes = [permissions.IsAuthenticated]

class MessageCategoryViewSet(viewsets.ModelViewSet):
    serializer_class = MessageCategorySerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return MessageCategory.objects.filter(admin=self.request.user)

    def perform_create(self, serializer):
        serializer.save(admin=self.request.user)

class MessageViewSet(viewsets.ModelViewSet):
    serializer_class = MessageSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Message.objects.filter(admin=self.request.user)

    def perform_create(self, serializer):
        # Logic to send message would go here or via a signal/task
        serializer.save(admin=self.request.user)

    @action(detail=False, methods=['post'])
    def send(self, request):
        phone = request.data.get('phone')
        text = request.data.get('text')
        if not phone or not text:
            return Response({'error': 'phone and text required'}, status=status.HTTP_400_BAD_REQUEST)
        
        # Create message record
        message = Message.objects.create(
            admin=request.user,
            to_phone=phone,
            body=text,
            status='queued',
            from_me=True
        )
        
        # Trigger sending logic (e.g., Celery task or immediate call)
        # For now, we'll mark as 'sent' mockingly
        message.status = 'sent'
        message.sent_at = timezone.now()
        message.save()
        
        return Response({'ok': True, 'message_id': message.id})

from django.core import signing
from django.contrib.auth.models import User

class GoogleAuthViewSet(viewsets.ViewSet):
    permission_classes = [permissions.IsAuthenticated]

    def get_permissions(self):
        if self.action == 'callback':
            return [permissions.AllowAny()]
        return [permission() for permission in self.permission_classes]

    @action(detail=False, methods=['get'])
    def status(self, request):
        try:
            auth = GoogleAuth.objects.get(admin=request.user)
            is_expired = auth.expires_at < timezone.now() if auth.expires_at else True
            return Response({
                'connected': True,
                'expired': is_expired,
                'email': 'Linked (Email not stored)' # Placeholder
            })
        except GoogleAuth.DoesNotExist:
            return Response({'connected': False})

    @action(detail=False, methods=['get'])
    def authorize(self, request):
        # Generate signed state with user ID
        state_data = {'user_id': request.user.id}
        state = signing.dumps(state_data)
        
        flow = Flow.from_client_config(
            {
                "web": {
                    "client_id": settings.GOOGLE_CLIENT_ID,
                    "client_secret": settings.GOOGLE_CLIENT_SECRET,
                    "auth_uri": "https://accounts.google.com/o/oauth2/auth",
                    "token_uri": "https://oauth2.googleapis.com/token",
                }
            },
            scopes=['https://www.googleapis.com/auth/contacts'],
            redirect_uri=settings.GOOGLE_REDIRECT_URI
        )
        authorization_url, _ = flow.authorization_url(
            access_type='offline',
            include_granted_scopes='true',
            state=state
        )
        return Response({'url': authorization_url})

    @action(detail=False, methods=['get'], permission_classes=[permissions.AllowAny])
    def callback(self, request):
        code = request.query_params.get('code')
        state = request.query_params.get('state')
        
        if not code or not state:
            error_html = """
            <html>
              <head>
                <title>Connection Failed</title>
                <style>
                  body {
                    font-family: Arial, sans-serif;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    height: 100vh;
                    margin: 0;
                    background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
                  }
                  .container {
                    background: white;
                    padding: 40px;
                    border-radius: 10px;
                    box-shadow: 0 10px 40px rgba(0,0,0,0.2);
                    text-align: center;
                    max-width: 500px;
                  }
                  h1 {
                    color: #f44336;
                    margin-bottom: 20px;
                  }
                  p {
                    color: #666;
                    line-height: 1.6;
                  }
                  .error-icon {
                    font-size: 60px;
                    margin-bottom: 20px;
                  }
                </style>
              </head>
              <body>
                <div class="container">
                  <div class="error-icon">❌</div>
                  <h1>Connection Failed</h1>
                  <p>Missing required parameters. Please try again.</p>
                </div>
              </body>
            </html>
            """
            return HttpResponse(error_html, status=400)
        
        try:
            # Verify state and get user
            try:
                User = get_user_model()
                print(f"Received state: {state}")
                state_data = signing.loads(state, max_age=None)  # No timestamp validation
                print(f"State data: {state_data}")
                user_id = state_data['user_id']
                user = User.objects.get(id=user_id)
                print(f"User found: {user.username}")
            except Exception as e:
                print(f"State verification failed: {type(e).__name__}: {e}")
                import traceback
                traceback.print_exc()
                error_html = f"""
                <html>
                  <head>
                    <title>Connection Failed</title>
                    <style>
                      body {{
                        font-family: Arial, sans-serif;
                        display: flex;
                        justify-content: center;
                        align-items: center;
                        height: 100vh;
                        margin: 0;
                        background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
                      }}
                      .container {{
                        background: white;
                        padding: 40px;
                        border-radius: 10px;
                        box-shadow: 0 10px 40px rgba(0,0,0,0.2);
                        text-align: center;
                        max-width: 500px;
                      }}
                      h1 {{
                        color: #f44336;
                        margin-bottom: 20px;
                      }}
                      p {{
                        color: #666;
                        line-height: 1.6;
                      }}
                      .error-icon {{
                        font-size: 60px;
                        margin-bottom: 20px;
                      }}
                    </style>
                  </head>
                  <body>
                    <div class="container">
                      <div class="error-icon">❌</div>
                      <h1>Connection Failed</h1>
                      <p>Invalid session: {str(e)}</p>
                      <p>Please try again or contact support.</p>
                    </div>
                  </body>
                </html>
                """
                return HttpResponse(error_html, status=400)

            flow = Flow.from_client_config(
                {
                    "web": {
                        "client_id": settings.GOOGLE_CLIENT_ID,
                        "client_secret": settings.GOOGLE_CLIENT_SECRET,
                        "auth_uri": "https://accounts.google.com/o/oauth2/auth",
                        "token_uri": "https://oauth2.googleapis.com/token",
                    }
                },
                scopes=['https://www.googleapis.com/auth/contacts'],
                redirect_uri=settings.GOOGLE_REDIRECT_URI,
                state=state
            )
            flow.fetch_token(code=code)
            credentials = flow.credentials

            GoogleAuth.objects.update_or_create(
                admin=user,
                defaults={
                    'access_token': credentials.token,
                    'refresh_token': credentials.refresh_token,
                    'expires_at': timezone.now() + timezone.timedelta(seconds=credentials.expiry.timestamp() - timezone.now().timestamp()) if credentials.expiry else timezone.now() + timezone.timedelta(hours=1)
                }
            )
            # Return Success HTML
            html = """
            <html>
              <head>
                <title>Google Contacts Connected</title>
                <style>
                  body {
                    font-family: Arial, sans-serif;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    height: 100vh;
                    margin: 0;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                  }
                  .container {
                    background: white;
                    padding: 40px;
                    border-radius: 10px;
                    box-shadow: 0 10px 40px rgba(0,0,0,0.2);
                    text-align: center;
                    max-width: 500px;
                  }
                  h1 {
                    color: #4CAF50;
                    margin-bottom: 20px;
                  }
                  p {
                    color: #666;
                    line-height: 1.6;
                  }
                  .success-icon {
                    font-size: 60px;
                    margin-bottom: 20px;
                  }
                  button {
                    background: #667eea;
                    color: white;
                    border: none;
                    padding: 12px 30px;
                    border-radius: 5px;
                    cursor: pointer;
                    font-size: 16px;
                    margin-top: 20px;
                  }
                  button:hover {
                    background: #5568d3;
                  }
                </style>
              </head>
              <body>
                <div class="container">
                  <div class="success-icon">✅</div>
                  <h1>Google Contacts Connected!</h1>
                  <p>Your Google account has been successfully connected.</p>
                  <p>New WhatsApp customers will now be automatically added to your Google Contacts.</p>
                  <button onclick="window.close()">Close Window</button>
                </div>
              </body>
            </html>
            """
            return HttpResponse(html)
        except Exception as e:
            # Return Error HTML
            try:
                error_msg = str(e)
            except:
                error_msg = "Unknown error"
                
            error_html = f"""
            <html>
              <head>
                <title>Connection Failed</title>
                <style>
                  body {{
                    font-family: Arial, sans-serif;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    height: 100vh;
                    margin: 0;
                    background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
                  }}
                  .container {{
                    background: white;
                    padding: 40px;
                    border-radius: 10px;
                    box-shadow: 0 10px 40px rgba(0,0,0,0.2);
                    text-align: center;
                    max-width: 500px;
                  }}
                  h1 {{
                    color: #f44336;
                    margin-bottom: 20px;
                  }}
                  p {{
                    color: #666;
                    line-height: 1.6;
                  }}
                  .error-icon {{
                    font-size: 60px;
                    margin-bottom: 20px;
                  }}
                </style>
              </head>
              <body>
                <div class="container">
                  <div class="error-icon">❌</div>
                  <h1>Connection Failed</h1>
                  <p>Failed to connect Google account: {error_msg}</p>
                  <p>Please try again or contact support.</p>
                </div>
              </body>
            </html>
            """
            return HttpResponse(error_html, status=500)

class WhatsappSessionViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = [permissions.IsAuthenticated]
    queryset = WhatsappSession.objects.all()

    WHATSAPP_SERVICE_URL = 'http://localhost:3001'

    @action(detail=False, methods=['get'])
    def status(self, request):
        """Check WhatsApp connection status via Node.js service"""
        import uuid
        # Handle potential multiple sessions
        session = WhatsappSession.objects.filter(admin=request.user).first()
        if not session:
            session = WhatsappSession.objects.create(
                admin=request.user, 
                status='disconnected',
                session_id=str(uuid.uuid4())
            )
            
        try:
            response = requests.get(f'{self.WHATSAPP_SERVICE_URL}/status', timeout=5)
            service_status = response.json().get('status', 'disconnected')
            
            # Sync local DB
            if service_status != session.status:
                session.status = service_status
                session.save()
                
            return Response({'status': session.status})
        except requests.exceptions.RequestException:
            # If Node service is down
            return Response({'status': 'disconnected', 'error': 'Service unavailable'})
    
    @action(detail=False, methods=['get'])
    def qr(self, request):
        """Get QR code from Node.js service"""
        try:
            response = requests.get(f'{self.WHATSAPP_SERVICE_URL}/qr', timeout=5)
            return Response(response.json())
        except requests.exceptions.RequestException:
             return Response({'error': 'WhatsApp service unavailable'}, status=status.HTTP_503_SERVICE_UNAVAILABLE)

    @action(detail=False, methods=['post'])
    def disconnect(self, request):
        """Disconnect via Node.js service"""
        try:
            requests.post(f'{self.WHATSAPP_SERVICE_URL}/disconnect', timeout=5)
            
            # Update local DB
            session = WhatsappSession.objects.filter(admin=request.user).first()
            if session:
                session.status = 'disconnected'
                session.save()
            
            return Response({'success': True})
        except requests.exceptions.RequestException:
             return Response({'error': 'Service unavailable'}, status=status.HTTP_503_SERVICE_UNAVAILABLE)
            
    @action(detail=False, methods=['post'])
    def send_message(self, request):
        """Send message via Node.js service"""
        try:
            response = requests.post(
                f'{self.WHATSAPP_SERVICE_URL}/send-message', 
                json=request.data,
                timeout=10
            )
            return Response(response.json(), status=response.status_code)
        except requests.exceptions.RequestException:
             return Response({'error': 'Service unavailable'}, status=status.HTTP_503_SERVICE_UNAVAILABLE)

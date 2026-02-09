from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework import status
from django.contrib.auth import get_user_model
from api.models import Customer, GoogleAuth
from googleapiclient.discovery import build
from google.oauth2.credentials import Credentials
from django.utils import timezone
from django.conf import settings

User = get_user_model()

@api_view(['POST'])
@permission_classes([AllowAny])  # WhatsApp service will call this
def whatsapp_message_webhook(request):
    """
    Webhook to handle incoming WhatsApp messages.
    Automatically creates/updates customer and syncs to Google Contacts.
    """
    try:
        # Extract data from request
        phone_number = request.data.get('phone')
        customer_name = request.data.get('name', '')
        admin_id = request.data.get('admin_id')  # Pass this from WhatsApp service
        
        if not phone_number or not admin_id:
            return Response(
                {'error': 'Missing required fields: phone and admin_id'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Get admin user
        try:
            admin = User.objects.get(id=admin_id)
        except User.DoesNotExist:
            return Response(
                {'error': 'Admin user not found'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        # Create or update customer
        customer, created = Customer.objects.update_or_create(
            phone=phone_number,
            admin=admin,
            defaults={'name': customer_name or phone_number}
        )
        
        # Try to sync to Google Contacts
        google_sync_result = sync_to_google_contacts(admin, customer)
        
        return Response({
            'success': True,
            'customer': {
                'id': customer.id,
                'name': customer.name,
                'phone': customer.phone,
                'created': created
            },
            'google_sync': google_sync_result
        }, status=status.HTTP_200_OK)
        
    except Exception as e:
        return Response(
            {'error': str(e)},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


def sync_to_google_contacts(admin, customer):
    """
    Check if contact exists in Google Contacts, add if not.
    Returns dict with sync status.
    """
    try:
        # Get Google auth for this admin
        try:
            google_auth = GoogleAuth.objects.get(admin=admin)
        except GoogleAuth.DoesNotExist:
            return {
                'synced': False,
                'reason': 'Google account not connected'
            }
        
        # Check if token is expired
        if google_auth.expires_at <= timezone.now():
            return {
                'synced': False,
                'reason': 'Google token expired, please reconnect'
            }
        
        # Build credentials
        credentials = Credentials(
            token=google_auth.access_token,
            refresh_token=google_auth.refresh_token,
            token_uri="https://oauth2.googleapis.com/token",
            client_id=settings.GOOGLE_CLIENT_ID,
            client_secret=settings.GOOGLE_CLIENT_SECRET
        )
        
        # Build People API service
        service = build('people', 'v1', credentials=credentials)
        
        # Search for existing contact by phone number
        search_results = service.people().searchContacts(
            query=customer.phone,
            readMask='names,phoneNumbers'
        ).execute()
        
        existing_contact = None
        if 'results' in search_results:
            for result in search_results['results']:
                person = result.get('person', {})
                phone_numbers = person.get('phoneNumbers', [])
                for phone in phone_numbers:
                    # Normalize phone numbers for comparison
                    if customer.phone in phone.get('value', ''):
                        existing_contact = person
                        break
                if existing_contact:
                    break
        
        if existing_contact:
            # Contact already exists
            return {
                'synced': True,
                'action': 'already_exists',
                'contact_id': existing_contact.get('resourceName')
            }
        
        # Contact doesn't exist, create it
        contact_body = {
            'names': [{'givenName': customer.name or customer.phone}],
            'phoneNumbers': [{'value': customer.phone}]
        }
        
        created_contact = service.people().createContact(
            body=contact_body
        ).execute()
        
        return {
            'synced': True,
            'action': 'created',
            'contact_id': created_contact.get('resourceName')
        }
        
    except Exception as e:
        return {
            'synced': False,
            'reason': str(e)
        }

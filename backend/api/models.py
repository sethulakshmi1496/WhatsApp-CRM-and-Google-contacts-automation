from django.db import models
from django.contrib.auth.models import AbstractUser
from django.utils import timezone

class User(AbstractUser):
    role = models.CharField(max_length=50, default='admin')
    
    class Meta:
        db_table = 'api_users'

class Customer(models.Model):
    name = models.CharField(max_length=255)
    phone = models.CharField(max_length=50)
    email = models.EmailField(blank=True, null=True)
    tags = models.JSONField(default=list, blank=True)
    admin = models.ForeignKey(User, on_delete=models.CASCADE, related_name='customers', null=True, db_column='adminId')
    created_at = models.DateTimeField(auto_now_add=True, db_column='createdAt')
    updated_at = models.DateTimeField(auto_now=True, db_column='updatedAt')

    class Meta:
    #     index = [
    #         models.Index(fields=['phone', 'admin']),
    #     ]
        db_table = 'customers'

class Template(models.Model):
    title = models.CharField(max_length=255)
    body = models.TextField()
    category = models.CharField(max_length=100, blank=True, null=True)
    media_url = models.CharField(max_length=500, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True, db_column='createdAt')
    updated_at = models.DateTimeField(auto_now=True, db_column='updatedAt')
    
    class Meta:
        db_table = 'templates'

class MessageCategory(models.Model):
    admin = models.ForeignKey(User, on_delete=models.CASCADE, related_name='message_categories', null=True, db_column='adminId')
    category = models.CharField(max_length=100, help_text='Category name like Welcome, Thank You, etc.')
    title = models.CharField(max_length=255)
    body = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True, db_column='createdAt')
    updated_at = models.DateTimeField(auto_now=True, db_column='updatedAt')
    
    class Meta:
        db_table = 'message_categories'

class Message(models.Model):
    STATUS_CHOICES = [
        ('queued', 'Queued'),
        ('sent', 'Sent'),
        ('delivered', 'Delivered'),
        ('read', 'Read'),
        ('received', 'Received'),
        ('failed', 'Failed'),
    ]
    
    admin = models.ForeignKey(User, on_delete=models.CASCADE, related_name='messages', null=True, db_column='adminId')
    whatsapp_id = models.CharField(max_length=100, unique=True, null=True, blank=True)
    from_me = models.BooleanField(default=False)
    job_id = models.CharField(max_length=100, null=True, blank=True)
    to_phone = models.CharField(max_length=50)
    body = models.TextField(null=True, blank=True)
    template = models.ForeignKey(Template, on_delete=models.SET_NULL, null=True, blank=True, related_name='messages', db_column='template_id')
    category = models.ForeignKey(MessageCategory, on_delete=models.SET_NULL, null=True, blank=True, related_name='messages', db_column='category_id')
    type = models.CharField(max_length=50, default='text')
    status = models.CharField(max_length=50, choices=STATUS_CHOICES, default='queued')
    attempts = models.IntegerField(default=0)
    error = models.TextField(null=True, blank=True)
    sent_at = models.DateTimeField(null=True, blank=True)
    scheduled_at = models.DateTimeField(null=True, blank=True)
    timestamp = models.DateTimeField(auto_now_add=True, db_column='createdAt')
    updated_at = models.DateTimeField(auto_now=True, db_column='updatedAt')
    
    class Meta:
        db_table = 'messages'

class WhatsappSession(models.Model):
    admin = models.ForeignKey(User, on_delete=models.CASCADE, related_name='whatsapp_sessions', null=True)
    session_id = models.CharField(max_length=255, default='default-session')
    session_data = models.TextField(null=True, blank=True)
    status = models.CharField(max_length=50, default='disconnected')
    device_name = models.CharField(max_length=255, null=True, blank=True)
    last_seen = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'whatsapp_sessions'


# class WhatsappAuth(models.Model):
#     admin = models.ForeignKey(User, on_delete=models.CASCADE, related_name='whatsapp_auths', null=True, db_column='adminId')
#     key = models.CharField(max_length=255)
#     value = models.TextField()
#     created_at = models.DateTimeField(auto_now_add=True, db_column='createdAt')
#     updated_at = models.DateTimeField(auto_now=True, db_column='updatedAt')
#     
#     class Meta:
#         unique_together = ('admin', 'key')
#         db_table = 'whatsapp_auths'

class Log(models.Model):
    level = models.CharField(max_length=50)
    module = models.CharField(max_length=100)
    event = models.CharField(max_length=100)
    payload = models.JSONField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True, db_column='createdAt')
    updated_at = models.DateTimeField(auto_now=True, db_column='updatedAt')
    
    class Meta:
        db_table = 'logs'

class GoogleAuth(models.Model):
    admin = models.OneToOneField(User, on_delete=models.CASCADE, related_name='google_auth', null=True)
    access_token = models.TextField()
    refresh_token = models.TextField(null=True, blank=True)
    expires_at = models.DateTimeField()
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'google_auths'

# class GoogleContactsLog(models.Model):
#     admin = models.ForeignKey(User, on_delete=models.CASCADE, related_name='google_contacts_logs', null=True, db_column='adminId')
#     customer_name = models.CharField(max_length=255, null=True, blank=True)
#     phone_number = models.CharField(max_length=50)
#     success = models.BooleanField(default=False)
#     contact_id = models.CharField(max_length=255, null=True, blank=True, help_text='Google Contact resource name')
#     error_message = models.TextField(null=True, blank=True)
#     duration = models.IntegerField(null=True, blank=True, help_text='Duration in milliseconds')
#     created_at = models.DateTimeField(auto_now_add=True, db_column='createdAt')
#     
#     class Meta:
#         indexes = [
#             models.Index(fields=['admin']),
#             models.Index(fields=['success']),
#             models.Index(fields=['created_at']),
#         ]
#         db_table = 'google_contacts_logs'

# class TellMeApiLog(models.Model):
#     admin = models.ForeignKey(User, on_delete=models.CASCADE, related_name='tellme_api_logs', null=True, db_column='adminId')
#     customer_name = models.CharField(max_length=255, null=True, blank=True)
#     phone_number = models.CharField(max_length=50)
#     message = models.TextField(null=True, blank=True)
#     api_url = models.CharField(max_length=500, null=True, blank=True)
#     request_payload = models.JSONField(null=True, blank=True)
#     response_status = models.IntegerField(null=True, blank=True)
#     response_body = models.JSONField(null=True, blank=True)
#     success = models.BooleanField(default=False)
#     error_message = models.TextField(null=True, blank=True)
#     attempt_number = models.IntegerField(default=1)
#     duration = models.IntegerField(null=True, blank=True, help_text='Duration in milliseconds')
#     created_at = models.DateTimeField(auto_now_add=True, db_column='createdAt')
#     
#     class Meta:
#         indexes = [
#             models.Index(fields=['admin']),
#             models.Index(fields=['success']),
#             models.Index(fields=['created_at']),
#         ]
#         db_table = 'tellme_api_logs'

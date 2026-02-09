from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import CustomerViewSet, TemplateViewSet, MessageViewSet, MessageCategoryViewSet, GoogleAuthViewSet, WhatsappSessionViewSet
from .whatsapp_webhook import whatsapp_message_webhook
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)

router = DefaultRouter()
router.register(r'customers', CustomerViewSet, basename='customer')
router.register(r'templates', TemplateViewSet)
router.register(r'messages', MessageViewSet, basename='message')
router.register(r'message-categories', MessageCategoryViewSet, basename='message-category')
router.register(r'google', GoogleAuthViewSet, basename='google')
router.register(r'whatsapp', WhatsappSessionViewSet, basename='whatsapp')

urlpatterns = [
    path('', include(router.urls)),
    path('auth/token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('auth/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    # Add explicit path for Google Callback to match .env
    path('auth/google/callback', GoogleAuthViewSet.as_view({'get': 'callback'}), name='google-callback'),
    # WhatsApp webhook for incoming messages
    path('webhooks/whatsapp/message', whatsapp_message_webhook, name='whatsapp-message-webhook'),
]

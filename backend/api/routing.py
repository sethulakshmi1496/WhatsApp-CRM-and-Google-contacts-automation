from django.urls import re_path
from . import consumers

websocket_urlpatterns = [
    re_path(r'ws/admin/(?P<admin_id>\w+)/$', consumers.AdminConsumer.as_asgi()),
]

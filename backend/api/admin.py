from django.contrib import admin
from .models import User, Customer, Template, Message, MessageCategory, Log, GoogleAuth, WhatsappSession

admin.site.register(User)
admin.site.register(Customer)
admin.site.register(Template)
admin.site.register(Message)
admin.site.register(MessageCategory)
admin.site.register(Log)
admin.site.register(GoogleAuth)
admin.site.register(WhatsappSession)

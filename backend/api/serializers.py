from rest_framework import serializers
from .models import User, Customer, Template, Message, MessageCategory, Log, GoogleAuth

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'role', 'first_name', 'last_name']

class CustomerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Customer
        fields = '__all__'
        read_only_fields = ['admin', 'created_at', 'updated_at']

class TemplateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Template
        fields = '__all__'
        read_only_fields = ['created_at', 'updated_at']

class MessageCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = MessageCategory
        fields = '__all__'
        read_only_fields = ['admin', 'created_at', 'updated_at']

class MessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = Message
        fields = '__all__'
        read_only_fields = ['admin', 'timestamp', 'updated_at', 'sent_at']

class LogSerializer(serializers.ModelSerializer):
    class Meta:
        model = Log
        fields = '__all__'
        read_only_fields = ['created_at']

class GoogleAuthSerializer(serializers.ModelSerializer):
    class Meta:
        model = GoogleAuth
        fields = ['id', 'expires_at', 'created_at', 'updated_at']
        read_only_fields = ['admin', 'access_token', 'refresh_token', 'created_at', 'updated_at']

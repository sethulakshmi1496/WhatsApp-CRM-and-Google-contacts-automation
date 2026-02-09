import json
from channels.generic.websocket import AsyncWebsocketConsumer

class AdminConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.admin_id = self.scope['url_route']['kwargs']['admin_id']
        self.room_group_name = f'admin_{self.admin_id}'

        # Join room group
        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )

        await self.accept()

    async def disconnect(self, close_code):
        # Leave room group
        await self.channel_layer.group_discard(
            self.room_group_name,
            self.channel_name
        )

    # Receive message from WebSocket
    async def receive(self, text_data):
        text_data_json = json.loads(text_data)
        # Handle incoming messages if needed
        pass

    # Connection status update
    async def status_update(self, event):
        await self.send(text_data=json.dumps({
            'type': 'status',
            'status': event['status']
        }))
        
    # QR code update
    async def qr_update(self, event):
        await self.send(text_data=json.dumps({
            'type': 'qr',
            'qr': event['qr']
        }))

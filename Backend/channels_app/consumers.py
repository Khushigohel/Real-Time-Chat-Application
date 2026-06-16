import json
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from apps.rooms.models import RoomMembership, Room
from apps.messages.models import Messages
from django.utils import timezone


class ChatConsumer(AsyncWebsocketConsumer):

    async def connect(self):

        print("===== CONNECT START =====")

        user = self.scope.get("user")

        print("USER:", user)

        if not user or user.is_anonymous:
            print("UNAUTHORIZED")
            await self.close()
            return

        self.user = user
        self.room_id = self.scope["url_route"]["kwargs"]["room_id"]
        print("ROOM ID:", self.room_id)

        is_member = await self.check_room_membership(
            self.room_id,
            self.user.id
        )
        await self.set_user_online()

        print("IS MEMBER:", is_member)

        if not is_member:
            print("NOT A MEMBER")
            await self.close()
            return

        self.room_group_name = f"chat_{self.room_id}"

        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )

        await self.accept()

        print("CONNECTED SUCCESSFULLY")


    async def disconnect(self, close_code):
     if hasattr(self, "room_group_name"):
        await self.channel_layer.group_discard(
            self.room_group_name,
            self.channel_name
        )
        await self.set_user_offline()
     print("DISCONNECTED")

    async def receive(self, text_data):
        print("RECEIVED:", text_data)

        data = json.loads(text_data)

        event_type = data.get("type")
        print("EVENT TYPE:", event_type)


        if event_type == "typing":
            await self.channel_layer.group_send(
                self.room_group_name,
                {
                    "type": "typing_event",
                    "user": self.user.email
                }
            )
            return

        message_text = data.get("content")
        print("MESSAGE TEXT:", message_text)

        if not message_text:
            return

        message = await self.save_message(
            self.room_id,
            self.user.id,
            message_text
        )
        print("MESSAGE SAVED:", message.id)

        await self.channel_layer.group_send(
            self.room_group_name,
            {
                "type": "chat_message",
                "message_id": str(message.id),
                "message": message.content,
                "sender": self.user.email,
                "created_at": str(message.created_at),
            }
        )
        print("MESSAGE BROADCASTED")
    async def chat_message(self, event):
        await self.send(
            text_data=json.dumps(
                {
                    "type": "new_message",
                    "message": {
                        "id": event["message_id"],
                        "content": event["message"],
                        "sender": event["sender"],
                        "created_at": event["created_at"],
                    }
                }
            )
        )
    async def typing_event(self, event):
        await self.send(
            text_data=json.dumps(
                {
                    "type": "typing",
                    "user": event["user"]
                }
            )
        )

    @database_sync_to_async
    def check_room_membership(self, room_id, user_id):

        return RoomMembership.objects.filter(
            room_id=room_id,
            user_id=user_id,
            is_active=True
        ).exists()


    @database_sync_to_async
    def save_message(self, room_id, user_id, message_text):

        room = Room.objects.get(id=room_id)

        message = Messages.objects.create(
            room=room,
            sender_id=user_id,
            content=message_text,
            message_type="text"
        )

        return message
    @database_sync_to_async
    def set_user_online(self):
        self.user.is_online = True
        self.user.save()
        
    @database_sync_to_async
    def set_user_offline(self):

        self.user.is_online = False
        self.user.last_seen = timezone.now()
        self.user.save()
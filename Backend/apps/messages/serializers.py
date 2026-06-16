from rest_framework import serializers

from .models import Messages, MessageRead

class MessageSerializer(serializers.ModelSerializer):
    sender_email = serializers.EmailField(
        source="sender.email",
        read_only=True
    )

    sender_name = serializers.CharField(
        source="sender.username",
        read_only=True
    )
    class Meta:
        model = Messages
        fields = ["id","room","sender","sender_email","sender_name","content","message_type","file","file_name","is_deleted","created_at","updated_at",]

        read_only_fields = [
            "sender",
            "is_deleted",
        ]

class CreateMessageSerializer(serializers.ModelSerializer):

    class Meta:
        model = Messages
        fields = [
            "room",
            "content",
            "message_type",
            "file",
            
        ]

    def create(self, validated_data):

        request = self.context["request"]
        file = validated_data.get("file")

        message = Messages.objects.create(
            sender=request.user,
            file_name=file.name if file else None,
            **validated_data
        )

        return message


class MessageReadSerializer(serializers.ModelSerializer):

    user_email = serializers.ReadOnlyField(
        source="user.email"
    )

    class Meta:
        model = MessageRead
        fields = [
            "id",
            "message",
            "user",
            "user_email",
            "read_at",
        ]
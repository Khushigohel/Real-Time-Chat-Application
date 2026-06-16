from django.db import models
import uuid
from django.conf import settings
from apps.rooms.models import Room
# Create your models here.

class Messages(models.Model):
    MESSAGE_TYPE_CHOICES = (
        ("text", "Text"),
        ("file", "File"),
        ("image", "Image"),
    )
    
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )
    
    room=models.ForeignKey(
    Room,
    on_delete=models.CASCADE,
    related_name="messages"
    )
    sender = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="sent_messages"
    )
    content = models.TextField(
        null=True,
        blank=True
    )
    message_type = models.CharField(
        max_length=100,
        choices=MESSAGE_TYPE_CHOICES,
        default="text"
    )
    file = models.FileField(upload_to="chat_files/",null=True,blank=True)

    file_name = models.CharField(
        max_length=255,
        null=True,
        blank=True
    )

    is_deleted = models.BooleanField(
        default=False
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    def __str__(self):
        return f"{self.sender.email} - {self.room.id}"


class MessageRead(models.Model):

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    message = models.ForeignKey(
        Messages,
        on_delete=models.CASCADE,
        related_name="reads"
    )

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="message_reads"
    )

    read_at = models.DateTimeField(
        auto_now_add=True
    )

    class Meta:
        unique_together = ["message", "user"]

    def __str__(self):
        return f"{self.user.email} read {self.message.id}"
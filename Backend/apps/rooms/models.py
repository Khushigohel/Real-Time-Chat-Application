from django.db import models
import uuid
from django.conf import settings

# Create your models here.

class Room(models.Model):
    ROOM_TYPE_CHOICES=(
        ("direct","Direct"),
        ("group","Group"),
    )
    
    id=models.UUIDField(primary_key=True,default=uuid.uuid4,editable=False)
    name=models.CharField(max_length=350,null=True,blank=True)
    room_type=models.CharField(max_length=10,choices=ROOM_TYPE_CHOICES,default="group")
    avatar = models.ImageField(upload_to="room_avatars/",null=True,blank=True)
    description = models.TextField(null=True,blank=True)
    
    created_by=models.ForeignKey(settings.AUTH_USER_MODEL,on_delete=models.CASCADE,related_name="created_room",null=True,blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return str(self.id)
    
class RoomMembership(models.Model):
    
    ROOM_CHOICES=(
        ("admin","Admin"),
        ("member","Member"),
    )
    
    id=models.UUIDField(primary_key=True,default=uuid.uuid4,editable=False)
    user=models.ForeignKey(settings.AUTH_USER_MODEL,on_delete=models.CASCADE,related_name="room_memberships")
    room=models.ForeignKey(Room,on_delete=models.CASCADE,related_name="memberships")
    role = models.CharField(max_length=10,choices=ROOM_CHOICES,default="member")
    
    joined_at = models.DateTimeField(auto_now_add=True)

    is_active = models.BooleanField(default=True)

    class Meta:
        unique_together = ["user", "room"]

    def __str__(self):
        return f"{self.user.email} - {self.room.id}"

    

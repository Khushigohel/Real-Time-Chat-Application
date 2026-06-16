from django.db import models
import uuid
from django.contrib.auth.models import AbstractBaseUser,PermissionsMixin,BaseUserManager

# Create your models here.

class UserManager(BaseUserManager):
    def create_user(self,email,username,password=None):
        if not email:
            raise ValueError("Email Required")
        
        user=self.model(
            email=self.normalize_email(email),username=username
        )
        user.set_password(password)
        user.save(using=self._db)
        
        return user
    
    def create_superuser(self,email,username,password):
        user=self.create_user(
            email=email,
            username=username,
            password=password
        )
        user.is_staff=True
        user.is_superuser=True
        user.save(using=self._db)

class User(AbstractBaseUser,PermissionsMixin):
    STATUS_CHOICES=(
        ("online","Online"),
        ("offline","Offline"),
        ("away","Away")
    )
    
    id=models.UUIDField(primary_key=True,default=uuid.uuid4,editable=False)
    username=models.CharField(max_length=150)
    email=models.EmailField(unique=True)
    avatar=models.ImageField(upload_to="avatars/",null=True,blank=True)
    status=models.CharField(max_length=20,choices=STATUS_CHOICES,default="offline")
    is_online = models.BooleanField(default=False)
    last_seen=models.DateTimeField(null=True,blank=True)
    
    is_active=models.BooleanField(default=True)
    is_staff=models.BooleanField(default=False)
    
    date_joined=models.DateTimeField(auto_now_add=True)
    
    objects=UserManager()
    
    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["username"]

    def __str__(self):
        return self.email
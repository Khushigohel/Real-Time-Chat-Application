from rest_framework import serializers
from django.contrib.auth import authenticate
from rest_framework_simplejwt.tokens import RefreshToken
from .models import User

class RegistrationSerializers(serializers.ModelSerializer):
    
    password = serializers.CharField(write_only=True)
    
    class Meta:
        model=User
        fields=[
            "id","username","email","password",]
        
    def create(self,validated_data):
        user=User.objects.create_user(
            username=validated_data["username"],
            email=validated_data["email"],
            password=validated_data["password"]
        )
        return user
    
class LoginSerializers(serializers.Serializer):
    email=serializers.EmailField()
    password=serializers.CharField(write_only=True)
    
    def validate(self,attrs):
        email = attrs.get("email")
        password = attrs.get("password")
        
        user = authenticate(
            email=email,
            password=password
        )
        
        if not user:
            raise serializers.ValidationError(
                "Invalid email or password"
            )
        refresh = RefreshToken.for_user(user)

        return {
            "user": {
                "id": str(user.id),
                "username": user.username,
                "email": user.email,
            },
            "access": str(refresh.access_token),
            "refresh": str(refresh),
        }
        
class ProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id","username","email","avatar","status","last_seen","date_joined",]
        read_only_fields = [
            "id",
            "email",
            "last_seen",
            "date_joined",
        ]


class AvatarSerializer(serializers.ModelSerializer):

    class Meta:
        model = User
        fields = [
            "avatar"
        ]

class UserStatusSerializer(serializers.ModelSerializer):

    class Meta:
        model = User
        fields = [
            "id",
            "email",
            "is_online",
            "last_seen"
        ]
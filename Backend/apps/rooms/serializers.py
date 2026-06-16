from rest_framework import serializers
from .models import Room,RoomMembership
from apps.accounts.models import User

class RoomSerializers(serializers.ModelSerializer):
    display_name = serializers.SerializerMethodField()

    class Meta:
        model = Room
        fields = [
            "id",
            "name",
            "room_type",
            "avatar",
            "description",
            "created_at",
            "updated_at",
            "created_by",
            "display_name",
        ]

    def get_display_name(self, obj):

        if obj.room_type == "group":
            return obj.name

        request = self.context.get("request")

        if not request:
            return "Direct Chat"

        membership = RoomMembership.objects.filter(
            room=obj,
            is_active=True
        ).exclude(
            user=request.user
        ).first()

        if membership:
            return membership.user.email

        return "Direct Chat"
    
class RoomMembershipSerializers(serializers.ModelSerializer):
    user_email=serializers.ReadOnlyField(
        source="user.email"
    )
    class Meta:
        model = RoomMembership
        fields = [
            "id",
            "user",
            "user_email",
            "role",
            "joined_at",
            "is_active",
        ]
class CreateRoomSerializer(serializers.Serializer):

    ROOM_CHOICES = (
        ("direct", "Direct"),
        ("group", "Group"),
    )

    room_type = serializers.ChoiceField(choices=ROOM_CHOICES)
    name = serializers.CharField(required=False, allow_blank=True)
    description = serializers.CharField(required=False, allow_blank=True)
    members = serializers.ListField(
        child=serializers.UUIDField(),
        write_only=True
    )

    def validate(self, attrs):

        room_type = attrs.get("room_type")
        members = attrs.get("members")

        if room_type == "direct":
            if len(members) != 1:
                raise serializers.ValidationError(
                    "Direct room must contain exactly one user."
                )

        if room_type == "group":
            if len(members) < 1:
                raise serializers.ValidationError(
                    "Group room must contain at least one member."
                )

        return attrs

    def create(self, validated_data):

        request = self.context["request"]

        room_type = validated_data["room_type"]
        member_ids = validated_data["members"]

        # DIRECT CHAT LOGIC
        if room_type == "direct":

            other_user_id = member_ids[0]

            try:
                other_user = User.objects.get(id=other_user_id)

            except User.DoesNotExist:
                raise serializers.ValidationError(
                    "User not found."
                )

            # Check if direct room already exists
            existing_rooms = Room.objects.filter(
                room_type="direct"
            )

            for room in existing_rooms:

                members = list(
                    RoomMembership.objects.filter(
                        room=room,
                        is_active=True
                    ).values_list("user_id", flat=True)
                )

                if set(members) == set(
                    [request.user.id, other_user.id]
                ):
                    return room

            # Create new direct room
            room = Room.objects.create(
                room_type="direct",
                created_by=request.user
            )

            RoomMembership.objects.create(
                room=room,
                user=request.user,
                role="admin"
            )

            RoomMembership.objects.create(
                room=room,
                user=other_user,
                role="member"
            )

            return room

        # GROUP CHAT LOGIC
        room = Room.objects.create(
            name=validated_data.get("name"),
            room_type="group",
            description=validated_data.get("description"),
            created_by=request.user
        )

        RoomMembership.objects.create(
            room=room,
            user=request.user,
            role="admin"
        )

        users = User.objects.filter(
            id__in=member_ids
        )

        for user in users:
            if user != request.user:
                RoomMembership.objects.create(
                    room=room,
                    user=user,
                    role="member"
                )

        return room

# class CreateRoomSerializer(serializers.Serializer):
#     ROOM_CHOICES = (
#         ("direct", "Direct"),
#         ("group", "Group"),
#     )

#     room_type = serializers.ChoiceField(choices=ROOM_CHOICES)
#     name = serializers.CharField(required=False)
#     description = serializers.CharField(required=False)
#     members = serializers.ListField(child=serializers.UUIDField(),write_only=True)

#     def create(self, validated_data):

#         request = self.context["request"]

#         room = Room.objects.create(
#             name=validated_data.get("name"),
#             room_type=validated_data["room_type"],
#             description=validated_data.get("description"),
#             created_by=request.user
#         )

#         RoomMembership.objects.create(
#             room=room,
#             user=request.user,
#             role="admin"
#         )

#         member_ids = validated_data["members"]

#         users = User.objects.filter(
#             id__in=member_ids
#         )
#         for user in users:
#             if user != request.user:
#                 RoomMembership.objects.create(
#                     room=room,
#                     user=user,
#                     role="member"
#                 )
#         return room
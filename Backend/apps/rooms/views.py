from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status
from .models import Room, RoomMembership
from .serializers import RoomSerializers,RoomMembershipSerializers,CreateRoomSerializer
from apps.accounts.models import User

class CreateRoomView(APIView):
    permission_classes = [IsAuthenticated]
    def post(self, request):
        serializer = CreateRoomSerializer(
            data=request.data,
            context={"request": request}
        )

        if serializer.is_valid():
            room = serializer.save()
            return Response(
                {
                    "message": "Room created successfully",
                    "room_id": room.id
                },
                status=status.HTTP_201_CREATED
            )
        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )
        
class RoomListView(APIView):
    permission_classes = [IsAuthenticated]
    def get(self, request):
        memberships = RoomMembership.objects.filter(
            user=request.user,
            is_active=True
        )
        rooms = [
            membership.room
            for membership in memberships
        ]

        serializer = RoomSerializers(rooms,many=True,context={"request": request})
        return Response(serializer.data)

class RoomDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, room_id):

        try:
            membership = RoomMembership.objects.get(
                room_id=room_id,
                user=request.user
            )

        except RoomMembership.DoesNotExist:

            return Response(
                {
                    "error": "You are not a member of this room"
                },
                status=status.HTTP_403_FORBIDDEN
            )

        room = membership.room

        room_serializer = RoomSerializers(room,context={"request": request})
        members = RoomMembership.objects.filter(
            room=room,
            is_active=True
        )

        member_serializer = RoomMembershipSerializers(
            members,
            many=True
        )

        return Response(
            {
                "room": room_serializer.data,
                "members": member_serializer.data
            }
        )


class AddMemberView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request):

        room_id = request.data.get("room_id")
        user_id = request.data.get("user_id")

        try:
            admin_membership = RoomMembership.objects.get(
                room_id=room_id,
                user=request.user,
                role="admin"
            )

        except RoomMembership.DoesNotExist:

            return Response(
                {
                    "error": "Only admins can add members"
                },
                status=status.HTTP_403_FORBIDDEN
            )

        room = admin_membership.room

        try:
            user = User.objects.get(id=user_id)

        except User.DoesNotExist:

            return Response(
                {
                    "error": "User not found"
                },
                status=status.HTTP_404_NOT_FOUND
            )

        membership, created = RoomMembership.objects.get_or_create(
            room=room,
            user=user,
            defaults={
                "role": "member"
            }
        )

        if not created:
            membership.is_active = True
            membership.save()

        return Response(
            {
                "message": "Member added successfully"
            }
        )


class RemoveMemberView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request):

        room_id = request.data.get("room_id")
        user_id = request.data.get("user_id")

        try:
            admin_membership = RoomMembership.objects.get(
                room_id=room_id,
                user=request.user,
                role="admin"
            )

        except RoomMembership.DoesNotExist:

            return Response(
                {
                    "error": "Only admins can remove members"
                },
                status=status.HTTP_403_FORBIDDEN
            )

        try:
            membership = RoomMembership.objects.get(
                room_id=room_id,
                user_id=user_id
            )

        except RoomMembership.DoesNotExist:

            return Response(
                {
                    "error": "Membership not found"
                },
                status=status.HTTP_404_NOT_FOUND
            )

        membership.is_active = False
        membership.save()

        return Response(
            {
                "message": "Member removed successfully"
            }
        )
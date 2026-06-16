from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status
from .models import Messages, MessageRead
from .serializers import (MessageSerializer,CreateMessageSerializer)
from apps.rooms.models import RoomMembership
from apps.messages.pagination import MessagePaginations


class CreateMessageView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request):

        room_id = request.data.get("room")

        is_member = RoomMembership.objects.filter(
            room_id=room_id,
            user=request.user,
            is_active=True
        ).exists()

        if not is_member:

            return Response(
                {
                    "error": "You are not a member of this room"
                },
                status=status.HTTP_403_FORBIDDEN
            )

        serializer = CreateMessageSerializer(
            data=request.data,
            context={"request": request}
        )

        if serializer.is_valid():

            message = serializer.save()

            return Response(
                {
                    "message": "Message sent successfully",
                    "data": MessageSerializer(message).data
                },
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )


class MessageListView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request, room_id):

        is_member = RoomMembership.objects.filter(
            room_id=room_id,
            user=request.user,
            is_active=True
        ).exists()

        if not is_member:

            return Response(
                {
                    "error": "You are not a member of this room"
                },
                status=status.HTTP_403_FORBIDDEN
            )

        messages = Messages.objects.filter(
            room_id=room_id
        ).order_by("-created_at")

        serializer = MessageSerializer(
            messages,
            many=True
        )

        return Response(serializer.data)


class DeleteMessageView(APIView):

    permission_classes = [IsAuthenticated]

    def delete(self, request, message_id):

        try:
            message = Messages.objects.get(
                id=message_id,
                sender=request.user
            )

        except Messages.DoesNotExist:

            return Response(
                {
                    "error": "Message not found"
                },
                status=status.HTTP_404_NOT_FOUND
            )

        message.is_deleted = True
        message.content = "Message deleted"
        message.save()

        return Response(
            {
                "message": "Message deleted successfully"
            }
        )


class MarkAsReadView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request):
        message_id = request.data.get("message_id")
        try:
            message = Messages.objects.get(
                id=message_id
            )

        except Messages.DoesNotExist:

            return Response(
                {
                    "error": "Message not found"
                },
                status=status.HTTP_404_NOT_FOUND
            )

        MessageRead.objects.get_or_create(
            message=message,
            user=request.user
        )

        return Response(
            {
                "message": "Message marked as read"
            }
        )

class RoomMessagesView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request, room_id):

        is_member = RoomMembership.objects.filter(
            room_id=room_id,
            user=request.user,
            is_active=True
        ).exists()

        if not is_member:

            return Response(
                {
                    "error": "You are not a member of this room"
                },
                status=403
            )

        messages = Messages.objects.filter(
            room_id=room_id,
            is_deleted=False
        ).order_by("-created_at")

        paginator = MessagePaginations()

        paginated_messages = paginator.paginate_queryset(
            messages,
            request
        )

        serializer = MessageSerializer(
            paginated_messages,
            many=True
        )

        return paginator.get_paginated_response(
            serializer.data
        )

class UploadFileMessageView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request):
        print("DATA =", request.data)
        print("FILES =", request.FILES)
        serializer = CreateMessageSerializer(
            data=request.data,
            context={"request": request}
        )

        if serializer.is_valid():

            message = serializer.save()

            return Response(
                {
                    "message": "File uploaded",
                    "message_id": str(message.id),
                    "file": message.file.url if message.file else None
                }
            )

        return Response(
            serializer.errors,
            status=400
        )
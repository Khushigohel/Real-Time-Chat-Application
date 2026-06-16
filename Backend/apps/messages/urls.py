from django.urls import path

from .views import (CreateMessageView,MessageListView,DeleteMessageView,MarkAsReadView,RoomMessagesView,UploadFileMessageView)

urlpatterns = [

    path("send/",CreateMessageView.as_view(),name="send-message"),
    path("<uuid:room_id>/",MessageListView.as_view(),name="message-list"),
    path("delete/<uuid:message_id>/",DeleteMessageView.as_view(),name="delete-message"),
    path("mark-read/",MarkAsReadView.as_view(),name="mark-read"),
    path("room/<uuid:room_id>/",RoomMessagesView.as_view(),name="room-messages"),
    path("upload/",UploadFileMessageView.as_view(),name="upload-file-message"),

]
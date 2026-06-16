from django.urls import path
from .views import (CreateRoomView,RoomListView,RoomDetailView,AddMemberView,RemoveMemberView)

urlpatterns = [
    path("create/",CreateRoomView.as_view(),name="create-room"),
    path("",RoomListView.as_view(),name="room-list"),
    path("<uuid:room_id>/",RoomDetailView.as_view(),name="room-detail"),
    path("add-member/",AddMemberView.as_view(),name="add-member"),
    path("remove-member/",RemoveMemberView.as_view(),name="remove-member"),
]
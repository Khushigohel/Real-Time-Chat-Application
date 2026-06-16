from django.urls import path
from .views import RegisterView,LoginView,ProfileView,AvatarUploadView,UserStatusView,UserSearchView

urlpatterns = [
    path("register/",RegisterView.as_view(),name="register"),
    path("login/",LoginView.as_view(),name="login"),
    path("profile/",ProfileView.as_view(),name="profile"),
    path("avatar/",AvatarUploadView.as_view(),name="avatar-upload"),
    path("status/<uuid:user_id>/",UserStatusView.as_view()),
    path("users/",UserSearchView.as_view())
]

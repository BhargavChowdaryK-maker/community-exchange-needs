from django.urls import path
from .views import (
    PostListCreateView,
    RegisterView,
    LoginView,
    UserProfileView
)

urlpatterns = [
    path('posts/', PostListCreateView.as_view(), name='post-list-create'),
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', LoginView.as_view(), name='login'),
    path('users/<str:username>/', UserProfileView.as_view(), name='user-profile'),
]
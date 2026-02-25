from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (
    RegisterView, 
    UserProfileView, 
    UserListView, 
    current_user_profile,
    CustomTokenObtainPairView,
    upload_profile_photo,
    upload_cover_photo
)

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', CustomTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('users/', UserListView.as_view(), name='user-list'),
    path('users/me/', current_user_profile, name='current-user'),
    path('users/me/upload-avatar/', upload_profile_photo, name='upload-avatar'),
    path('users/me/upload-cover/', upload_cover_photo, name='upload-cover'),
    path('users/<int:pk>/', UserProfileView.as_view(), name='user-profile'),
]

from django.urls import path
from .views import fllw_user, unfllw_user

urlpatterns = [
    path('follow/<int:user_id>/', fllw_user, name='follow-user'),
    path('unfollow/<int:user_id>/', unfllw_user, name='unfollow-user'),
]

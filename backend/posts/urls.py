from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import PostViewSet, StoryViewSet

router = DefaultRouter()
router.register(r'posts', PostViewSet, basename='post')
router.register(r'stories', StoryViewSet, basename='story')

urlpatterns = [
    path('', include(router.urls)),
]

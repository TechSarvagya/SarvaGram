from rest_framework import generics, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.views import TokenObtainPairView
from django.contrib.auth import get_user_model
from .serializers import (
    UserSerializer, 
    RegisterSerializer, 
    UserProfileSerializer,
    CustomTokenObtainPairSerializer
)
from PIL import Image
import os

User = get_user_model()

class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer

class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    permission_classes = (AllowAny,)
    serializer_class = RegisterSerializer

class UserProfileView(generics.RetrieveUpdateAPIView):
    queryset = User.objects.all()
    serializer_class = UserProfileSerializer
    permission_classes = [IsAuthenticated]
    
    def get_object(self):
        pk = self.kwargs.get('pk')
        if pk == 'me':
            return self.request.user
        return super().get_object()

class UserListView(generics.ListAPIView):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        queryset = User.objects.all()
        search = self.request.query_params.get('search', None)
        if search:
            queryset = queryset.filter(username__icontains=search)
        return queryset

@api_view(['GET', 'PATCH'])
@permission_classes([IsAuthenticated])
def current_user_profile(request):
    if request.method == 'GET':
        serializer = UserSerializer(request.user)
        return Response(serializer.data)
    
    elif request.method == 'PATCH':
        serializer = UserSerializer(request.user, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def upload_profile_photo(request):
    if 'photo' not in request.FILES:
        return Response(
            {"error": "No photo provided"},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    photo_file = request.FILES['photo']
    
    if not photo_file.content_type.startswith('image'):
        return Response(
            {"error": "File must be an image"},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    if photo_file.size > 5 * 1024 * 1024:
        return Response(
            {"error": "File size must be less than 5MB"},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    try:
        image = Image.open(photo_file)
        image.verify()
        
        request.user.avatar.delete(save=False)
        request.user.avatar = photo_file
        request.user.save()
        
        serializer = UserSerializer(request.user)
        return Response(serializer.data, status=status.HTTP_200_OK)
    
    except Exception as error:
        return Response(
            {"error": f"Invalid image: {str(error)}"},
            status=status.HTTP_400_BAD_REQUEST
        )

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def upload_cover_photo(request):
    if 'photo' not in request.FILES:
        return Response(
            {"error": "No photo provided"},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    photo_file = request.FILES['photo']
    
    if not photo_file.content_type.startswith('image'):
        return Response(
            {"error": "File must be an image"},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    if photo_file.size > 5 * 1024 * 1024:
        return Response(
            {"error": "File size must be less than 5MB"},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    try:
        image = Image.open(photo_file)
        image.verify()
        
        request.user.cover_photo.delete(save=False)
        request.user.cover_photo = photo_file
        request.user.save()
        
        serializer = UserSerializer(request.user)
        return Response(serializer.data, status=status.HTTP_200_OK)
    
    except Exception as error:
        return Response(
            {"error": f"Invalid image: {str(error)}"},
            status=status.HTTP_400_BAD_REQUEST
        )

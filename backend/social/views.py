from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.contrib.auth import get_user_model
from .models import Follow

User = get_user_model()

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def follow_user(request, user_id):
    try:
        target_user = User.objects.get(id=user_id)

        if target_user == request.user:
            return Response({'error': 'You cannot follow yourself'}, 
                          status=status.HTTP_400_BAD_REQUEST)

        follow_relationship, is_new = Follow.objects.get_or_create(
            follower=request.user,
            following=target_user
        )

        if is_new:
            request.user.fllwing_count += 1
            request.user.save()
            target_user.fllwers_count += 1
            target_user.save()
            return Response({'status': 'following'}, status=status.HTTP_201_CREATED)

        return Response({'status': 'already following'}, status=status.HTTP_200_OK)

    except User.DoesNotExist:
        return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)

@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def unfollow_user(request, user_id):
    try:
        target_user = User.objects.get(id=user_id)

        follow_relationship = Follow.objects.filter(
            follower=request.user,
            following=target_user
        ).first()

        if follow_relationship:
            follow_relationship.delete()
            request.user.fllwing_count -= 1
            request.user.save()
            target_user.fllwers_count -= 1
            target_user.save()
            return Response({'status': 'unfollowed'}, status=status.HTTP_200_OK)

        return Response({'status': 'not following'}, status=status.HTTP_400_BAD_REQUEST)

    except User.DoesNotExist:
        return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)

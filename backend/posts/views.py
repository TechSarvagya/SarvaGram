from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from .models import Post, Like, Comment
from .serializers import PostSerializer, CommentSerializer

class PostViewSet(viewsets.ModelViewSet):
    queryset = Post.objects.all()
    serializer_class = PostSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        all_posts = Post.objects.all()
        user_id = self.request.query_params.get('user_id', None)
        if user_id:
            all_posts = all_posts.filter(author__id=user_id)
        return all_posts
    
    def perform_create(self, serializer):
        created_post = serializer.save(author=self.request.user)
        self.request.user.posts_count += 1
        self.request.user.save()
        return created_post
    
    @action(detail=True, methods=['post'])
    def like(self, request, pk=None):
        post = self.get_object()
        like_instance, is_new = Like.objects.get_or_create(user=request.user, post=post)

        if not is_new:
            like_instance.delete()
            post.likes_ct -= 1
            post.save()
            return Response({'status': 'unliked', 'likes_ct': post.likes_ct})
        else:
            post.likes_ct += 1
            post.save()
            return Response({'status': 'liked', 'likes_ct': post.likes_ct})

    @action(detail=True, methods=['post'])
    def comment(self, request, pk=None):
        post = self.get_object()
        serializer = CommentSerializer(data=request.data)

        if serializer.is_valid():
            serializer.save(author=request.user, post=post)
            post.comments_ct += 1
            post.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=False, methods=['get'])
    def feed(self, request):
        from social.models import Follow
        following_ids = Follow.objects.filter(follower=request.user).values_list('following', flat=True)
        feed_posts = Post.objects.filter(author__in=following_ids)

        paginated_posts = self.paginate_queryset(feed_posts)
        serializer = self.get_serializer(paginated_posts, many=True)
        return self.get_paginated_response(serializer.data)

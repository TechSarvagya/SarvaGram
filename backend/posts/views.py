from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from .models import Post, Like, Comment, Story, StoryView
from .serializers import PostSerializer, CommentSerializer, StorySerializer, StoryViewerSerializer, AuthorSerializer
from django.utils import timezone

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
        serializer.save(author=self.request.user)
        self.request.user.posts_count += 1
        self.request.user.save()
    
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

class StoryViewSet(viewsets.ModelViewSet):
    queryset = Story.objects.filter(expires_at__gt=timezone.now())
    serializer_class = StorySerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        from social.models import Follow
        
        current_user = self.request.user
        following_ids = Follow.objects.filter(follower=current_user).values_list('following', flat=True)
        
        active_stories = Story.objects.filter(expires_at__gt=timezone.now())
        user_id = self.request.query_params.get('user_id', None)
        
        if user_id:
            if int(user_id) == current_user.id:
                return active_stories.filter(creator_id=user_id)
            elif int(user_id) in following_ids:
                return active_stories.filter(creator_id=user_id)
            else:
                return Story.objects.none()
        
        return active_stories.filter(creator_id__in=following_ids) | active_stories.filter(creator=current_user)

    def perform_create(self, serializer):
        serializer.save()

    @action(detail=True, methods=['post'])
    def view_story(self, request, pk=None):
        story = self.get_object()
        
        if story.creator == request.user:
            return Response({'status': 'own story viewed'}, status=status.HTTP_200_OK)
        
        from social.models import Follow
        if not Follow.objects.filter(follower=request.user, following=story.creator).exists():
            return Response({'error': 'You must follow the user to view their story'}, 
                          status=status.HTTP_403_FORBIDDEN)
        
        story_view, is_new = StoryView.objects.get_or_create(story=story, viewer=request.user)
        
        return Response({'status': 'story viewed'}, status=status.HTTP_200_OK)

    @action(detail=True, methods=['get'])
    def viewers(self, request, pk=None):
        story = self.get_object()
        
        if story.creator != request.user:
            return Response({'error': 'Only story creator can view viewers'}, 
                          status=status.HTTP_403_FORBIDDEN)
        
        all_viewers = story.views.all()
        serializer = StoryViewerSerializer(all_viewers, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def feed(self, request):
        from social.models import Follow
        
        current_user = request.user
        following_ids = Follow.objects.filter(follower=current_user).values_list('following', flat=True)
        
        active_stories = Story.objects.filter(
            expires_at__gt=timezone.now(),
            creator_id__in=following_ids
        ).select_related('creator').prefetch_related('views').order_by('-created_at')
        
        grouped_stories = {}
        for story in active_stories:
            creator_id = story.creator.id
            if creator_id not in grouped_stories:
                grouped_stories[creator_id] = []
            grouped_stories[creator_id].append(story)
        
        result = []
        for creator_id, stories in grouped_stories.items():
            result.append({
                'creator': AuthorSerializer(stories[0].creator).data,
                'stories': StorySerializer(stories, many=True, context={'request': request}).data
            })
        
        return Response(result)


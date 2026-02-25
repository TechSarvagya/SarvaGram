from rest_framework import serializers
from .models import Post, Like, Comment, Story, StoryView
from django.contrib.auth import get_user_model
from django.utils import timezone

User = get_user_model()

class AuthorSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'avatar']

class CommentSerializer(serializers.ModelSerializer):
    author = AuthorSerializer(read_only=True)

    class Meta:
        model = Comment
        fields = ['id', 'author', 'content', 'created_at']

class PostSerializer(serializers.ModelSerializer):
    author = AuthorSerializer(read_only=True)
    is_liked = serializers.SerializerMethodField()
    comments = CommentSerializer(many=True, read_only=True)

    class Meta:
        model = Post
        fields = [
            'id', 'author', 'content', 'image',
            'likes_ct', 'comments_ct',
            'is_liked', 'comments',
            'created_at', 'updated_at'
        ]
        read_only_fields = [
            'id', 'author', 'likes_ct',
            'comments_ct', 'comments',
            'created_at', 'updated_at'
        ]

    def get_is_liked(self, post_instance):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return Like.objects.filter(
                user=request.user,
                post=post_instance
            ).exists()
        return False

class StoryViewerSerializer(serializers.ModelSerializer):
    viewer = AuthorSerializer(read_only=True)

    class Meta:
        model = StoryView
        fields = ['id', 'viewer', 'viewed_at']

class StorySerializer(serializers.ModelSerializer):
    creator = AuthorSerializer(read_only=True)
    viewer_count = serializers.SerializerMethodField()
    viewers = serializers.SerializerMethodField()
    is_expired = serializers.SerializerMethodField()

    class Meta:
        model = Story
        fields = ['id', 'creator', 'image', 'caption', 'created_at', 
                  'expires_at', 'is_expired', 'viewer_count', 'viewers']
        read_only_fields = ['id', 'creator', 'created_at', 'expires_at']

    def get_viewer_count(self, story_instance):
        return story_instance.viewer_count

    def get_is_expired(self, story_instance):
        return story_instance.is_expired

    def get_viewers(self, story_instance):
        request_context = self.context.get('request')
        if request_context and request_context.user == story_instance.creator:
            all_viewers = story_instance.views.all()
            return StoryViewerSerializer(all_viewers, many=True).data
        return []
    
    def create(self, validated_data):
        validated_data['creator_id'] = self.context['request'].user.id
        return super().create(validated_data)


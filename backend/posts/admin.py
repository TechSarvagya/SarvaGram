from django.contrib import admin
from .models import Post, Like, Comment, Story, StoryView

@admin.register(Post)
class PostAdmin(admin.ModelAdmin):
    list_display = ['author', 'content', 'likes_ct', 'comments_ct', 'created_at']
    list_filter = ['created_at']
    search_fields = ['content', 'author__username']

@admin.register(Like)
class LikeAdmin(admin.ModelAdmin):
    list_display = ['user', 'post', 'created_at']

@admin.register(Comment)
class CommentAdmin(admin.ModelAdmin):
    list_display = ['author', 'post', 'content', 'created_at']

@admin.register(Story)
class StoryAdmin(admin.ModelAdmin):
    list_display = ['creator', 'caption', 'created_at', 'expires_at', 'is_expired']
    list_filter = ['created_at', 'expires_at']
    search_fields = ['caption', 'creator__username']
    readonly_fields = ['created_at', 'expires_at']

@admin.register(StoryView)
class StoryViewAdmin(admin.ModelAdmin):
    list_display = ['viewer', 'story', 'viewed_at']
    list_filter = ['viewed_at']
    search_fields = ['viewer__username', 'story__creator__username']

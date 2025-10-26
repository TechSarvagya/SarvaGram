from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User

@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ['username', 'email', 'fllwers_count', 'fllwing_count', 'posts_count']
    fieldsets = BaseUserAdmin.fieldsets + (
        ('Profile Info', {'fields': ('bio', 'avatar', 'cover_photo', 'location', 'website', 'birth_date')}),
        ('Stats', {'fields': ('fllwers_count', 'fllwing_count', 'posts_count')}),
    )

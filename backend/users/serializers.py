from rest_framework import serializers
from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

User = get_user_model()

class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        credentials = attrs.get('username')
        password = attrs.get('password')
        try:
            existing_user = User.objects.get(email=credentials)
            attrs['username'] = existing_user.username
        except User.DoesNotExist:
            pass
        
        return super().validate(attrs)

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'bio', 'avatar', 'cover_photo', 
                  'location', 'website', 'fllwers_count', 'fllwing_count', 
                  'posts_count', 'created_at']
        read_only_fields = ['id', 'fllwers_count', 'fllwing_count', 
                            'posts_count', 'created_at']

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=True, 
                                     validators=[validate_password])
    password_confirmation = serializers.CharField(write_only=True, required=True)

    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'password_confirmation']

    def validate(self, attrs):
        if attrs['password'] != attrs['password_confirmation']:
            raise serializers.ValidationError(
                {"password": "Password fields didn't match."})
        return attrs

    def create(self, validated_data):
        validated_data.pop('password_confirmation')
        new_user = User.objects.create_user(**validated_data)
        return new_user

class UserProfileSerializer(serializers.ModelSerializer):
    is_following = serializers.SerializerMethodField()
    
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'bio', 'avatar', 'cover_photo',
                  'location', 'website', 'fllwers_count', 'fllwing_count',
                  'posts_count', 'created_at', 'is_following']
    
    def get_is_following(self, profile_user):
        request_context = self.context.get('request')
        if request_context and request_context.user.is_authenticated:
            from social.models import Follow
            return Follow.objects.filter(
                follower=request_context.user, 
                following=profile_user
            ).exists()
        return False

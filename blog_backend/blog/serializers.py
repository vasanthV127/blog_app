from rest_framework import serializers
from .models import User, Post, Comment, Like, Bookmark, Follow

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'bio', 'avatar', 'created_at']
        extra_kwargs = {'password': {'write_only': True}}

class RegisterSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'bio']
        extra_kwargs = {'password': {'write_only': True}}

    def create(self, validated_data):
        user = User.objects.create_user(**validated_data)
        return user

# Comment: returns author_name directly so the app can display it easily
class CommentSerializer(serializers.ModelSerializer):
    author_name = serializers.CharField(source='author.username', read_only=True)
    post        = serializers.PrimaryKeyRelatedField(queryset=Post.objects.all())

    class Meta:
        model  = Comment
        fields = ['id', 'author_name', 'post', 'content', 'created_at']


# Post: returns author_name + author_id (for follow), is_liked, is_bookmarked
class PostSerializer(serializers.ModelSerializer):
    author_name    = serializers.CharField(source='author.username', read_only=True)
    author_id      = serializers.IntegerField(source='author.id',     read_only=True)
    likes_count    = serializers.IntegerField(source='likes.count',   read_only=True)
    comments_count = serializers.IntegerField(source='comments.count',read_only=True)
    is_liked       = serializers.SerializerMethodField()
    is_bookmarked  = serializers.SerializerMethodField()

    class Meta:
        model  = Post
        fields = [
            'id', 'author_name', 'author_id', 'title', 'content', 'image',
            'created_at', 'updated_at',
            'likes_count', 'comments_count', 'is_liked', 'is_bookmarked',
        ]

    def get_is_liked(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return obj.likes.filter(user=request.user).exists()
        return False

    def get_is_bookmarked(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return obj.bookmarks.filter(user=request.user).exists()
        return False
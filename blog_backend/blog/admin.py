from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User, Post, Comment, Like, Bookmark, Follow

# ====================== INLINE EDITING (Super Fast Seeding) ======================
class CommentInline(admin.TabularInline):
    model = Comment
    extra = 3                    # show 3 empty comment boxes by default
    raw_id_fields = ('author',)
    fields = ('author', 'content', 'created_at')
    readonly_fields = ('created_at',)

class LikeInline(admin.TabularInline):
    model = Like
    extra = 5
    raw_id_fields = ('user',)
    fields = ('user', 'created_at')
    readonly_fields = ('created_at',)

class BookmarkInline(admin.TabularInline):
    model = Bookmark
    extra = 3
    raw_id_fields = ('user',)
    fields = ('user', 'created_at')
    readonly_fields = ('created_at',)

# ====================== POST ADMIN (Most Important) ======================
@admin.register(Post)
class PostAdmin(admin.ModelAdmin):
    list_display = ('title', 'author', 'created_at', 'get_likes_count', 'get_comments_count')
    list_filter = ('created_at', 'author')
    search_fields = ('title', 'content')
    raw_id_fields = ('author',)
    readonly_fields = ('created_at', 'updated_at')
    inlines = [CommentInline, LikeInline, BookmarkInline]   # ← This is the magic!

    def get_likes_count(self, obj):
        return obj.likes.count()
    get_likes_count.short_description = 'Likes'

    def get_comments_count(self, obj):
        return obj.comments.count()
    get_comments_count.short_description = 'Comments'

# ====================== OTHER MODELS ======================
@admin.register(Comment)
class CommentAdmin(admin.ModelAdmin):
    list_display = ('post', 'author', 'created_at')
    list_filter = ('created_at', 'author')
    search_fields = ('content',)
    raw_id_fields = ('post', 'author')

@admin.register(Like)
class LikeAdmin(admin.ModelAdmin):
    list_display = ('user', 'post', 'created_at')
    list_filter = ('created_at',)
    raw_id_fields = ('user', 'post')

@admin.register(Bookmark)
class BookmarkAdmin(admin.ModelAdmin):
    list_display = ('user', 'post', 'created_at')
    list_filter = ('created_at',)
    raw_id_fields = ('user', 'post')

@admin.register(Follow)
class FollowAdmin(admin.ModelAdmin):
    list_display = ('follower', 'following', 'created_at')
    list_filter = ('created_at',)
    raw_id_fields = ('follower', 'following')

# ====================== CUSTOM USER ADMIN ======================
@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ('username', 'email', 'bio', 'created_at', 'is_staff')
    list_filter = ('is_staff', 'is_superuser', 'created_at')
    search_fields = ('username', 'email', 'bio')
    readonly_fields = ('created_at',)
    
    fieldsets = BaseUserAdmin.fieldsets + (
        ('Extra Info', {'fields': ('bio', 'avatar')}),
    )
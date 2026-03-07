from rest_framework import generics, status, filters
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.views import APIView
from django.shortcuts import get_object_or_404
from .models import Post, Comment, Like, Bookmark, Follow, User
from .serializers import RegisterSerializer, PostSerializer, CommentSerializer, UserSerializer
from .permissions import IsOwnerOrReadOnly


# ── Auth ──────────────────────────────────────────────────────────────────────
class RegisterView(generics.CreateAPIView):
    serializer_class   = RegisterSerializer
    permission_classes = [AllowAny]


# ── Posts ─────────────────────────────────────────────────────────────────────
class PostListCreate(generics.ListCreateAPIView):
    serializer_class   = PostSerializer
    permission_classes = [IsAuthenticated]
    filter_backends    = [filters.SearchFilter]
    search_fields      = ['title', 'content']   # used by ?search=

    def get_queryset(self):
        return Post.objects.all().order_by('-created_at')

    def perform_create(self, serializer):
        serializer.save(author=self.request.user)


class PostRetrieveUpdateDestroy(generics.RetrieveUpdateDestroyAPIView):
    queryset           = Post.objects.all()
    serializer_class   = PostSerializer
    permission_classes = [IsOwnerOrReadOnly]


# ── Comments ──────────────────────────────────────────────────────────────────
class CommentListCreate(generics.ListCreateAPIView):
    serializer_class   = CommentSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        # filter by ?post=<id> so each post only shows its own comments
        qs      = Comment.objects.all().order_by('-created_at')
        post_id = self.request.query_params.get('post')
        if post_id:
            qs = qs.filter(post_id=post_id)
        return qs

    def perform_create(self, serializer):
        serializer.save(author=self.request.user)


class CommentRetrieveUpdateDestroy(generics.RetrieveUpdateDestroyAPIView):
    queryset           = Comment.objects.all()
    serializer_class   = CommentSerializer
    permission_classes = [IsOwnerOrReadOnly]


# ── Like toggle (POST = like if not liked, unlike if already liked) ───────────
class LikeToggle(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        post          = get_object_or_404(Post, id=request.data.get('post'))
        like, created = Like.objects.get_or_create(user=request.user, post=post)
        if not created:
            like.delete()           # already liked → unlike
        return Response({'liked': created, 'likes_count': post.likes.count()})


# ── Bookmark toggle ───────────────────────────────────────────────────────────
class BookmarkToggle(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        post        = get_object_or_404(Post, id=request.data.get('post'))
        bm, created = Bookmark.objects.get_or_create(user=request.user, post=post)
        if not created:
            bm.delete()             # already bookmarked → remove
        return Response({'bookmarked': created})


# ── Follow toggle (POST = follow/unfollow) ────────────────────────────────────
class FollowToggle(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        target = get_object_or_404(User, id=request.data.get('following'))
        if request.user == target:
            return Response({'error': 'You cannot follow yourself.'}, status=400)
        follow, created = Follow.objects.get_or_create(
            follower=request.user, following=target)
        if not created:
            follow.delete()         # already following → unfollow
        return Response({'following': created})


# ── User list / search (?search=username) ─────────────────────────────────────
class UserListView(generics.ListAPIView):
    serializer_class   = UserSerializer
    permission_classes = [IsAuthenticated]
    filter_backends    = [filters.SearchFilter]
    search_fields      = ['username', 'bio']

    def get_queryset(self):
        return User.objects.all()


# ── My profile (id, username, counts) ────────────────────────────────────────
class MyProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        u = request.user
        return Response({
            'id':              u.id,
            'username':        u.username,
            'email':           u.email,
            'bio':             u.bio or '',
            'posts_count':     u.posts.count(),
            'followers_count': u.followers.count(),
            'following_count': u.following.count(),
        })

    def patch(self, request):
        u = request.user
        for field in ('bio',):
            if field in request.data:
                setattr(u, field, request.data[field])
        u.save()
        return Response({
            'id':              u.id,
            'username':        u.username,
            'bio':             u.bio or '',
            'posts_count':     u.posts.count(),
            'followers_count': u.followers.count(),
            'following_count': u.following.count(),
        })


# ── My liked posts ────────────────────────────────────────────────────────────
class MyLikedPosts(generics.ListAPIView):
    serializer_class   = PostSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Post.objects.filter(
            likes__user=self.request.user).order_by('-created_at')


# ── My bookmarked posts ───────────────────────────────────────────────────────
class MyBookmarkedPosts(generics.ListAPIView):
    serializer_class   = PostSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Post.objects.filter(
            bookmarks__user=self.request.user).order_by('-created_at')


# ── Notifications (real data: likes/comments/follows that mention me) ─────────
class MyNotificationsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user  = request.user
        items = []

        # People who liked my posts
        for like in Like.objects.filter(
                post__author=user).select_related('user', 'post').order_by('-created_at')[:20]:
            items.append({
                'id':      f'like_{like.id}',
                'type':    'like',
                'message': f'{like.user.username} liked your post "{like.post.title}".',
                'time':    like.created_at.isoformat(),
            })

        # Comments on my posts
        for comment in Comment.objects.filter(
                post__author=user).select_related('author', 'post').order_by('-created_at')[:20]:
            items.append({
                'id':      f'comment_{comment.id}',
                'type':    'comment',
                'message': f'{comment.author.username} commented: "{comment.content[:60]}"',
                'time':    comment.created_at.isoformat(),
            })

        # People who followed me
        for follow in Follow.objects.filter(
                following=user).select_related('follower').order_by('-created_at')[:20]:
            items.append({
                'id':      f'follow_{follow.id}',
                'type':    'follow',
                'message': f'{follow.follower.username} started following you.',
                'time':    follow.created_at.isoformat(),
            })

        # Sort newest first
        items.sort(key=lambda x: x['time'], reverse=True)
        return Response(items[:40])
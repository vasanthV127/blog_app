from django.urls import path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from .views import (
    RegisterView,
    PostListCreate, PostRetrieveUpdateDestroy,
    CommentListCreate, CommentRetrieveUpdateDestroy,
    LikeToggle, BookmarkToggle, FollowToggle,
    UserListView,
    MyProfileView, MyLikedPosts, MyBookmarkedPosts, MyNotificationsView,
)

urlpatterns = [
    # Auth
    path('register/',      RegisterView.as_view(),             name='register'),
    path('token/',         TokenObtainPairView.as_view(),      name='token'),
    path('token/refresh/', TokenRefreshView.as_view(),         name='token-refresh'),

    # Posts
    path('posts/',          PostListCreate.as_view(),           name='post-list'),
    path('posts/<int:pk>/', PostRetrieveUpdateDestroy.as_view(), name='post-detail'),

    # Comments  (use ?post=<id> to filter)
    path('comments/',          CommentListCreate.as_view(),           name='comment-list'),
    path('comments/<int:pk>/', CommentRetrieveUpdateDestroy.as_view(), name='comment-detail'),

    # Toggles (like / bookmark / follow)
    path('likes/',     LikeToggle.as_view(),     name='like-toggle'),
    path('bookmarks/', BookmarkToggle.as_view(),  name='bookmark-toggle'),
    path('follows/',   FollowToggle.as_view(),    name='follow-toggle'),

    # User search  (?search=query)
    path('users/', UserListView.as_view(), name='user-list'),

    # Current user
    path('me/',               MyProfileView.as_view(),      name='my-profile'),
    path('me/liked/',         MyLikedPosts.as_view(),        name='my-liked'),
    path('me/bookmarked/',    MyBookmarkedPosts.as_view(),   name='my-bookmarked'),
    path('me/notifications/', MyNotificationsView.as_view(), name='my-notifications'),
]

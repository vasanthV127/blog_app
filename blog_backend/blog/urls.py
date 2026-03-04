from django.urls import path
from .views import (
    RegisterView, PostListCreate, PostRetrieveUpdateDestroy,
    CommentListCreate, CommentRetrieveUpdateDestroy,
    LikeCreate, BookmarkCreate, FollowCreate
)
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),

    path('posts/', PostListCreate.as_view(), name='post-list'),
    path('posts/<int:pk>/', PostRetrieveUpdateDestroy.as_view(), name='post-detail'),

    path('comments/', CommentListCreate.as_view(), name='comment-list'),
    path('comments/<int:pk>/', CommentRetrieveUpdateDestroy.as_view(), name='comment-detail'),

    path('likes/', LikeCreate.as_view(), name='like-create'),
    path('bookmarks/', BookmarkCreate.as_view(), name='bookmark-create'),
    path('follows/', FollowCreate.as_view(), name='follow-create'),
]
from django.contrib import admin
from .models import User, Post, Comment, Like, Bookmark, Follow

admin.site.register(User)
admin.site.register(Post)
admin.site.register(Comment)
admin.site.register(Like)
admin.site.register(Bookmark)
admin.site.register(Follow)
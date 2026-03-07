# WriteHub Backend

WriteHub backend is a Django REST API powering the WriteHub blogging platform. It handles user authentication, post management, comments, likes, bookmarks, notifications, and more.

## Features

- JWT authentication (SimpleJWT)
- User registration, login, profile management
- CRUD for blog posts with image upload
- Like, bookmark, and comment on posts
- Notifications for user activity
- Category and trending post support
- CORS enabled for frontend integration

## Tech Stack

- Python 3.10+
- Django 4.2.9
- Django REST Framework
- SimpleJWT
- corsheaders

## Setup

1. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
2. Run migrations:
   ```bash
   python manage.py migrate
   ```
3. Start the server:
   ```bash
   python manage.py runserver
   ```

## Folder Structure

- `blog/` — Main app: models, views, serializers, permissions
- `core/` — Project settings and URLs
- `media/` — Uploaded images

## Recent Improvements

- Robust JWT authentication and token refresh
- Improved CORS setup for frontend
- Added notifications and protected endpoints
- Fixed bugs in post, like, and bookmark logic
- Cleaned up models and migrations

## Authors

- Vasanthakumar V (vasanthV127)

---
For issues or questions, open an issue or contact the maintainer.

# WriteHub Project

WriteHub is a full-stack blogging platform built with Django REST Framework (backend) and Expo React Native (frontend). It enables writers and readers to create, share, and interact with articles in a modern, mobile-first experience.

## Project Structure

- `blog_backend/` — Django REST API backend
- `blog_frontend/` — Expo React Native frontend app

## Features

- User authentication (JWT, auto-login, token refresh)
- Create, edit, and view blog posts
- Like, bookmark, and comment on articles
- User profiles and bio
- Notifications for activity
- Search for users and blogs
- Responsive UI with custom fonts and branding

## Tech Stack

- Python 3.10+, Django 4.2.9, DRF, SimpleJWT
- Node.js, Expo SDK 54, React Native 0.81.5, React 19.1.0

## Setup

### Backend
1. Navigate to `blog_backend`
2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Run migrations:
   ```bash
   python manage.py migrate
   ```
4. Start the server:
   ```bash
   python manage.py runserver
   ```

### Frontend
1. Navigate to `blog_frontend`
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the app:
   ```bash
   npx expo start
   ```
4. Update backend IP in `src/api/client.ts` if needed

## Recent Improvements

- Fixed login stuck bug and registration redirect
- Moved font loading to root layout for consistent typography
- Improved UI and chip layout
- Added WriteHub branding and custom logo
- Cleaned up authentication and session management

## Authors

- Vasanth V (vasanthV127)

---
For issues or questions, open an issue or contact the maintainer.

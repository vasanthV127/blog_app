
# WriteHub Frontend

WriteHub is a modern blogging platform built with Expo and React Native. This frontend app connects to a Django REST backend and provides a beautiful, fast, and secure experience for writers and readers.

## Features

- User authentication (login, register, JWT, auto-login, token refresh)
- Home feed with category chips and trending posts
- Create, edit, and view articles with images
- Like, bookmark, and comment on posts
- Profile screen with user info, bio, and post history
- Notifications for likes, comments, follows, bookmarks
- Search for users and blogs
- Responsive UI with custom fonts (Montserrat, Inter)
- Safe area and navigation bar handling for modern devices
- Protected routes and robust session management
- WriteHub branding and custom logo

## Tech Stack

- Expo SDK 54
- React Native 0.81.5
- React 19.1.0
- expo-router for navigation
- Django 4.2.9 backend (see blog_backend)
- SimpleJWT for authentication
- Axios for API requests

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the app:
   ```bash
   npx expo start
   ```
3. Make sure your backend is running and update the IP in `src/api/client.ts` if needed.

## Recent Improvements

- Fixed duplicate export and bundling errors
- Improved login flow and session handling
- Moved font loading to root layout for consistent typography
- Updated UI to use Montserrat and Inter fonts for a clean look
- Fixed safe area and navigation bar issues on Android
- Improved chip layout and category selection
- Added WriteHub branding and custom logo
- Fixed protected routes, auto-login, and token refresh
- Fixed login stuck bug and registration redirect

## Folder Structure

- `app/` — All screens and navigation
- `src/api/` — API clients and auth logic
- `src/context/` — Auth state and session management
- `assets/fonts/` — Custom font files
- `assets/images/` — Logo and images

## Authors

- Vasanthakumar V (vasanthV127)

---
For any issues or questions, please open an issue or contact the maintainer.

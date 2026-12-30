# VELORA — The Editorial Journal

A full-stack MERN blogging application created for the Syntecxhub Project 2 brief. The visual direction is an editorial journal: warm paper, forest-green artwork, restrained orange accents and Playfair Display typography. It is intentionally different from a typical purple admin dashboard.

## Features
- User registration and login with bcrypt password hashing and JWT sessions
- Create, edit and delete your own stories
- Rich-text editor (bold, italic, underline, headings, lists, quote and links)
- Cover image upload (JPG, PNG, WEBP or GIF, maximum 5 MB)
- Category filters, text search and latest/popular sorting
- Like and bookmark stories
- Personal dashboard and saved stories
- Responsive desktop and mobile layout
- Express API, MongoDB/Mongoose, Helmet, rate limiting and HTML sanitization

## Requirements
- Node.js 18 or newer
- MongoDB Community Server running locally, or a MongoDB Atlas connection string
- Internet connection for Google Fonts (the app still works with fallback fonts)

## Setup on Windows (PowerShell)
1. Extract the ZIP file.
2. Open the extracted `velora-blog` folder in VS Code.
3. Open a terminal in that folder and run:

```powershell
npm install
npm run install:all
```

4. Create `backend/.env` by copying `backend/.env.example`. Example local configuration:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/velora
JWT_SECRET=make_this_a_long_random_secret_for_local_development
CLIENT_URL=http://localhost:5173
```

If using MongoDB Atlas, replace `MONGO_URI` with your own Atlas connection string. Do not share your `.env` file or upload it to GitHub.

5. Make sure MongoDB is running, then start both applications from the root folder:

```powershell
npm run dev
```

6. Open the frontend at **http://localhost:5173**. The API health check is **http://localhost:5000/api/health**.

## If you prefer two terminals
Terminal 1:
```powershell
cd backend
npm install
npm run dev
```
Terminal 2:
```powershell
cd frontend
npm install
npm run dev
```

## First use
- Choose **Join VELORA** to create your account.
- Sign in and choose **Write a story**.
- Add a title, category, optional cover image and story content.
- Publish it. Your story appears on the Discover page.
- Open a story to like or bookmark it. Your own stories can be edited or deleted.

## Project structure
```text
velora-blog/
  backend/
    src/config/db.js
    src/middleware/auth.js
    src/models/User.js
    src/models/Post.js
    src/routes/auth.js
    src/routes/posts.js
    src/routes/upload.js
    src/server.js
    .env.example
  frontend/
    src/components/
    src/pages/
    src/lib/api.js
    src/App.jsx
    src/main.jsx
    src/styles.css
    index.html
  package.json
  README.md
```

## Important notes before deployment
- Uploaded images are stored in `backend/uploads`. For a production deployment, use persistent object storage (for example Cloudinary or S3) rather than a temporary server filesystem.
- Set a strong `JWT_SECRET`, a production `CLIENT_URL`, and a secure MongoDB Atlas URI in the hosting provider's environment settings.
- Update `VITE_API_URL` in the frontend build environment to the deployed API base URL ending in `/api`.
- Configure CORS for the exact deployed frontend domain.
- This project provides secure password hashing and authenticated API routes, but it does not include email verification or password reset. Add those before using it as a public production service.

## API overview
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/posts`
- `GET /api/posts/:id`
- `POST /api/posts` (authenticated)
- `PUT /api/posts/:id` (author only)
- `DELETE /api/posts/:id` (author only)
- `POST /api/posts/:id/like` (authenticated)
- `POST /api/posts/:id/bookmark` (authenticated)
- `GET /api/posts/saved/mine` (authenticated)
- `POST /api/upload` (authenticated)

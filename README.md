# FocusTube

### A focused YouTube learning and productivity platform

![React](https://img.shields.io/badge/React-Frontend-61DAFB?logo=react)
![Node.js](https://img.shields.io/badge/Node.js-Backend-339933?logo=nodedotjs)
![Express](https://img.shields.io/badge/Express-REST_API-black?logo=express)
![MongoDB](https://img.shields.io/badge/MongoDB-Database-47A248?logo=mongodb)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-Styling-06B6D4?logo=tailwindcss)

## Overview

FocusTube is a full-stack MERN application designed to help learners organize YouTube educational content, manage playlists, track video progress and resume learning from where they left off. Users can paste a YouTube video or playlist URL and access an embedded player within a dedicated learning interface.

FocusTube uses the official YouTube embedded player. It does not host or download YouTube videos, and advertisements and playback restrictions remain subject to YouTube's policies.

## Website screenshots

> Add actual screenshots of the running application to `docs/screenshots/` in the repository. The following image paths are prepared for those screenshots.

| Home and video player | Learning playlists |
| --- | --- |
| ![FocusTube home](docs/screenshots/home.png) | ![FocusTube playlists](docs/screenshots/playlists.png) |
| **Watch history** | **Playlist progress** |
| ![Watch history](docs/screenshots/history.png) | ![Playlist progress](docs/screenshots/playlist-details.png) |
| **Mobile interface** | **Authentication** |
| ![Mobile interface](docs/screenshots/mobile.png) | ![Login page](docs/screenshots/login.png) |

## Key features

- **YouTube playback:** Paste supported video, Shorts, live or playlist URLs to open eligible content using the official embedded player.
- **User authentication:** Register, sign in and sign out using JWT-based authentication and HTTP-only cookies.
- **Watch history:** Save previously watched videos, search records and remove individual entries or clear history.
- **Resume playback:** Store playback positions and continue unfinished videos.
- **Custom playlists:** Create, rename and delete personal playlists and organize videos.
- **YouTube playlist import:** Save video IDs exposed by the embedded playlist player into a personal playlist snapshot.
- **Learning progress:** View completed, pending and in-progress videos in saved playlists and manually mark videos complete.
- **Responsive design:** Access the application on desktop and mobile devices.
- **Player preferences:** Playback speed, volume, fullscreen and screen wake-lock controls where supported by the browser.

## Technology stack

| Layer | Technologies |
| --- | --- |
| Frontend | React, Vite, Tailwind CSS, React Router, Redux Toolkit |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcryptjs, HTTP-only cookies |
| Video integration | YouTube IFrame Player API, YouTube oEmbed |
| Networking | Axios, REST APIs |
| UI | Lucide React, React Hot Toast |
| Security | Helmet, CORS, Express Rate Limit |
| Deployment | Vercel (frontend), Render (backend), MongoDB Atlas |

## System architecture

```mermaid
flowchart TD
    U[User] --> F[React frontend]
    F -->|REST API and auth cookies| B[Express backend]
    B --> A[Authentication middleware]
    A --> C[Controllers and services]
    C --> M[(MongoDB Atlas)]
    F --> Y[YouTube IFrame Player]
    C --> O[YouTube oEmbed metadata]
    Y --> F
```

The React frontend manages navigation, authentication state and playback controls. Express handles API requests, validates inputs and enforces user-specific access to stored records. MongoDB persists users, history and playlists. Video streaming is handled by YouTube rather than the FocusTube server.

## How it works

1. The user pastes a YouTube URL into the home page.
2. The backend validates the URL and extracts a video or playlist ID.
3. The frontend loads the content using the YouTube embedded player.
4. For authenticated users, playback events update watch history and saved progress.
5. Users can organize videos into playlists and continue learning later.

## Project structure

```text
FocusTube/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middlewares/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   ├── app.js
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── redux/
│   │   ├── services/
│   │   └── App.jsx
│   └── package.json
├── docs/
│   └── screenshots/
└── README.md
```

## Getting started

### Prerequisites

Install Node.js (22 recommended), npm and Git. Prepare a MongoDB Atlas database or local MongoDB instance.

### 1. Clone the repository

```bash
git clone <your-focustube-repository-url>
cd FocusTube
```

### 2. Configure the backend

```bash
cd backend
npm install
```

Create `backend/.env`:

```env
PORT=8000
NODE_ENV=development
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

Start the backend:

```bash
npm run dev
```

### 3. Configure the frontend

Open a second terminal from the project root:

```bash
cd frontend
npm install
```

Create `frontend/.env`:

```env
VITE_API_URL=http://localhost:8000/api/v1
```

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

Never commit `.env` files or production credentials to GitHub.

## REST API reference

Base URL: `/api/v1`

| Method | Endpoint | Purpose | Authentication |
| --- | --- | --- | --- |
| POST | `/auth/register` | Create an account | No |
| POST | `/auth/login` | Sign in | No |
| POST | `/auth/logout` | Clear session cookie | No |
| GET | `/auth/me` | Get current user | Yes |
| POST | `/videos/process` | Parse YouTube URL | No |
| POST | `/history` | Record video playback | Yes |
| GET | `/history` | Get paginated watch history | Yes |
| GET | `/history/continue-watching` | Get unfinished videos | Yes |
| GET | `/history/:videoId/progress` | Get playback position | Yes |
| PATCH | `/history/:videoId/progress` | Update playback position | Yes |
| DELETE | `/history/:id` | Delete history record | Yes |
| DELETE | `/history/clear` | Clear history | Yes |
| POST | `/playlists` | Create playlist | Yes |
| GET | `/playlists` | List playlists | Yes |
| GET | `/playlists/:id` | Get playlist details | Yes |
| PATCH | `/playlists/:id` | Update playlist | Yes |
| DELETE | `/playlists/:id` | Delete playlist | Yes |
| POST | `/playlists/:id/videos` | Add video | Yes |
| DELETE | `/playlists/:id/videos/:videoId` | Remove video | Yes |
| POST | `/playlists/import` | Import playlist snapshot | Yes |
| GET | `/playlists/:id/progress` | Get learning progress | Yes |
| PATCH | `/playlists/:id/videos/:videoId/completion` | Set completion status | Yes |

## Database design

| Collection | Purpose | Important fields |
| --- | --- | --- |
| Users | Account and preferences | name, email, password hash, preferences, isActive |
| History | Per-user video progress | user, videoId, progress, duration, isCompleted, lastWatchedAt |
| Playlists | Personal video collections | user, name, description, source, videos |

History records use a compound unique index on user and video ID to prevent duplicate entries for the same user and video.

## Security and privacy

Passwords are hashed with bcrypt. Authentication uses JWTs stored in HTTP-only cookies. Protected endpoints scope personal data to the authenticated user. The backend uses input validation, Helmet, CORS configuration and rate limiting. Production deployments should use HTTPS, restrict allowed origins and review cookie and CSRF protections.

## Deployment

Deploy the backend to Render and configure its environment variables, including the production frontend origin in `CLIENT_URL`. Deploy the frontend to Vercel with the following environment variable:

```env
VITE_API_URL=https://focustube-b4qz.onrender.com/api/v1
```

Set `NODE_ENV=production` on the backend. Cross-site authentication cookies may be restricted by browser privacy settings; a same-site deployment or proxy can help address this.

## Limitations

- Playback depends on YouTube availability and embedding permissions.
- Imported playlists are snapshots rather than automatically synchronized copies.
- Video metadata may be unavailable for restricted or private content.
- Fullscreen, orientation locking and wake lock depend on browser support.
- Saved playback progress is not a measurement of actual study time.

## Future improvements

- Study-time analytics and optional leaderboards.
- Learning goals and reminders.
- Improved playlist synchronization and metadata handling.
- Automated tests and CI/CD workflows.
- Progressive Web App support.

## Contributing

Fork the repository, create a feature branch, make and test your changes, and submit a pull request with a clear description.

## Developer

**Gulzar Hussain** — B.Tech Computer Science and Engineering (AI & ML), Haldia Institute of Technology.

- [GitHub](https://github.com/Gulzar-OP)
- [Portfolio](https://portfolio-zeta-eosin-38.vercel.app)

## Acknowledgements

Built using the MERN stack and the official YouTube embedded player. YouTube is a third-party service; FocusTube is an independent project and is not affiliated with YouTube or Google.

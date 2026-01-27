# Contributing / Setup Guide

This project consists of a React frontend and a Node.js/Express backend. It integrates with Google Tasks and Google Calendar.

## Prerequisites

- Node.js (v14 or higher)
- NPM

## Google Cloud Setup

1. Go to the [Google Cloud Console](https://console.cloud.google.com/).
2. Create a new project.
3. Enable the following APIs:
   - **Google Tasks API**
   - **Google Calendar API**
4. Go to **APIs & Services > Credentials**.
5. Click **Create Credentials** -> **OAuth client ID**.
6. Select **Web application**.
7. Set **Authorized redirect URIs** to `http://localhost:5000/auth/google/callback`.
8. Note down the `Client ID` and `Client Secret`.

## Backend Setup

1. Navigate to the `backend` directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the `backend` directory with the following content:
   ```env
   PORT=5000
   GOOGLE_CLIENT_ID=your_client_id_here
   GOOGLE_CLIENT_SECRET=your_client_secret_here
   REDIRECT_URI=http://localhost:5000/auth/google/callback
   FRONTEND_URL=http://localhost:5173
   ```
4. Start the server:
   ```bash
   npm start
   ```

## Frontend Setup

1. Navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the `frontend` directory:
   ```env
   VITE_API_URL=http://localhost:5000
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
   The application will be running at `http://localhost:5173`.

## How to Run the Scheduler

The scheduler is a background script that reads your tasks and blocks out time on your calendar.

To run it manually:

```bash
cd backend
npm run schedule
```

**Note**: You must be logged in via the Frontend first so that the backend has your access tokens stored in `tokens.json`.

## Development

- **Frontend**: React, Vite, TanStack Query. Source in `frontend/src`.
- **Backend**: Express, Node.js. Source in `backend`. `scheduler.js` contains the logic for calendar blocking.

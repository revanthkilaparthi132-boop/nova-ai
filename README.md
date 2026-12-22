# Nova Hackathon Project — separated frontend and backend

## Requirements
- Node.js 18 or newer
- Two terminals

## 1. Start backend
```bash
cd backend
npm install
npm start
```
Backend: http://localhost:3000

## 2. Start frontend (second terminal)
```bash
cd frontend
npm install
npm run dev
```
Open/copy this URL into Chrome:
http://localhost:5173

## What changed
- Language selection is the first screen (English, Telugu, Hindi, Tamil, Kannada).
- Account creation asks only for name and phone number; email is removed from this new entry flow.
- Successful registration calls the backend API and then reveals the existing Nova dashboard.
- The supplied original Nova dashboard HTML/CSS/JavaScript is preserved in `frontend/index.html`.

## Important limitations
- The five-language translations currently cover the language-selection/account screens. The original 5,000-line dashboard UI is still primarily English; translating every dashboard label, health-check message, voice response, and settings screen requires a complete translation dictionary and is a separate next pass.
- This demo stores account records in `backend/data/users.json`. A phone number is not verified just because it was entered. For real users, add OTP verification (SMS provider), secure sessions, HTTPS, database storage, rate limiting, and privacy/security review before deployment.
- `localhost` works only on your computer. To share the website publicly, deploy the frontend and backend to hosting and configure the API URL.

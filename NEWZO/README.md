# AI Pulse - Real-time AI News Application

AI Pulse is a full-stack application that delivers personalized, real-time updates on the latest AI model releases, tools, and industry advancements.

## Features

- Real-time AI news feed with personalized content
- Topic filtering by AI fields (AI, ML, Deep Learning, Cybersecurity, etc.)
- Detailed article views with AI-generated content
- User authentication with email/password and social login
- OTP verification for secure sign-up
- Bookmarking functionality
- Usage limits for AI content generation
- Mobile-optimized UI

## Tech Stack

### Frontend
- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- shadcn/ui components
- Puter.js for AI content generation

### Backend
- Python FastAPI for authentication and OTP
- SQLite for data storage
- NextAuth.js for social authentication
- SMTP for email delivery

## Setup Instructions

### Prerequisites
- Node.js 18+
- Python 3.8+
- SMTP server access (for OTP emails)

### Environment Variables

Create a `.env.local` file in the root directory with the following variables:

\`\`\`
# NextAuth
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-nextauth-secret

# Google OAuth
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret

# Backend API
NEXT_PUBLIC_API_URL=http://localhost:8000

# Email (for Python backend)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
\`\`\`

### Installation

1. Install frontend dependencies:
\`\`\`bash
npm install
\`\`\`

2. Install backend dependencies:
\`\`\`bash
cd backend
pip install -r requirements.txt
\`\`\`

### Running the Application

1. Start the Python backend:
\`\`\`bash
cd backend
python backend.py
\`\`\`

2. Start the Next.js frontend:
\`\`\`bash
npm run dev
\`\`\`

3. Open your browser and navigate to `http://localhost:3000`

## Deployment

### Frontend
The frontend can be deployed to Vercel:
\`\`\`bash
vercel
\`\`\`

### Backend
The Python backend can be deployed to any platform that supports Python applications, such as:
- Heroku
- Google Cloud Run
- AWS Lambda
- Digital Ocean App Platform

Make sure to update the `NEXT_PUBLIC_API_URL` environment variable to point to your deployed backend URL.

## License
MIT

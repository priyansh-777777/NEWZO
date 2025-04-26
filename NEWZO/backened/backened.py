from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr
from typing import Optional
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import random
import string
import os
import jwt
import datetime
import hashlib
import sqlite3
from contextlib import contextmanager

app = FastAPI()

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, replace with your frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Database setup
DB_PATH = "aipulse.db"

def init_db():
    with sqlite3.connect(DB_PATH) as conn:
        cursor = conn.cursor()
        cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            name TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
        ''')
        
        cursor.execute('''
        CREATE TABLE IF NOT EXISTS otps (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT NOT NULL,
            otp TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            expires_at TIMESTAMP NOT NULL
        )
        ''')
        conn.commit()

@contextmanager
def get_db():
    conn = sqlite3.connect(DB_PATH)
    try:
        yield conn
    finally:
        conn.close()

# Initialize database on startup
@app.on_event("startup")
async def startup_event():
    init_db()

# Email configuration
EMAIL_HOST = os.getenv("EMAIL_HOST", "smtp.gmail.com")
EMAIL_PORT = int(os.getenv("EMAIL_PORT", "587"))
EMAIL_USER = os.getenv("EMAIL_USER", "your-email@gmail.com")
EMAIL_PASSWORD = os.getenv("EMAIL_PASSWORD", "your-app-password")

# JWT configuration
JWT_SECRET = os.getenv("JWT_SECRET", "your-secret-key")
JWT_ALGORITHM = "HS256"
JWT_EXPIRATION = 24 * 60 * 60  # 24 hours

# Models
class UserCreate(BaseModel):
    email: EmailStr
    password: str
    name: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class OTPRequest(BaseModel):
    email: EmailStr

class OTPVerify(BaseModel):
    email: EmailStr
    otp: str

# Helper functions
def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode()).hexdigest()

def generate_otp() -> str:
    return ''.join(random.choices(string.digits, k=6))

def send_email(to_email: str, subject: str, body: str) -> bool:
    try:
        msg = MIMEMultipart()
        msg['From'] = EMAIL_USER
        msg['To'] = to_email
        msg['Subject'] = subject
        
        msg.attach(MIMEText(body, 'html'))
        
        server = smtplib.SMTP(EMAIL_HOST, EMAIL_PORT)
        server.starttls()
        server.login(EMAIL_USER, EMAIL_PASSWORD)
        server.send_message(msg)
        server.quit()
        return True
    except Exception as e:
        print(f"Error sending email: {e}")
        return False

def create_jwt_token(user_id: int) -> str:
    payload = {
        "user_id": user_id,
        "exp": datetime.datetime.utcnow() + datetime.timedelta(seconds=JWT_EXPIRATION)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

def verify_jwt_token(token: str) -> Optional[dict]:
    try:
        return jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
    except:
        return None

# Routes
@app.post("/auth/register")
async def register(user: UserCreate):
    hashed_password = hash_password(user.password)
    
    with get_db() as conn:
        cursor = conn.cursor()
        try:
            cursor.execute(
                "INSERT INTO users (email, password, name) VALUES (?, ?, ?)",
                (user.email, hashed_password, user.name)
            )
            conn.commit()
            return {"message": "User registered successfully"}
        except sqlite3.IntegrityError:
            raise HTTPException(status_code=400, detail="Email already registered")

@app.post("/auth/login")
async def login(user: UserLogin):
    hashed_password = hash_password(user.password)
    
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute(
            "SELECT id, email, name FROM users WHERE email = ? AND password = ?",
            (user.email, hashed_password)
        )
        result = cursor.fetchone()
        
        if not result:
            raise HTTPException(status_code=401, detail="Invalid credentials")
        
        user_id, email, name = result
        token = create_jwt_token(user_id)
        
        return {
            "id": user_id,
            "email": email,
            "name": name,
            "token": token
        }

@app.post("/auth/otp/send")
async def send_otp(request: OTPRequest):
    otp = generate_otp()
    expires_at = datetime.datetime.utcnow() + datetime.timedelta(minutes=10)
    
    with get_db() as conn:
        cursor = conn.cursor()
        # Delete any existing OTPs for this email
        cursor.execute("DELETE FROM otps WHERE email = ?", (request.email,))
        
        # Insert new OTP
        cursor.execute(
            "INSERT INTO otps (email, otp, expires_at) VALUES (?, ?, ?)",
            (request.email, otp, expires_at.isoformat())
        )
        conn.commit()
    
    # Send OTP via email
    subject = "Your AI Pulse Verification Code"
    body = f"""
    <html>
    <body>
        <h2>AI Pulse Verification Code</h2>
        <p>Your verification code is: <strong>{otp}</strong></p>
        <p>This code will expire in 10 minutes.</p>
        <p>If you didn't request this code, please ignore this email.</p>
    </body>
    </html>
    """
    
    if not send_email(request.email, subject, body):
        raise HTTPException(status_code=500, detail="Failed to send OTP email")
    
    return {"message": "OTP sent successfully"}

@app.post("/auth/otp/verify")
async def verify_otp(request: OTPVerify):
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute(
            "SELECT otp, expires_at FROM otps WHERE email = ? ORDER BY created_at DESC LIMIT 1",
            (request.email,)
        )
        result = cursor.fetchone()
        
        if not result:
            raise HTTPException(status_code=400, detail="No OTP found for this email")
        
        stored_otp, expires_at = result
        expires_at = datetime.datetime.fromisoformat(expires_at)
        
        if datetime.datetime.utcnow() > expires_at:
            raise HTTPException(status_code=400, detail="OTP has expired")
        
        if request.otp != stored_otp:
            raise HTTPException(status_code=400, detail="Invalid OTP")
        
        # Delete the used OTP
        cursor.execute("DELETE FROM otps WHERE email = ?", (request.email,))
        conn.commit()
        
        return {"message": "OTP verified successfully"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

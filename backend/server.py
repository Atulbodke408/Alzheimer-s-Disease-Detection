from fastapi import FastAPI, APIRouter, HTTPException, UploadFile, File, Depends, Header
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import bcrypt
import jwt
# from emergentintegrations.llm.chat import LlmChat, UserMessage
import base64
from ml_model import ml_model

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Secret
JWT_SECRET = os.environ.get('JWT_SECRET', 'mindcare-ai-secret-key-change-in-production')
JWT_ALGORITHM = 'HS256'

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Define Models
class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: EmailStr
    name: str
    password_hash: Optional[str] = None
    role: str = "patient"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserCreate(BaseModel):
    email: EmailStr
    name: str
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Scan(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    image_data: str  # Base64 encoded
    prediction: Optional[str] = None
    confidence: Optional[float] = None
    all_probabilities: Optional[dict] = None
    status: str = "pending"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ChatMessage(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    session_id: str
    role: str  # user or assistant
    content: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ChatMessageCreate(BaseModel):
    message: str
    session_id: Optional[str] = None

class Hospital(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    address: str
    phone: str
    specialties: List[str]
    rating: float
    image_url: Optional[str] = None

class Appointment(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    hospital_id: str
    date: str
    time: str
    status: str = "scheduled"
    notes: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class AppointmentCreate(BaseModel):
    hospital_id: str
    date: str
    time: str
    notes: Optional[str] = None

class AppointmentUpdate(BaseModel):
    status: Optional[str] = None
    notes: Optional[str] = None

# Helper Functions
def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, password_hash: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), password_hash.encode('utf-8'))

def create_token(user_id: str, email: str) -> str:
    payload = {
        'user_id': user_id,
        'email': email,
        'exp': datetime.now(timezone.utc) + timedelta(days=7)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

async def get_current_user(authorization: Optional[str] = Header(None)):
    if not authorization or not authorization.startswith('Bearer '):
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    token = authorization.split('Bearer ')[1]
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user = await db.users.find_one({"id": payload['user_id']}, {"_id": 0})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        return User(**user)
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

# Authentication Routes
@api_router.post("/auth/register")
async def register(user_data: UserCreate):
    # Check if user exists
    existing_user = await db.users.find_one({"email": user_data.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Create user
    user = User(
        email=user_data.email,
        name=user_data.name,
        password_hash=hash_password(user_data.password)
    )
    
    doc = user.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.users.insert_one(doc)
    
    # Create token
    token = create_token(user.id, user.email)
    
    return {
        "token": token,
        "user": {
            "id": user.id,
            "email": user.email,
            "name": user.name,
            "role": user.role
        }
    }

@api_router.post("/auth/login")
async def login(credentials: UserLogin):
    user = await db.users.find_one({"email": credentials.email}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if not verify_password(credentials.password, user['password_hash']):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_token(user['id'], user['email'])
    
    return {
        "token": token,
        "user": {
            "id": user['id'],
            "email": user['email'],
            "name": user['name'],
            "role": user['role']
        }
    }

@api_router.get("/auth/me")
async def get_me(current_user: User = Depends(get_current_user)):
    return {
        "id": current_user.id,
        "email": current_user.email,
        "name": current_user.name,
        "role": current_user.role
    }

# Scan Routes
@api_router.post("/scan/upload")
async def upload_scan(file: UploadFile = File(...), current_user: User = Depends(get_current_user)):
    # Read file bytes
    file_bytes = await file.read()
    
    # Convert to base64
    image_base64 = base64.b64encode(file_bytes).decode('utf-8')
    
    # Create scan record
    scan = Scan(
        user_id=current_user.id,
        image_data=image_base64,
        status="processing"
    )
    
    # Get ML prediction
    prediction_result = ml_model.predict(file_bytes)
    
    if prediction_result['status'] == 'success':
        scan.prediction = prediction_result['prediction']
        scan.confidence = prediction_result['confidence']
        scan.all_probabilities = prediction_result['all_probabilities']
        scan.status = "completed"
    else:
        scan.status = "failed"
    
    # Save to database
    doc = scan.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.scans.insert_one(doc)
    
    return scan

@api_router.get("/scan/history")
async def get_scan_history(current_user: User = Depends(get_current_user)):
    scans = await db.scans.find(
        {"user_id": current_user.id},
        {"_id": 0}
    ).sort("created_at", -1).to_list(100)
    
    for scan in scans:
        if isinstance(scan.get('created_at'), str):
            scan['created_at'] = datetime.fromisoformat(scan['created_at'])
    
    return scans

@api_router.get("/scan/{scan_id}")
async def get_scan_details(scan_id: str, current_user: User = Depends(get_current_user)):
    scan = await db.scans.find_one({"id": scan_id, "user_id": current_user.id}, {"_id": 0})
    if not scan:
        raise HTTPException(status_code=404, detail="Scan not found")
    
    if isinstance(scan.get('created_at'), str):
        scan['created_at'] = datetime.fromisoformat(scan['created_at'])
    
    return scan

# Chatbot Routes
@api_router.post("/chat/message")
async def send_chat_message(
    message_data: ChatMessageCreate,
    current_user: User = Depends(get_current_user)
):
    session_id = message_data.session_id or str(uuid.uuid4())
    
    # Save user message
    user_message = ChatMessage(
        user_id=current_user.id,
        session_id=session_id,
        role="user",
        content=message_data.message
    )
    
    doc = user_message.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    await db.chat_messages.insert_one(doc)
    
    # Get chat history for context
    chat_history = await db.chat_messages.find(
        {"user_id": current_user.id, "session_id": session_id},
        {"_id": 0}
    ).sort("timestamp", -1).limit(10).to_list(10)
    
    # Initialize LLM Chat
    system_message = """You are a compassionate AI medical assistant specializing in Alzheimer's disease. 
    Your role is to provide information, support, and guidance about Alzheimer's disease, brain health, 
    and cognitive wellness. Always be empathetic, clear, and supportive. If asked about medical diagnosis 
    or treatment, remind users to consult with healthcare professionals."""
    
    chat = LlmChat(
        api_key=os.environ['EMERGENT_LLM_KEY'],
        session_id=session_id,
        system_message=system_message
    ).with_model("openai", "gpt-4o")
    
    # Send message and get response
    user_msg = UserMessage(text=message_data.message)
    response = await chat.send_message(user_msg)
    
    # Save assistant response
    assistant_message = ChatMessage(
        user_id=current_user.id,
        session_id=session_id,
        role="assistant",
        content=response
    )
    
    doc = assistant_message.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    await db.chat_messages.insert_one(doc)
    
    return {
        "message": response,
        "session_id": session_id
    }

@api_router.get("/chat/history")
async def get_chat_history(
    session_id: Optional[str] = None,
    current_user: User = Depends(get_current_user)
):
    query = {"user_id": current_user.id}
    if session_id:
        query["session_id"] = session_id
    
    messages = await db.chat_messages.find(
        query,
        {"_id": 0}
    ).sort("timestamp", 1).to_list(1000)
    
    for msg in messages:
        if isinstance(msg.get('timestamp'), str):
            msg['timestamp'] = datetime.fromisoformat(msg['timestamp'])
    
    return messages

@api_router.delete("/chat/clear")
async def clear_chat_history(
    session_id: Optional[str] = None,
    current_user: User = Depends(get_current_user)
):
    query = {"user_id": current_user.id}
    if session_id:
        query["session_id"] = session_id
    
    result = await db.chat_messages.delete_many(query)
    return {"deleted_count": result.deleted_count}

# Hospital Routes
@api_router.get("/hospitals")
async def get_hospitals(current_user: User = Depends(get_current_user)):
    hospitals = await db.hospitals.find({}, {"_id": 0}).to_list(100)
    return hospitals

@api_router.get("/hospitals/{hospital_id}")
async def get_hospital_details(hospital_id: str, current_user: User = Depends(get_current_user)):
    hospital = await db.hospitals.find_one({"id": hospital_id}, {"_id": 0})
    if not hospital:
        raise HTTPException(status_code=404, detail="Hospital not found")
    return hospital

# Appointment Routes
@api_router.post("/appointments")
async def create_appointment(
    appointment_data: AppointmentCreate,
    current_user: User = Depends(get_current_user)
):
    appointment = Appointment(
        user_id=current_user.id,
        hospital_id=appointment_data.hospital_id,
        date=appointment_data.date,
        time=appointment_data.time,
        notes=appointment_data.notes
    )
    
    doc = appointment.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.appointments.insert_one(doc)
    
    return appointment

@api_router.get("/appointments")
async def get_appointments(current_user: User = Depends(get_current_user)):
    appointments = await db.appointments.find(
        {"user_id": current_user.id},
        {"_id": 0}
    ).sort("date", -1).to_list(100)
    
    # Populate hospital details
    for appointment in appointments:
        if isinstance(appointment.get('created_at'), str):
            appointment['created_at'] = datetime.fromisoformat(appointment['created_at'])
        
        hospital = await db.hospitals.find_one({"id": appointment['hospital_id']}, {"_id": 0})
        if hospital:
            appointment['hospital'] = hospital
    
    return appointments

@api_router.patch("/appointments/{appointment_id}")
async def update_appointment(
    appointment_id: str,
    update_data: AppointmentUpdate,
    current_user: User = Depends(get_current_user)
):
    update_dict = {k: v for k, v in update_data.model_dump().items() if v is not None}
    
    result = await db.appointments.update_one(
        {"id": appointment_id, "user_id": current_user.id},
        {"$set": update_dict}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Appointment not found")
    
    appointment = await db.appointments.find_one({"id": appointment_id}, {"_id": 0})
    return appointment

# Initialize sample hospitals
@app.on_event("startup")
async def startup_event():
    # Check if hospitals exist
    count = await db.hospitals.count_documents({})
    if count == 0:
        sample_hospitals = [
            {
                "id": str(uuid.uuid4()),
                "name": "NeuroHealth Medical Center",
                "address": "123 Brain Street, Medical District, CA 90210",
                "phone": "+1 (555) 123-4567",
                "specialties": ["Neurology", "Alzheimer's Care", "Memory Clinic"],
                "rating": 4.8,
                "image_url": "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=400"
            },
            {
                "id": str(uuid.uuid4()),
                "name": "Cognitive Care Hospital",
                "address": "456 Memory Lane, Healthcare Plaza, CA 90211",
                "phone": "+1 (555) 234-5678",
                "specialties": ["Geriatrics", "Cognitive Assessment", "Brain Imaging"],
                "rating": 4.6,
                "image_url": "https://images.unsplash.com/photo-1516549655169-df83a0774514?w=400"
            },
            {
                "id": str(uuid.uuid4()),
                "name": "Mindful Aging Institute",
                "address": "789 Wellness Avenue, Care Center, CA 90212",
                "phone": "+1 (555) 345-6789",
                "specialties": ["Memory Care", "Rehabilitation", "Family Support"],
                "rating": 4.9,
                "image_url": "https://images.unsplash.com/photo-1551076805-e1869033e561?w=400"
            }
        ]
        await db.hospitals.insert_many(sample_hospitals)
        print("Sample hospitals initialized")

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()

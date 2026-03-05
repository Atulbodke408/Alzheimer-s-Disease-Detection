# MindCareAI - Alzheimer's Disease Detection Platform

A comprehensive AI-powered healthcare platform for early Alzheimer's disease detection using machine learning, featuring an intelligent chatbot and hospital integration system.

![MindCareAI](https://img.shields.io/badge/AI-Powered-blue) ![Status](https://img.shields.io/badge/Status-Production%20Ready-success) ![License](https://img.shields.io/badge/License-MIT-green)

## 🌟 Features

### 🧠 AI-Powered Scan Analysis
- **Pre-trained VGG16 CNN Model** for accurate Alzheimer's detection
- **4-Stage Classification**: Non Demented, Very Mild Demented, Mild Demented, Moderate Demented
- **Real-time Image Upload** with drag-and-drop functionality
- **Detailed Probability Analysis** with confidence scores
- **Visual Results Dashboard** with progress bars and charts

### 💬 AI Medical Chatbot
- **OpenAI GPT-4o Integration** for intelligent medical assistance
- **24/7 Support** for Alzheimer's-related questions
- **Persistent Chat History** with session management
- **Compassionate Responses** tailored for healthcare

### 🏥 Hospital Integration
- **Specialized Care Centers** directory
- **Hospital Listings** with ratings, addresses, and specialties
- **Direct Appointment Booking** system
- **Appointment Management** with status tracking

### 👤 Complete User Management
- **Secure Authentication** with JWT tokens
- **User Registration & Login**
- **Protected Routes** for data privacy
- **Personalized Dashboard**

## 🛠️ Tech Stack

### Backend
- **FastAPI** - Modern Python web framework
- **MongoDB** - NoSQL database
- **TensorFlow/Keras** - ML model (VGG16)
- **emergentintegrations** - LLM integration library
- **JWT** - Secure authentication
- **BCrypt** - Password hashing

### Frontend
- **React 19** - UI framework
- **Shadcn UI** - Component library
- **Tailwind CSS** - Styling
- **Axios** - HTTP client
- **React Router** - Navigation
- **Sonner** - Toast notifications

### Machine Learning
- **VGG16** - Pre-trained convolutional neural network
- **TensorFlow 2.20** - ML framework
- **Pillow** - Image processing

## 📋 Prerequisites

- Python 3.11+
- Node.js 18+
- MongoDB (local or Atlas)
- Yarn package manager

## 🚀 Installation

### 1. Clone the Repository
```bash
git clone https://github.com/YOUR_USERNAME/mindcareai.git
cd mindcareai
```

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment variables
cp .env.example .env
# Edit .env and add your configurations:
# - MONGO_URL
# - DB_NAME
# - EMERGENT_LLM_KEY (or your own OpenAI key)
```

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
yarn install

# Configure environment variables
cp .env.example .env
# Edit .env and set:
# - REACT_APP_BACKEND_URL=http://localhost:8001
```

### 4. Database Setup

**Option A: Local MongoDB**
```bash
# Install MongoDB
# Ubuntu/Debian:
sudo apt-get install mongodb

# macOS:
brew install mongodb-community

# Start MongoDB
mongod --dbpath /path/to/data/directory
```

**Option B: MongoDB Atlas (Cloud)**
1. Create account at https://www.mongodb.com/cloud/atlas
2. Create a cluster
3. Get connection string
4. Update MONGO_URL in backend/.env

## ▶️ Running the Application

### Start Backend
```bash
cd backend
source venv/bin/activate  # On Windows: venv\Scripts\activate
uvicorn server:app --reload --host 0.0.0.0 --port 8001
```

Backend will run at: http://localhost:8001

### Start Frontend
```bash
cd frontend
yarn start
```

Frontend will run at: http://localhost:3000

## 🔑 Environment Variables

### Backend (.env)
```env
MONGO_URL=mongodb://localhost:27017
DB_NAME=mindcare_ai_db
CORS_ORIGINS=*
EMERGENT_LLM_KEY=your-key-here
JWT_SECRET=your-secret-key-here
```

### Frontend (.env)
```env
REACT_APP_BACKEND_URL=http://localhost:8001
```

## 📁 Project Structure

```
mindcareai/
├── backend/
│   ├── server.py              # Main FastAPI application
│   ├── ml_model.py            # VGG16 model implementation
│   ├── requirements.txt       # Python dependencies
│   └── .env                   # Environment variables
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── App.js            # Main app component
│   │   ├── App.css           # Global styles
│   │   ├── pages/            # Page components
│   │   │   ├── Landing.js
│   │   │   ├── Auth.js
│   │   │   ├── Dashboard.js
│   │   │   ├── ScanUpload.js
│   │   │   ├── ScanResults.js
│   │   │   ├── Chatbot.js
│   │   │   ├── Hospitals.js
│   │   │   └── Appointments.js
│   │   └── components/
│   │       └── ui/           # Shadcn UI components
│   ├── package.json
│   ├── tailwind.config.js
│   └── .env
└── README.md
```

## 🧪 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Scan Analysis
- `POST /api/scan/upload` - Upload brain scan
- `GET /api/scan/history` - Get scan history
- `GET /api/scan/{id}` - Get scan details

### Chatbot
- `POST /api/chat/message` - Send message to AI
- `GET /api/chat/history` - Get chat history
- `DELETE /api/chat/clear` - Clear chat history

### Hospitals
- `GET /api/hospitals` - List all hospitals
- `GET /api/hospitals/{id}` - Get hospital details

### Appointments
- `POST /api/appointments` - Book appointment
- `GET /api/appointments` - Get user appointments
- `PATCH /api/appointments/{id}` - Update appointment

## 🎨 Design System

### Color Palette
- **Primary**: Blue (#2563EB) to Indigo (#4F46E5) gradients
- **Background**: Sky Blue (#F0F9FF) to Indigo (#EEF2FF)
- **Accent**: Various soft gradients for feature cards

### Typography
- **Headings**: Space Grotesk (400-700)
- **Body**: Inter (300-700)

## 🔒 Security Features

- JWT-based authentication
- Password hashing with BCrypt
- Protected API routes
- CORS configuration
- Input validation
- Secure file uploads

## 📊 Machine Learning Model

### VGG16 Architecture
- **Input**: 176x176x3 RGB brain scan images
- **Base Model**: Pre-trained VGG16 on ImageNet
- **Custom Layers**: 
  - GlobalAveragePooling2D
  - Dense (256, ReLU)
  - Dropout (0.5)
  - Dense (128, ReLU)
  - Dropout (0.3)
  - Dense (4, Softmax)

### Classification Categories
1. Non Demented
2. Very Mild Demented
3. Mild Demented
4. Moderate Demented

## ⚠️ Medical Disclaimer

This AI-powered analysis is for informational purposes only and should not replace professional medical advice. Always consult with qualified healthcare professionals for diagnosis and treatment decisions.

## 📝 License

MIT License - feel free to use this project for personal or commercial purposes.

---

**Built with ❤️ for better healthcare**

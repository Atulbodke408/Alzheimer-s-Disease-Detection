# GitHub Setup Guide for MindCareAI

## Quick Setup (Recommended)

### Step 1: Create GitHub Repository
1. Go to https://github.com/new
2. Repository name: `mindcareai`
3. Description: "AI-powered Alzheimer's disease detection platform with ML, chatbot, and hospital integration"
4. Set to **Public** or **Private** (your choice)
5. **Do NOT** initialize with README, .gitignore, or license
6. Click "Create repository"

### Step 2: Push Your Code

```bash
cd /app

# Initialize git (if not already done)
git init

# Add all files
git add .

# Create .gitignore
cat > .gitignore << 'EOF'
# Dependencies
node_modules/
venv/
.venv/
__pycache__/

# Environment variables
.env
.env.local

# Build outputs
build/
dist/
*.pyc

# IDE
.vscode/
.idea/
*.swp
*.swo

# OS
.DS_Store
Thumbs.db

# Logs
*.log
logs/

# Database
*.db
*.sqlite

# ML Models (if large)
# *.h5
# *.pkl
EOF

# Commit
git commit -m "Initial commit: MindCareAI - Alzheimer's Detection Platform

Features:
- AI-powered brain scan analysis with VGG16 CNN
- OpenAI GPT-4o medical chatbot
- Hospital integration with appointment booking
- JWT authentication and user management
- MongoDB database with FastAPI backend
- React frontend with Shadcn UI components"

# Add your GitHub repository as remote
git remote add origin https://github.com/YOUR_USERNAME/mindcareai.git

# Push to GitHub
git branch -M main
git push -u origin main
```

### Step 3: Add Repository Secrets (for CI/CD)

If you plan to use GitHub Actions, add these secrets:
1. Go to repository Settings → Secrets and variables → Actions
2. Add the following secrets:
   - `MONGO_URL`
   - `EMERGENT_LLM_KEY` (or `OPENAI_API_KEY`)
   - `JWT_SECRET`

## Alternative: Download and Upload Manually

### Option 1: Download ZIP and Upload to GitHub

1. **Download the ZIP file** from your workspace:
   - File location: `/app/mindcareai-complete.zip`
   - Size: ~291KB

2. **Create a new repository on GitHub** (as described above)

3. **Upload via GitHub Web Interface:**
   - Go to your repository
   - Click "Add file" → "Upload files"
   - Drag and drop the extracted files
   - Commit changes

### Option 2: Use GitHub Desktop

1. Download **GitHub Desktop** from https://desktop.github.com/
2. Clone your empty repository
3. Extract the ZIP file into the cloned folder
4. Commit and push via GitHub Desktop

## Project Repository Structure

```
mindcareai/
├── .gitignore
├── README.md
├── GITHUB_SETUP.md
├── backend/
│   ├── server.py
│   ├── ml_model.py
│   ├── requirements.txt
│   └── .env.example        # Create this (template without secrets)
└── frontend/
    ├── src/
    ├── public/
    ├── package.json
    └── .env.example        # Create this (template without secrets)
```

## Create .env.example Files

For security, never commit actual .env files. Create templates:

**backend/.env.example:**
```env
MONGO_URL=mongodb://localhost:27017
DB_NAME=mindcare_ai_db
CORS_ORIGINS=*
EMERGENT_LLM_KEY=your-emergent-key-here-or-openai-key
JWT_SECRET=your-secret-key-change-in-production
```

**frontend/.env.example:**
```env
REACT_APP_BACKEND_URL=http://localhost:8001
WDS_SOCKET_PORT=443
REACT_APP_ENABLE_VISUAL_EDITS=true
ENABLE_HEALTH_CHECK=false
```

## Add GitHub Actions (Optional CI/CD)

Create `.github/workflows/test.yml`:

```yaml
name: Tests

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  backend-tests:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Set up Python
      uses: actions/setup-python@v4
      with:
        python-version: '3.11'
    
    - name: Install dependencies
      run: |
        cd backend
        pip install -r requirements.txt
    
    - name: Run tests
      run: |
        cd backend
        pytest

  frontend-tests:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Set up Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
    
    - name: Install dependencies
      run: |
        cd frontend
        yarn install
    
    - name: Build
      run: |
        cd frontend
        yarn build
```

## Update README Badges

Add repository-specific badges to your README.md:

```markdown
![GitHub stars](https://img.shields.io/github/stars/YOUR_USERNAME/mindcareai)
![GitHub forks](https://img.shields.io/github/forks/YOUR_USERNAME/mindcareai)
![GitHub issues](https://img.shields.io/github/issues/YOUR_USERNAME/mindcareai)
![GitHub license](https://img.shields.io/github/license/YOUR_USERNAME/mindcareai)
```

## Share Your Project

Once pushed to GitHub, you can:
- Share the repository link: `https://github.com/YOUR_USERNAME/mindcareai`
- Enable GitHub Pages for documentation
- Add to your portfolio
- Share on social media with hashtags: #AI #Healthcare #MachineLearning #React #FastAPI

## Need Help?

If you encounter issues:
1. Check GitHub documentation: https://docs.github.com
2. Verify git is installed: `git --version`
3. Check your GitHub credentials: `git config --list`
4. Ensure you have repository access rights

---

**Happy Coding! 🚀**

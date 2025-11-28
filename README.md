# Smart Task Analyzer
A lightweight task-prioritization system built using Django REST Framework (backend) and vanilla HTML/CSS/JavaScript (frontend). Users can paste tasks in JSON format or add tasks manually. The system calculates priority scores using deadlines, importance, dependencies, and estimated effort.

## 🚀 Features
### Backend (Django)
- POST /api/tasks/analyze/ → Analyze all tasks
- POST /api/tasks/suggest/ → Recommend Top 3 tasks
- Deadline-aware scoring
- Dependency analysis
- Importance + effort calculation
- Clean JSON responses

### Frontend (HTML/CSS/JS)
- Paste JSON or add single tasks
- Sorting strategy support
- Responsive UI
- Priority color badges
- Beginner-friendly CSS

## 🛠 Tech Stack
**Backend:** Python 3, Django 5, Django REST Framework, django-cors-headers  
**Frontend:** HTML5, CSS3, JavaScript (Fetch API)

## 📂 Project Structure
task-analyzer/
│
├── backend/
│   ├── backend/
│   │   ├── settings.py
│   │   ├── urls.py
│   │   └── __init__.py
│   ├── tasks/
│   │   ├── views.py
│   │   ├── scoring.py
│   │   ├── serializers.py
│   │   ├── urls.py
│   │   └── models.py
│   ├── manage.py
│   └── venv/
│
└── frontend/
    ├── index.html
    ├── styles.css
    └── scripts.js

## 🧪 API Endpoints

### 1) Analyze Tasks
POST http://127.0.0.1:8000/api/tasks/analyze/

Request:
{
  "strategy": "smart",
  "tasks": [
    {
      "id": 1,
      "title": "Fix login bug",
      "due_date": "2025-11-30",
      "estimated_hours": 3,
      "importance": 8,
      "dependencies": []
    }
  ]
}

Response:
{
  "tasks": [
    {
      "id": 1,
      "title": "Fix login bug",
      "score": 21.2,
      "explanation": "Due this week; Importance 8"
    }
  ]
}

### 2) Suggest Top 3 Tasks
POST http://127.0.0.1:8000/api/tasks/suggest/

Response:
{
  "suggestions": [
    {
      "id": 1,
      "title": "Fix login bug",
      "score": 24.2,
      "explanation": "Due soon; Importance 8"
    }
  ]
}

## ⚙️ How To Run

### Backend (Django)
1. Open VS Code Terminal → PowerShell  
2. Run:
cd backend
.\venv\Scripts\Activate.ps1
python manage.py runserver

Server runs at:
http://127.0.0.1:8000

### Frontend (Live Server)
1. Open frontend/index.html  
2. Click “Go Live”  
Frontend opens at:
http://127.0.0.1:5500/frontend/index.html

### API Testing (Thunder Client)
POST → http://127.0.0.1:8000/api/tasks/analyze/  
Body → JSON → Send

## 🔍 Scoring Logic (Summary)
Score depends on:
- Importance (1–10)
- Deadline urgency
- Estimated effort
- Dependencies blocking tasks

Priority color coding:
- High → Red
- Medium → Orange
- Low → Green

## 🏁 Conclusion
Smart Task Analyzer fulfills the assignment requirement of:
- REST API (Analyze + Suggest)
- Custom scoring logic
- Frontend UI + Fetch API integration
- Clean, understandable code

## 👤 Developer
Qayoom Akhtar  
CSE — Chandigarh University  
2025

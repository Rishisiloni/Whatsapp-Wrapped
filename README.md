# WhatsApp Wrapped

A full-stack web application that transforms WhatsApp chat exports into personalized statistics, data-driven insights, participant rankings, and interactive storytelling experiences.

Upload a WhatsApp `.txt` chat export and explore your conversations through analytics and visual summaries.

## Features

- **Chat Parsing:** Extracts timestamps, participants, and messages from WhatsApp text exports.
- **Participant Analytics:** Analyze message counts and individual participation.
- **Activity Analysis:** Explore messaging patterns by hour, weekday, and month.
- **Emoji Analysis:** Discover frequently used emojis and emoji statistics.
- **Personalized Awards:** Generate awards based on participants' messaging behaviour.
- **Interactive Stories:** Present chat statistics through a story-based interface.
- **Advanced Analytics:** Explore additional trends and participant comparisons.

## Tech Stack

### Backend
- Python
- FastAPI
- Pandas
- Pytest

### Frontend
- React
- Vite
- JavaScript
- CSS
- Recharts

## Project Structure

```text
WhatsapWrap/
│
├── backend/
│   ├── app.py
│   ├── parser.py
│   ├── analytics.py
│   ├── insights.py
│   ├── testanalytics.py
│   └── requirements.txt
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── AnalyticsTemp.jsx
│   │   ├── AdvancedAnalytics.css
│   │   ├── StoryView.jsx
│   │   ├── StoryView.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

- Python 3.10 or later
- Node.js and npm

### 1. Clone the repository

```bash
git clone <your-repository-url>
cd WhatsapWrap
```

### 2. Set up the backend

```bash
cd backend

python -m venv .venv
```

Activate the virtual environment.

**Windows PowerShell:**

```powershell
.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
python -m pip install -r requirements.txt
```

Start the backend:

```bash
uvicorn app:app --reload
```

Backend runs at:

`http://127.0.0.1:8000`

Interactive API documentation:

`http://127.0.0.1:8000/docs`

### 3. Set up the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the frontend URL displayed by Vite, usually:

`http://localhost:5173`

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Check API status |
| POST | `/analyze` | Upload and analyze a WhatsApp chat export |

### Analyze Chat

**Endpoint:** `POST /analyze`

**Request:** Multipart form-data containing a `.txt` file with the field name `file`.

**Response:** JSON containing a success status and generated insights.

The API validates uploaded files and returns appropriate errors for unsupported formats, empty files, oversized files, and invalid chat content.

## How It Works

1. The user uploads a WhatsApp `.txt` export through the React frontend.
2. FastAPI receives and validates the uploaded file.
3. The parser extracts message timestamps, senders, and message content.
4. The analytics and insights modules calculate statistics and generate personalized awards.
5. The backend returns the results as JSON.
6. React displays the insights through interactive dashboards and stories.

## Testing

Run the backend tests:

```bash
cd backend
python -m pytest -v testanalytics.py
```

## Supported Input

The application currently supports WhatsApp chat exports in `.txt` format.

Export your conversation from WhatsApp using the **Export Chat** feature and upload the resulting text file.

---

**Note:** Chat exports may contain private conversations. Do not commit personal chat files or sensitive conversation data to the repository.
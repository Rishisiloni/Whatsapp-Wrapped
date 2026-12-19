
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware

import tempfile
import os
import logging

from parser import parse_chat
from insights import generate_insights


# -----------------------------------
# CONFIGURATION
# -----------------------------------

MAX_FILE_SIZE = 10 * 1024 * 1024  # 10 MB

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


# -----------------------------------
# FASTAPI APPLICATION
# -----------------------------------

app = FastAPI(
    title="WhatsApp Wrapped API",
    description="Analyze WhatsApp chat exports and generate insights.",
    version="1.0.0"
)


# -----------------------------------
# CORS
# -----------------------------------

allowed_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

frontend_url = os.getenv("FRONTEND_URL")

if frontend_url:
    allowed_origins.append(frontend_url.rstrip("/"))

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# -----------------------------------
# HEALTH CHECK
# -----------------------------------

@app.get("/")
def home():
    return {
        "success": True,
        "message": "WhatsApp Wrapped API is running"
    }


# -----------------------------------
# CHAT ANALYSIS
# -----------------------------------

@app.post("/analyze")
async def analyze_chat(file: UploadFile = File(...)):

    temp_path = None

    try:

        # 1. Validate filename
        if not file.filename or not file.filename.lower().endswith(".txt"):
            raise HTTPException(
                status_code=400,
                detail="Only .txt WhatsApp exports are supported."
            )

        # 2. Read uploaded file
        content = await file.read()

        # 3. Validate empty file
        if not content:
            raise HTTPException(
                status_code=400,
                detail="Uploaded file is empty."
            )

        # 4. Validate file size
        if len(content) > MAX_FILE_SIZE:
            raise HTTPException(
                status_code=413,
                detail="File size exceeds the 10 MB limit."
            )

        # 5. Validate text encoding
        try:
            content.decode("utf-8-sig")
        except UnicodeDecodeError:
            try:
                content.decode("cp1252")
            except UnicodeDecodeError:
                raise HTTPException(
                    status_code=400,
                    detail="File must contain readable text."
                )

        # 6. Create temporary file
        with tempfile.NamedTemporaryFile(
            delete=False,
            suffix=".txt"
        ) as temp_file:

            temp_file.write(content)
            temp_path = temp_file.name

        # 7. Parse WhatsApp chat
        df = parse_chat(temp_path)

        if df.empty:
            raise HTTPException(
                status_code=400,
                detail="No valid WhatsApp messages found in this file."
            )

        # 8. Generate analytics
        insights = generate_insights(df)

        logger.info(
            "Successfully analyzed %s messages.",
            len(df)
        )

        # 9. Return response
        return {
            "success": True,
            "insights": insights
        }

    except HTTPException:
        raise

    except Exception:
        logger.exception("Chat analysis failed.")

        raise HTTPException(
            status_code=500,
            detail="An unexpected error occurred while analyzing the chat."
        )

    finally:

        # 10. Clean up temporary file
        if temp_path and os.path.exists(temp_path):
            os.remove(temp_path)

        await file.close()

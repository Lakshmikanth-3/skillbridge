import os
import re
import json
import logging
from typing import List, Optional, Any
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import google.generativeai as genai
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

# Setup logging to see what's happening
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class AnalysisRequest(BaseModel):
    skills: List[str]
    degree: str
    jobRole: str
    resumeBase64: Optional[str] = None
    resumeMimeType: Optional[str] = None

@app.post("/api/analyze")
async def analyze_skills(req: AnalysisRequest):
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        logger.error("GEMINI_API_KEY is missing")
        raise HTTPException(status_code=500, detail="Gemini API key not configured on server. Please add GEMINI_API_KEY to your .env file.")

    try:
        genai.configure(api_key=api_key)
        
        # Using Gemini 1.5 Flash
        model = genai.GenerativeModel(
            model_name='gemini-1.5-flash',
            generation_config={"response_mime_type": "application/json"}
        )

        prompt = f"""You are SkillBridge, an AI career counselor. Analyze the student profile.
STUDENT PROFILE:
- Current Skills: {", ".join(req.skills)}
- Degree/Branch: {req.degree}
- Target Job Role: {req.jobRole}
{"- Resume has been uploaded." if req.resumeBase64 else ""}

Return a JSON object with this structure:
{{
  "matchPercent": integer 0-100,
  "strengths": ["list of relevant skills they have"],
  "missingSkills": [
    {{ "skill": "name", "priority": "High|Medium|Low", "reason": "short explanation" }}
  ],
  "roadmap": [
    {{ "title": "week focus", "tasks": ["topic1"], "resources": ["resource name"] }}
  ],
  "courses": [
    {{ "name": "course name", "platform": "Coursera|YouTube|etc", "level": "Beginner|Intermediate|Advanced", "duration": "e.g. 20 hrs", "url": "" }}
  ],
  "projects": [
    {{ "title": "project name", "description": "desc", "skills": ["skill"], "difficulty": "Easy|Medium|Hard" }}
  ],
  "jobInsights": ["market insight"]
}}"""

        # Correct payload structure for Gemini SDK (inline_data)
        parts: List[Any] = [prompt]
        if req.resumeBase64 and req.resumeMimeType:
            parts.insert(0, {
                "inline_data": {
                    "mime_type": req.resumeMimeType,
                    "data": req.resumeBase64
                }
            })

        logger.info(f"Analyzing profile for: {req.jobRole}")
        response = model.generate_content(parts)
        
        if not response.text:
            logger.error("Gemini returned empty response")
            raise Exception("Empty response from AI")

        result = json.loads(response.text)
        logger.info("Analysis complete")
        return result

    except Exception as e:
        logger.exception("Error during analysis")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    # Adding use_reloader=False and workers=1 to make it more stable in some environments
    uvicorn.run(app, host="127.0.0.1", port=8000)

from fastapi import FastAPI, UploadFile, Form, File
from fastapi.middleware.cors import CORSMiddleware
from google import genai
from google.genai import types
import os
from dotenv import load_dotenv
import json
from datetime import datetime

load_dotenv()

app = FastAPI(title="Medicine Scan AI Backend", version="2.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Configure Gemini (new google-genai SDK) ──────────────────────────────────
api_key = os.getenv("GEMINI_API_KEY")
client = None

try:
    if api_key:
        client = genai.Client(api_key=api_key)
        print("Gemini AI client initialized successfully.")
    else:
        print("GEMINI_API_KEY not set in .env - AI features disabled.")
except Exception as e:
    print(f"Failed to initialize Gemini client: {e}")

MODEL = "gemini-2.5-flash"   

# ── Health Check ─────────────────────────────────────────────────────────────
@app.get("/")
def read_root():
    return {"status": "Backend is running", "version": "2.0.0", "model": MODEL}

@app.get("/api/health")
def health_check():
    return {
        "online": client is not None and api_key is not None,
        "api_key_set": api_key is not None,
        "model": MODEL,
    }

# ── Medicine Verify Endpoint ──────────────────────────────────────────────────
@app.post("/api/verify-medicine")
async def verify_medicine(
    image: UploadFile = File(...),
    expected_medicine: str = Form(None),
    patient_name: str = Form(None),
):
    """
    Accepts a medicine strip photo and uses Gemini Vision AI (AIML) to:
    1. Detect medicine name, generic name, dosage, manufacturer
    2. Extract expiry date and determine if expired
    3. Identify composition / active ingredients
    4. Determine clinical use
    5. Verify prescription match
    6. Return chain-of-thought AI reasoning with confidence score
    """
    if not api_key or client is None:
        return _error_response("Gemini API key not configured. Set GEMINI_API_KEY in backend/.env")

    try:
        contents = await image.read()
        mime_type = image.content_type or "image/jpeg"
        if mime_type not in ["image/jpeg", "image/png", "image/webp", "image/gif", "image/heic"]:
            mime_type = "image/jpeg"

        today_str = datetime.now().strftime("%Y-%m-%d")
        patient_ctx = f"The nurse is about to administer this medicine to patient: {patient_name}." if patient_name else ""
        rx_ctx = (
            f"The doctor has prescribed: '{expected_medicine}' for this patient."
            if expected_medicine else
            "No specific medicine has been prescribed (verify as standalone scan)."
        )

        # AIML Best Practice: Chain-of-Thought reasoning prompt for multimodal model
        prompt = f"""
You are a highly accurate AI clinical pharmacist trained to read medicine labels and packaging.
Today's date is: {today_str}.

Context:
- {patient_ctx}
- {rx_ctx}

TASK: Analyze this medicine strip / blister pack / bottle / box image. Extract all visible text and assess safety.

CHAIN-OF-THOUGHT STEPS:
1. Identify brand name, generic/INN name, dosage strength (mg/ml/g).
2. Find the expiry or expiration date (MM/YYYY, EXP:, Use Before, etc.).
3. Compare expiry vs today ({today_str}) — determine if expired.
4. Identify active pharmaceutical ingredient(s) / composition.
5. Determine clinical use — what disease or symptom does this medicine treat?
6. Check if the scanned medicine matches the prescribed medicine (same generic or brand equivalent). If no prescription given, set prescribedForPatient=true.
7. Determine overall safety (not expired + readable label + no damage visible).
8. Assign confidence score based on image clarity and readable text.

Return ONLY a valid JSON object — no markdown, no code fences:
{{
  "name": "Brand Name + Dosage (e.g. Amoxicillin 500mg Capsules)",
  "genericName": "INN generic name (e.g. Amoxicillin Trihydrate)",
  "manufacturer": "Manufacturer name if visible, else Not visible",
  "expiry": "Expiry date exactly as on label (e.g. 08/2027), else Not visible",
  "isExpired": false,
  "composition": "Active ingredient(s) and strength",
  "dosageInstructions": "Dosage from label, else See prescription",
  "batchNumber": "Batch/Lot number if visible, else Not visible",
  "useOfMedicine": "Clinical purpose in simple terms (e.g. Antibiotic — treats bacterial infections)",
  "safe": true,
  "prescribedForPatient": true,
  "confidenceScore": 90,
  "reasoning": "Step-by-step: 1) Name detected as... 2) Expiry shows... 3) Not expired because... 4) Composition is... 5) Clinical use: ... 6) Prescription match: Yes/No because..."
}}

RULES:
- "safe" = true ONLY if medicine is NOT expired AND label is readable AND no visible damage
- "isExpired" = true if expiry date is before {today_str}
- If image is blurry/dark, still return best guess with low confidenceScore (< 40)
- DO NOT include any text outside the JSON object
"""

        # Call Gemini with new SDK
        response = client.models.generate_content(
            model=MODEL,
            contents=[
                types.Part.from_bytes(data=contents, mime_type=mime_type),
                prompt,
            ],
        )

        raw_text = response.text.strip()

        # Strip markdown code fences if present
        if "```" in raw_text:
            parts = raw_text.split("```")
            for part in parts:
                part = part.strip()
                if part.startswith("json"):
                    part = part[4:].strip()
                if part.startswith("{"):
                    raw_text = part
                    break

        result = json.loads(raw_text)

        # Ensure all required fields exist
        result.setdefault("name", "Unknown Medicine")
        result.setdefault("genericName", "Unknown")
        result.setdefault("manufacturer", "Not visible")
        result.setdefault("expiry", "Not visible")
        result.setdefault("isExpired", False)
        result.setdefault("composition", "Not visible")
        result.setdefault("dosageInstructions", "See prescription")
        result.setdefault("batchNumber", "Not visible")
        result.setdefault("useOfMedicine", "Unknown")
        result.setdefault("safe", False)
        result.setdefault("prescribedForPatient", True)
        result.setdefault("confidenceScore", 50)
        result.setdefault("reasoning", "AI analysis complete.")
        result["error"] = False

        return result

    except json.JSONDecodeError as je:
        raw = response.text[:300] if 'response' in dir() else 'No response'
        return _error_response(f"AI returned unparseable response: {je}. Raw: {raw}")
    except Exception as e:
        return _error_response(str(e))


def _error_response(msg: str) -> dict:
    return {
        "error": True,
        "errorMessage": msg,
        "name": "Error",
        "genericName": "N/A",
        "manufacturer": "N/A",
        "expiry": "N/A",
        "isExpired": False,
        "composition": "N/A",
        "dosageInstructions": "N/A",
        "batchNumber": "N/A",
        "useOfMedicine": "N/A",
        "safe": False,
        "prescribedForPatient": False,
        "confidenceScore": 0,
    }

# ── AI Assistant Endpoints ───────────────────────────────────────────────────

from pydantic import BaseModel
from typing import Dict, Any

class PatientAnalyzeRequest(BaseModel):
    patient: Dict[str, Any]
    role: str = "nurse"

class ChatAnalyzeRequest(BaseModel):
    message: str
    patient: Dict[str, Any]
    role: str = "family"

@app.post("/api/analyze/patient")
async def analyze_patient(req: PatientAnalyzeRequest):
    if not api_key or client is None:
        return {"error": True, "message": "AI is currently offline.", "analysis": "AI is offline."}

    try:
        patient = req.patient
        vitals = patient.get("vitals", {})
        
        prompt = f"""
        You are an expert AI clinical assistant. Review the following patient data and provide a concise, insightful 3-4 sentence summary of their current status and any areas of concern.
        
        Patient Name: {patient.get('name')}
        Status: {patient.get('status')}
        Condition: {patient.get('condition')}
        Age: {patient.get('age')}
        
        Vitals: 
        - Heart Rate: {vitals.get('heartRate')} bpm
        - Blood Pressure: {vitals.get('bp')}
        - SpO2: {vitals.get('spo2')}%
        - Temp: {vitals.get('temp')} F
        
        Recent Alerts/Logs: {patient.get('patient_alerts', [])}
        
        Provide a direct, professional analysis suitable for a nurse overseeing the patient. Highlight any critical vitals.
        """
        
        response = client.models.generate_content(
            model=MODEL,
            contents=[prompt],
        )
        return {"error": False, "analysis": response.text.strip()}
    except Exception as e:
        return {"error": True, "message": "Failed to generate analysis.", "analysis": str(e)}

@app.post("/api/analyze/chat")
async def analyze_chat(req: ChatAnalyzeRequest):
    if not api_key or client is None:
        return {"error": True, "reply": "I'm sorry, my AI connection is currently offline."}

    try:
        patient = req.patient
        vitals = patient.get("vitals", {})
        alerts = patient.get("patient_alerts", [])
        
        prompt = f"""
        You are a highly empathetic and knowledgeable AI care assistant communicating directly with the family members of a patient in the ICU.
        
        Patient Context:
        Name: {patient.get('name')}
        Current Status: {patient.get('status')}
        Condition: {patient.get('condition')}
        Vitals: HR {vitals.get('heartRate')} bpm, BP {vitals.get('bp')}, SpO2 {vitals.get('spo2')}%, Temp {vitals.get('temp')}F
        Recent Alerts: {alerts}
        
        The family member just sent this message: "{req.message}"
        User Language Preference: {req.role} (if specified, otherwise infer from the message).
        
        Guidelines for your reply:
        1. CRITICAL: You MUST respond in the EXACT SAME LANGUAGE and SCRIPT that the family member used in their message. If they type in Hindi (Devanagari), reply in Hindi (Devanagari). If Odia, reply in Odia. If English, reply in English.
        2. Be warm, empathetic, and reassuring without giving false hope.
        2. Explain medical context (like what SpO2 means) in simple, accessible terms if they ask.
        3. Acknowledge any critical alerts but guide them to consult the doctor for final diagnoses.
        4. Keep it conversational, brief (2-4 sentences max), and supportive.
        """
        
        response = client.models.generate_content(
            model=MODEL,
            contents=[prompt],
        )
        return {"error": False, "reply": response.text.strip()}
    except Exception as e:
        return {"error": True, "reply": "I'm sorry, I encountered an error while processing your request."}


class VoiceParseRequest(BaseModel):
    transcript: str
    patients: list = []

@app.post("/api/voice/parse")
async def parse_voice_transcript(req: VoiceParseRequest):
    """
    Takes a nurse's spoken transcript and extracts:
    - Patient name match
    - Vitals (heartRate, bp, spo2, temp)
    - Patient status
    - Nurse note / free text
    Returns structured JSON ready for saving to patient record.
    """
    if not api_key or client is None:
        return {"error": True, "message": "AI is currently offline."}

    try:
        patient_names = [p.get("name", "") for p in req.patients if p.get("name")]
        patients_list_str = ", ".join(patient_names) if patient_names else "No patients listed"

        prompt = f"""
You are a clinical AI assistant helping a nurse log patient vitals through voice input.

The nurse spoke the following transcript:
\"\"\"{req.transcript}\"\"\"

Available patients in this ward: {patients_list_str}

Your task is to extract structured information from the transcript. Follow these rules:
1. CRITICAL MULTILINGUAL RULE: The transcript might be spoken in English, Hindi, Odia, or a mix of these (e.g., "heart rate chalees hai", "SpO2 bhal achi"). You must understand the intent in any of these languages and extract the correct English medical terms for the JSON keys.
2. Match the patient name to one of the available patients (fuzzy match is fine, pick closest). If not found, use null.
3. Extract numeric vitals if mentioned:
   - Heart rate / heartbeat / pulse → heartRate (integer, bpm)
   - Blood pressure / BP → bp (string like "120/80")
   - SpO2 / oxygen saturation / oxygen level → spo2 (integer, %)
   - Temperature / temp / fever → temp (number, Fahrenheit)
3. Extract patient status keyword: "stable", "critical", "warning", or "improving" if mentioned
4. Extract any free-text medical note the nurse said (observations, nurse notes, any extra info)
5. If a vital is not mentioned, set it to null.

Return ONLY valid JSON, no markdown, no code fences:
{{
  "patientName": "Matched patient name or null",
  "vitals": {{
    "heartRate": null,
    "bp": null,
    "spo2": null,
    "temp": null
  }},
  "status": null,
  "note": "Any nurse note or observation extracted from speech, or null",
  "confidence": 85,
  "summary": "One sentence summary of what the nurse reported"
}}
"""

        response = client.models.generate_content(
            model=MODEL,
            contents=[prompt],
        )

        raw_text = response.text.strip()
        if "```" in raw_text:
            parts = raw_text.split("```")
            for part in parts:
                part = part.strip()
                if part.startswith("json"):
                    part = part[4:].strip()
                if part.startswith("{"):
                    raw_text = part
                    break

        result = json.loads(raw_text)
        result["error"] = False
        return result

    except json.JSONDecodeError as je:
        return {"error": True, "message": f"AI returned unparseable response: {je}"}
    except Exception as e:
        return {"error": True, "message": str(e)}


if __name__ == "__main__":
    import uvicorn
    print("Medicine Scan AI Backend - starting on http://localhost:8000")
    print(f"Model: {MODEL}")
    print("API docs: http://localhost:8000/docs")
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)

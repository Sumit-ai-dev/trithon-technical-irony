import os
import json
import logging
import httpx
from fastapi import FastAPI, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import PlainTextResponse
from dotenv import load_dotenv

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

load_dotenv()

# ── Clients ──────────────────────────────────────────────────────────────────

try:
    from openai import OpenAI
    openai_client = OpenAI(api_key=os.getenv("OPENAI_KEY"))
    logger.info("OpenAI client initialized successfully")
except Exception as e:
    logger.error(f"Failed to initialize OpenAI client: {e}")
    raise

try:
    from supabase import create_client, Client
    supabase: Client = create_client(
        os.getenv("SUPABASE_URL"),
        os.getenv("SUPABASE_KEY"),
    )
    logger.info("Supabase client initialized successfully")
except Exception as e:
    logger.error(f"Failed to initialize Supabase client: {e}")
    raise

TWILIO_ACCOUNT_SID = os.getenv("TWILIO_ACCOUNT_SID")
TWILIO_AUTH_TOKEN  = os.getenv("TWILIO_AUTH_TOKEN")

# ── App ───────────────────────────────────────────────────────────────────────

app = FastAPI(title="Swasthya Setu Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

logger.info("FastAPI app created and middleware configured")

# ── IMNCI triage prompt ───────────────────────────────────────────────────────

HIGH_RISK_DISTRICTS = {
    "Koraput", "Malkangiri", "Rayagada", "Kalahandi",
    "Kandhamal", "Nabarangpur", "Mayurbhanj",
}

def get_triage_prompt(district: str) -> str:
    return f"""You are an AI medical triage assistant for ASHA workers in rural Odisha, India.
You follow IMNCI (Integrated Management of Neonatal and Childhood Illness) guidelines.

CRITICAL ODISHA-SPECIFIC RULE:
If the patient district is one of {sorted(HIGH_RISK_DISTRICTS)} AND symptoms include
fever + joint pain + fatigue → set sickle_cell_risk: true and severity: red.

Patient district: {district}

Analyze the symptoms and ALWAYS respond with ONLY valid JSON:
{{
  "symptoms": ["symptom1", "symptom2"],
  "severity": "green" | "yellow" | "red",
  "sickle_cell_risk": boolean,
  "brief": "One sentence clinical summary for the ASHA worker"
}}

Severity rules:
- red:    Emergency — high fever >103°F, difficulty breathing, unconsciousness, sickle cell risk, severe dehydration
- yellow: Moderate — needs medical attention within 24 hours
- green:  Mild — home care with monitoring

Respond ONLY with the JSON object, no other text."""


# ── Endpoints ─────────────────────────────────────────────────────────────────

@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/webhook/call", response_class=PlainTextResponse)
async def webhook_call(
    From: str = Form(default=""),
    CallSid: str = Form(default=""),
    RecordingUrl: str = Form(default=""),
):
    logger.info(f"Received call webhook: CallSid={CallSid}, From={From}")

    # 1. Download the Twilio recording
    audio_url = RecordingUrl.rstrip("/") + ".mp3"
    async with httpx.AsyncClient() as client:
        resp = await client.get(
            audio_url,
            auth=(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN),
            follow_redirects=True,
            timeout=30,
        )
        if resp.status_code != 200:
            logger.warning(f"Recording download failed: {resp.status_code}")
            return _twiml_reply("Recording download failed. Please try again.")
        audio_bytes = resp.content

    # 2. Transcribe with Whisper
    transcription = openai_client.audio.transcriptions.create(
        model="whisper-1",
        file=("recording.mp3", audio_bytes, "audio/mpeg"),
        language="or",
    )
    raw_transcript = transcription.text.strip()
    logger.info(f"Transcript: {raw_transcript[:100]}")

    if not raw_transcript:
        return _twiml_reply("Could not understand the recording. Please call again.")

    # 3. Translate transcript → English / Hindi / Odia
    translation_resp = openai_client.chat.completions.create(
        model="gpt-4o",
        temperature=0.2,
        messages=[
            {
                "role": "system",
                "content": (
                    "You are a medical translator. The user will give you text in Odia or Hindi. "
                    "Return ONLY a JSON object with keys: english, hindi, odia. "
                    "Translate faithfully, preserving medical terms."
                ),
            },
            {"role": "user", "content": raw_transcript},
        ],
    )
    raw_translation = translation_resp.choices[0].message.content.strip()
    raw_translation = raw_translation.lstrip("```json").lstrip("```").rstrip("```").strip()
    try:
        translation = json.loads(raw_translation)
    except json.JSONDecodeError:
        translation = {"english": raw_transcript, "hindi": "", "odia": raw_transcript}

    english_text = translation.get("english", raw_transcript)

    # 4. Run IMNCI triage
    district = "Unknown"
    triage_resp = openai_client.chat.completions.create(
        model="gpt-4o",
        temperature=0.2,
        messages=[
            {"role": "system", "content": get_triage_prompt(district)},
            {"role": "user",   "content": f"Patient symptoms: {english_text}"},
        ],
        max_tokens=300,
    )
    raw_triage = triage_resp.choices[0].message.content.strip()
    raw_triage = raw_triage.lstrip("```json").lstrip("```").rstrip("```").strip()
    try:
        triage = json.loads(raw_triage)
    except json.JSONDecodeError:
        triage = {
            "symptoms": [],
            "severity": "yellow",
            "sickle_cell_risk": False,
            "brief": english_text[:200],
        }
    logger.info(f"Triage result: {triage.get('severity')}")

    # 5. Save to Supabase
    supabase.table("triage_records").insert({
        "patient_name":     From,
        "age":              None,
        "gender":           None,
        "district":         district,
        "symptom_text":     english_text,
        "symptoms":         triage.get("symptoms", []),
        "severity":         triage.get("severity", "yellow"),
        "sickle_cell_risk": triage.get("sickle_cell_risk", False),
        "brief":            triage.get("brief", ""),
        "source":           "helpline_call",
        "reviewed":         False,
        "call_sid":         CallSid,
        "transcript_odia":  translation.get("odia", ""),
        "transcript_hindi": translation.get("hindi", ""),
    }).execute()

    # 6. Reply via TwiML
    return _twiml_reply(
        "Aapka sandesh record ho gaya. Ek ASHA karyakarta jald hi aapko callback karegi. Dhanyavaad.",
        language="hi-IN",
    )


@app.patch("/calls/{record_id}/reviewed")
def mark_reviewed(record_id: str):
    result = (
        supabase.table("triage_records")
        .update({"reviewed": True})
        .eq("id", record_id)
        .execute()
    )
    if not result.data:
        raise HTTPException(status_code=404, detail="Record not found")
    return {"success": True}


# ── Helpers ───────────────────────────────────────────────────────────────────

def _twiml_reply(message: str, language: str = "hi-IN") -> str:
    return (
        '<?xml version="1.0" encoding="UTF-8"?>'
        "<Response>"
        f'<Say language="{language}">{message}</Say>'
        "</Response>"
    )

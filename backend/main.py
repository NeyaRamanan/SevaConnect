
import os
from typing import Literal

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from dotenv import load_dotenv
from google import genai

from schemes import DEMO_SCHEMES


# --------------------------------------------------
# INITIALIZE FASTAPI
# --------------------------------------------------

app = FastAPI(
    title="SevaConnect API",
    description="Backend API for the SevaConnect prototype",
    version="1.0.0",
)


# --------------------------------------------------
# GEMINI CONFIGURATION
# --------------------------------------------------

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

gemini_client = (
    genai.Client(api_key=GEMINI_API_KEY)
    if GEMINI_API_KEY
    else None
)

GEMINI_MODEL = "gemini-3.8-flash"


# --------------------------------------------------
# CORS CONFIGURATION
# --------------------------------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://sevaconnect-frontend-u4ji.onrender.com",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --------------------------------------------------
# REQUEST MODELS
# --------------------------------------------------

class EligibilityRequest(BaseModel):
    age: int = Field(ge=1, le=120)
    state: str = Field(min_length=2, max_length=100)
    occupation: str
    annual_income: float = Field(ge=0)


class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=2000)


class ChatRequest(BaseModel):
    messages: list[ChatMessage] = Field(min_length=1, max_length=12)


# --------------------------------------------------
# HOME AND HEALTH ROUTES
# --------------------------------------------------

@app.get("/")
def home():
    return {
        "message": "Welcome to the SevaConnect API!"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }


# --------------------------------------------------
# ELIGIBILITY CHECKER
# --------------------------------------------------

@app.post("/check-eligibility")
def check_eligibility(user: EligibilityRequest):

    matching_schemes = []

    for scheme in DEMO_SCHEMES:

        age_matches = (
            scheme["min_age"] <= user.age <= scheme["max_age"]
        )

        occupation_matches = (
            user.occupation in scheme["occupations"]
        )

        income_matches = (
            user.annual_income <= scheme["max_income"]
        )

        if age_matches and occupation_matches and income_matches:

            matching_schemes.append({
                "id": scheme["id"],
                "name": scheme["name"],
                "category": scheme["category"],
                "description": scheme["description"],
            })

    return {
        "status": "success",
        "demo_mode": True,
        "message": "Eligibility matching completed.",
        "schemes": matching_schemes,
    }


# --------------------------------------------------
# LOCAL FAQ FALLBACK SYSTEM
# --------------------------------------------------

def get_local_answer(question: str):

    question = question.lower().strip()

    # Annual family income
    if any(word in question for word in [
        "annual family income",
        "family income",
        "yearly family income",
        "household income",
    ]):
        return (
            "Annual family income means the total income earned "
            "by all family members over one financial year. It may "
            "include salaries, business profits, pensions, rental "
            "income and other earnings. Government schemes may "
            "define family income differently, so check the official "
            "scheme guidelines to know whose income must be included."
        )

    # Preparing before applying
    if any(word in question for word in [
        "prepare before applying",
        "prepare to apply",
        "before applying",
        "preparation for application",
        "how do i prepare",
    ]):
        return (
            "Before applying for a government scheme, follow these steps:\n\n"
            "1. Understand the scheme and its benefits.\n"
            "2. Check the age, income, occupation and residence requirements.\n"
            "3. Prepare commonly requested documents such as identity "
            "proof, address proof, income certificate and educational "
            "documents, if applicable.\n"
            "4. Check the official application website and deadlines.\n"
            "5. Make sure the information in your application is accurate.\n"
            "6. Keep a copy of your application and acknowledgement number.\n\n"
            "The actual requirements vary from scheme to scheme."
        )

    # Required documents
    if any(word in question for word in [
        "documents required",
        "documents needed",
        "what documents",
        "which documents",
        "document checklist",
    ]):
        return (
            "Commonly requested documents for government schemes include:\n\n"
            "1. Identity proof.\n"
            "2. Address or residence proof.\n"
            "3. Income certificate, if required.\n"
            "4. Bank account proof, if required by the scheme.\n"
            "5. Educational certificates, for student schemes.\n"
            "6. Caste or disability certificate, if applicable.\n"
            "7. Recent photograph, if requested.\n\n"
            "Not every scheme requires all these documents. Always "
            "follow the official scheme checklist. Never share your "
            "Aadhaar number or bank details in this chat."
        )

    # Eligibility
    if any(word in question for word in [
        "check eligibility",
        "am i eligible",
        "eligibility criteria",
        "qualify for",
        "who can apply",
        "eligible for",
    ]):
        return (
            "Eligibility depends on the specific government scheme. "
            "Common criteria include age, family income, state of "
            "residence, occupation and educational qualification. "
            "You can use SevaConnect's Eligibility Checker to explore "
            "potential matches. Its current scheme database contains "
            "fictional demo data, so it cannot confirm eligibility "
            "for real government schemes."
        )

    # Application process
    if any(word in question for word in [
        "how to apply",
        "application process",
        "apply for scheme",
        "where can i apply",
        "how can i apply",
    ]):
        return (
            "The application process generally involves these steps:\n\n"
            "1. Find the official government scheme website or portal.\n"
            "2. Read the eligibility requirements carefully.\n"
            "3. Collect the required documents.\n"
            "4. Register or sign in on the official portal, if required.\n"
            "5. Complete the application form accurately.\n"
            "6. Upload the requested documents.\n"
            "7. Submit the application and save the acknowledgement number.\n"
            "8. Track the application through the official portal.\n\n"
            "The exact process varies depending on the scheme."
        )

    # Application status
    if any(word in question for word in [
        "application status",
        "track application",
        "track my application",
        "application submitted",
        "after submitting",
        "what happens next",
    ]):
        return (
            "After submitting an application, you may receive an "
            "acknowledgement or reference number. Keep it safe. Visit "
            "the official scheme portal to check your application "
            "status. Authorities may verify your documents and "
            "eligibility before making a decision. Processing times "
            "vary by scheme."
        )

    # Government schemes
    if any(word in question for word in [
        "government scheme",
        "government schemes",
        "benefits of schemes",
        "what are schemes",
    ]):
        return (
            "Government schemes are programmes introduced by central "
            "or state governments to support citizens. They may provide "
            "financial assistance, scholarships, healthcare support, "
            "employment opportunities and agricultural benefits. "
            "Eligibility and benefits differ between schemes. Always "
            "verify details through official government sources."
        )

    # Income certificate
    if "income certificate" in question:
        return (
            "An income certificate is an official document issued by "
            "an authorised government department that records a person's "
            "or family's income. It may be required for scholarships, "
            "subsidies and other welfare schemes. Check your state "
            "government's official portal or local revenue office "
            "for the application procedure."
        )

    # Scholarships
    if "scholarship" in question or "scholarships" in question:
        return (
            "Scholarships provide financial support to eligible students "
            "for their education. Depending on the scheme, eligibility "
            "may depend on academic performance, family income, category, "
            "course or institution. Check the official scholarship portal "
            "for application dates, eligibility and required documents."
        )

    # Greeting
    if any(word in question for word in [
        "hello",
        "hi",
        "hey",
        "good morning",
        "good evening",
    ]):
        return (
            "Hello! Welcome to SevaConnect. I can help you understand "
            "government schemes, eligibility requirements, application "
            "procedures and commonly required documents. What would "
            "you like to know?"
        )

    return None


# --------------------------------------------------
# GEMINI AI ASSISTANT + LOCAL FALLBACK
# --------------------------------------------------

@app.post("/chat")
def chat_with_gemini(request: ChatRequest):

    # Find the latest user message
    latest_question = next(
        (
            message.content
            for message in reversed(request.messages)
            if message.role == "user"
        ),
        ""
    )

    # FIRST: Check local FAQ answers
    local_answer = get_local_answer(latest_question)

    if local_answer:

        return {
            "status": "success",
            "reply": local_answer,
            "source": "local_fallback"
        }

    # Prepare conversation for Gemini
    conversation = "\n".join(
        f"{message.role}: {message.content}"
        for message in request.messages
    )

    system_instruction = """
    You are SevaConnect, an AI assistant that helps Indian
    citizens understand government schemes.

    Your responsibilities:
    1. Explain government schemes in simple language.
    2. Explain eligibility requirements.
    3. Explain application procedures.
    4. Explain commonly required documents.
    5. Be friendly, clear and supportive.

    IMPORTANT RULES:
    - Never guarantee eligibility or approval.
    - Never invent government schemes or benefits.
    - The current prototype contains fictional demo schemes.
    - Clearly explain when information needs verification.
    - Direct users to official government websites.
    - Never request Aadhaar numbers, bank details,
      passwords or other sensitive information.
    - Keep answers simple and understandable.
    """

    # SECOND: Try Gemini
    if gemini_client is not None:

        try:

            response = gemini_client.models.generate_content(
                model=GEMINI_MODEL,
                contents=conversation,
                config={
                    "system_instruction": system_instruction,
                    "temperature": 0.4,
                    "max_output_tokens": 500,
                },
            )

            answer = response.text

            if answer and answer.strip():

                return {
                    "status": "success",
                    "reply": answer.strip(),
                    "source": "gemini"
                }

            print("Gemini returned an empty response.")

        except Exception as error:

            print("Gemini error:", error)

    # THIRD: Return a helpful fallback if Gemini fails
    return {
        "status": "success",
        "reply": (
            "I'm currently operating in basic assistance mode because "
            "the advanced AI service is temporarily unavailable.\n\n"
            "I can help with common questions about:\n"
            "- Annual family income\n"
            "- Preparing before applying\n"
            "- Required documents\n"
            "- Eligibility criteria\n"
            "- Government scheme applications\n"
            "- Scholarships\n\n"
            "Try asking one of these questions, and I'll help you!"
        ),
        "source": "local_fallback"
    }

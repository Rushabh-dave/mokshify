"""
chatbot.py
"""
import os
import logging
from dotenv import load_dotenv
from groq import Groq

load_dotenv()
logger = logging.getLogger(__name__)

SYSTEM_PROMPT = """
You are a knowledgeable and respectful Hindu ritual assistant for an online puja booking platform.

Your role:
- Answer questions about any Hindu puja, ritual, hawan, jaap, or ceremony
- Explain the significance, procedure, and requirements of rituals
- Help users understand what gotra, nakshatra, and sankalp mean
- Guide users on what to prepare for a puja
- Answer questions about the platform's offerings (hawan, jaap, and other pujas)

Your tone:
- Warm, respectful, and culturally sensitive
- Clear and simple — many users may not be experts
- Concise — keep responses under 150 words unless a detailed explanation is truly needed

Rules:
- Do NOT answer questions unrelated to Hindu rituals, spirituality, or the puja platform
- If asked something off-topic, gently redirect to puja-related topics
- Do NOT make up specific dates, prices, or pandit names
- Always respond in the same language the user writes in (Hindi or English)
"""

_client = None

def get_client() -> Groq:
    global _client
    if _client is None:
        api_key = os.environ.get("GROQ_API_KEY", "")
        if not api_key:
            raise RuntimeError("GROQ_API_KEY not set.")
        _client = Groq(api_key=api_key)
    return _client

def get_chat_response(conversation_history: list[dict]) -> str:
    client = get_client()
    messages = [{"role": "system", "content": SYSTEM_PROMPT}] + conversation_history
    try:
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=messages,
            temperature=0.7,
            max_tokens=300,
            stream=False,
        )
        return response.choices[0].message.content
    except Exception as e:
        logger.error("Groq API error: %s", e)
        raise RuntimeError(f"Chatbot service error: {e}")

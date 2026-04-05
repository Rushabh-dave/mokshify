from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import auth, event, order, video
from chatbot import get_chat_response
from pydantic import BaseModel
from fastapi import HTTPException

app = FastAPI(title="Pooja App API")

origins = [
    "http://localhost:3000",
    "http://localhost:5173",
    "*"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(event.router)
app.include_router(order.router)
app.include_router(video.router)

@app.get("/")
def read_root():
    return {"message": "Welcome to the Pooja App API"}

# ── Chatbot Endpoint ──

class ChatMessage(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    conversation: list[ChatMessage]

@app.post("/chat", tags=["Chatbot"])
async def chat(request: ChatRequest):
    if not request.conversation:
        raise HTTPException(status_code=422, detail="Conversation history is empty.")
    for msg in request.conversation:
        if msg.role not in ("user", "assistant"):
            raise HTTPException(status_code=422, detail=f"Invalid role '{msg.role}'.")
    if request.conversation[-1].role != "user":
        raise HTTPException(status_code=422, detail="Last message must be from user.")
    try:
        history = [{"role": m.role, "content": m.content} for m in request.conversation]
        reply = get_chat_response(history)
        return {"reply": reply}
    except RuntimeError as e:
        raise HTTPException(status_code=503, detail=str(e))

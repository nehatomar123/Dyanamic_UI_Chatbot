from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from llm_engine import get_ui
from typing import List, Dict

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatRequest(BaseModel):
    action: str

@app.post("/chat")
def chat(req: ChatRequest):
    try:
        return get_ui(req.action)
    except Exception as e:
        # Return a structured error so frontend can show it
        raise HTTPException(status_code=500, detail=str(e))
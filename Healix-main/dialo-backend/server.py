from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import Dict, List
from transformers import AutoModelForCausalLM, AutoTokenizer
import torch

# FastAPI app
app = FastAPI(title="DialoGPT Backend", version="1.0.0")


class ChatRequest(BaseModel):
    sessionId: str
    text: str


class ChatResponse(BaseModel):
    reply: str


# Load model and tokenizer once at startup
MODEL_NAME = "microsoft/DialoGPT-medium"
tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME)
model = AutoModelForCausalLM.from_pretrained(MODEL_NAME)
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
model.to(device)
model.eval()


# In-memory conversation state per session
# Stores token ids history per session
sessions: Dict[str, List[int]] = {}


@app.post("/chat", response_model=ChatResponse)
def chat(req: ChatRequest):
    try:
        session_id = req.sessionId.strip() or "default"
        user_input = req.text.strip()
        if not user_input:
            raise HTTPException(status_code=400, detail="Empty input")

        # Retrieve prior history or start new
        chat_history_ids = None
        if session_id in sessions and sessions[session_id]:
            chat_history_ids = torch.tensor([sessions[session_id]], device=device)

        # Encode user input and append EOS
        new_input_ids = tokenizer.encode(user_input + tokenizer.eos_token, return_tensors='pt').to(device)

        # Concatenate with history if present
        input_ids = new_input_ids if chat_history_ids is None else torch.cat([chat_history_ids, new_input_ids], dim=-1)

        # Generate
        output_ids = model.generate(
            input_ids,
            max_length=min(1000, input_ids.shape[-1] + 128),
            pad_token_id=tokenizer.eos_token_id,
            do_sample=True,
            top_k=50,
            top_p=0.95,
            temperature=0.7,
            repetition_penalty=1.1,
        )

        # Slice out the new reply tokens
        reply_ids = output_ids[:, input_ids.shape[-1]:]
        reply_text = tokenizer.decode(reply_ids[0], skip_special_tokens=True).strip()

        # Persist updated history
        sessions[session_id] = output_ids[0].tolist()

        return ChatResponse(reply=reply_text or "...")
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# To run locally:
# uvicorn server:app --host 0.0.0.0 --port 8000 --reload


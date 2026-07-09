from typing import Any, List, Dict
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
import json

from app import schemas, models
from app.api import deps
from app.services.ai_service import ai_service

router = APIRouter()

class ChatRequest(BaseModel):
    message: str
    history: List[Dict[str, str]] = []

@router.post("/chat")
def chat_with_ai(
    request: ChatRequest,
    current_user: models.User = Depends(deps.get_current_user),
) -> Any:
    messages = []
    system_prompt = {"role": "system", "content": f"你是一个名为'智慧助教'的智能虚拟助教。正在辅导学生 {current_user.full_name}。"}
    messages.append(system_prompt)
    for msg in request.history:
        messages.append(msg)
    messages.append({"role": "user", "content": request.message})
    
    response = ai_service.chat(messages)
    return {"response": response}

class UserProfile(BaseModel):
    name: str
    goals: str
    weaknesses: str
    recent_scores: List[int]

@router.post("/recommend-path")
def recommend_path(
    profile: UserProfile,
    current_user: models.User = Depends(deps.get_current_user),
) -> Any:
    try:
        plan_json_str = ai_service.generate_learning_path(profile.dict())
        try:
            plan = json.loads(plan_json_str)
        except json.JSONDecodeError:
            plan = [{"stage": "生成格式错误", "content": plan_json_str, "duration": "", "resources": []}]
        return {"plan": plan}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

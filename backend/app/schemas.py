from pydantic import BaseModel, Field
from typing import Literal

class AnalyzeRequest(BaseModel):
    code: str = Field(min_length=1, max_length=20000)
    language: str = "Python"
    task: Literal["explain", "debug", "complexity", "optimize", "hints"] = "explain"
    question: str = ""

class ChatRequest(BaseModel):
    question: str = Field(min_length=1, max_length=4000)
    context: str = ""

class VisualStep(BaseModel):
    line: int = Field(ge=1)
    title: str
    description: str
    state: str = ""

class VisualizeRequest(BaseModel):
    code: str = Field(min_length=1, max_length=20000)
    language: str = "Python"

class AnalyzeResponse(BaseModel):
    answer: str
    retrieved_sources: list[str] = []
    model: str

class VisualizeResponse(BaseModel):
    steps: list[VisualStep]
    model: str

class RegisterRequest(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    email: str = Field(min_length=3, max_length=255)
    password: str = Field(min_length=6, max_length=128)

class LoginRequest(BaseModel):
    email: str
    password: str

class HistoryRequest(BaseModel):
    kind: str = "analysis"
    title: str = "Code analysis"
    language: str = "Python"
    code: str = ""
    result: str
    sources: list[str] = []

class DetectLanguageRequest(BaseModel):
    code: str = Field(min_length=1, max_length=20000)

class DetectLanguageResponse(BaseModel):
    language: str
    confidence: str

class DsaWalkthroughRequest(BaseModel):
    question: str = Field(min_length=1, max_length=4000)
    input_data: str = Field(default="", max_length=4000)

class DsaWalkthroughStep(BaseModel):
    title: str
    description: str
    state: str = ""

class DsaWalkthroughResponse(BaseModel):
    summary: str = Field(min_length=1)
    approach: str = Field(min_length=1)
    time_complexity: str = Field(min_length=1)
    space_complexity: str = Field(min_length=1)
    data_structures: list[str]
    steps: list[DsaWalkthroughStep]
    model: str

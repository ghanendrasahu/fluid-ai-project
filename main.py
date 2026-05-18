import uvicorn
from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional, Dict, Any
from agent import AutonomousAgent
import os

# FastAPI Application Setup with polished API design
app = FastAPI(
    title="Autonomous Agent DOCX Generator API",
    description="Python API for autonomous document planning, generation, and quality reflection",
    version="1.0.0"
)

# Enable CORS for frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Robust Request Validation Schema
class AgentRequest(BaseModel):
    request: str = Field(
        ..., 
        min_length=10, 
        max_length=1000, 
        description="The natural language request detailing the required document"
    )
    guidelines: Optional[str] = Field(
        None, 
        description="Optional formatting or style guidelines to enforce"
    )

class AgentResponse(BaseModel):
    success: bool
    message: str
    word_count: int
    tasks_executed: int
    docx_file_path: str
    reflection_report: Dict[str, Any]

# Guardrails and Validation middleware
@app.post(
    "/agent", 
    response_model=AgentResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Trigger the autonomous agent task"
)
async def run_agent(payload: AgentRequest):
    """
    Accepts a natural language request, plans required sections,
    executes each step autonomously, runs a reflection check, 
    and synthesizes a styled MS Word document.
    """
    if not os.getenv("GEMINI_API_KEY"):
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="GEMINI_API_KEY is not configured in the server environment."
        )
        
    try:
        # Initialize our custom multi-step planning autonomous agent
        agent = AutonomousAgent(api_key=os.getenv("GEMINI_API_KEY"))
        
        # Execute the agent workflow end-to-end (Planning -> Execution -> Reflection -> DOCX Compile)
        result = await agent.execute_workflow(payload.request, payload.guidelines)
        
        return AgentResponse(
            success=True,
            message=f"Document '{result['title']}' compiled successfully.",
            word_count=result["word_count"],
            tasks_executed=len(result["tasks"]),
            docx_file_path=result["file_path"],
            reflection_report=result["reflection"]
        )
        
    except Exception as e:
        # Graceful error handling and recovery
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Agent workflow failed: {str(e)}"
        )

if __name__ == "__main__":
    # Standard entry point
    uvicorn.run("main:app", host="0.0.0.0", port=3000, reload=True)

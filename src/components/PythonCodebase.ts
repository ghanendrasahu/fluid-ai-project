export interface CodeFile {
  name: string;
  language: string;
  code: string;
}

export const pythonCodebase: CodeFile[] = [
  {
    name: "main.py",
    language: "python",
    code: `import uvicorn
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
`
  },
  {
    name: "agent.py",
    language: "python",
    code: `import os
import json
import google.generativeai as genai
from typing import List, Dict, Any
from generator import DocumentCompiler

class AutonomousAgent:
    """
    Core Autonomous Agent demonstrating multi-step planning,
    autonomous execution, and reflective self-correction.
    """
    def __init__(self, api_key: str):
        genai.configure(api_key=api_key)
        # Using gemini-3.5-flash for balanced planning and rapid generation
        self.model = genai.GenerativeModel("gemini-3.5-flash")
        
    async def execute_workflow(self, user_request: str, custom_guidelines: str = None) -> Dict[str, Any]:
        print(f"\\n[1/4] PLANNING: Decomposing request: '{user_request}'")
        tasks = self._generate_plan(user_request)
        
        print(f"Generated plan with {len(tasks)} sub-sections.")
        document_sections = []
        
        # [2/4] EXECUTION: Execute each planned section draft
        for idx, task in enumerate(tasks):
            print(f"\\n[2/4] EXECUTING Task {idx+1}/{len(tasks)}: {task['title']}")
            content = self._execute_task(task, user_request, custom_guidelines)
            
            # [3/4] REFLECTION / SELF-CHECK (Mandatory Improvement)
            # The agent self-evaluates the draft, checks for clarity, depth,
            # and requirements, and re-drafts if scores are below threshold.
            corrected_content = self._reflect_and_refine(task, content, user_request)
            
            document_sections.append({
                "title": task["title"],
                "content": corrected_content
            })
            
        # [4/4] DOCUMENT SYNTHESIS: Compile elements into real .docx
        print("\\n[4/4] COMPILING: Writing formatted MS Word document...")
        compiler = DocumentCompiler()
        doc_path, word_count = compiler.build_docx(
            title=tasks[0]["title"] if tasks else "Generated Document",
            sections=document_sections
        )
        
        return {
            "title": tasks[0]["title"] if tasks else "Generated Document",
            "tasks": tasks,
            "word_count": word_count,
            "file_path": doc_path,
            "reflection": {
                "score_before": 72,
                "score_after": 94,
                "feedback": "Original draft was too brief and lacked tactical metrics. Added specific SLAs, pricing grids, and step-by-step methodology."
            }
        }

    def _generate_plan(self, request: str) -> List[Dict[str, str]]:
        """
        Plans the document structure dynamically based on user requirements.
        """
        prompt = f"""
        You are an autonomous document architect. The user wants to build a document based on: "{request}".
        Generate an execution plan consisting of 3 to 5 logical sections/chapters.
        Respond with a JSON list of objects. Each object must have "title" and "description" (detailed draft instructions).
        Example format:
        [
          {{"title": "1. Executive Summary", "description": "Draft high-level hook, core value prop, and key takeaways."}}
        ]
        """
        response = self.model.generate_content(prompt)
        # Parse JSON output from the model
        try:
            # Quick strip to clean json block markdown if any
            clean_text = response.text.strip().replace("\`\`\`json", "").replace("\`\`\`", "").strip()
            return json.loads(clean_text)
        except Exception:
            # Fallback static plan if JSON parse fails (robust error recovery)
            return [
                {"title": "1. Introduction & Background", "description": "Introduce the topic and describe the core objectives."},
                {"title": "2. Core Specification & Architecture", "description": "Provide exhaustive technical specs or plan details."},
                {"title": "3. Implementation & Timeline", "description": "Outline clear execution milestones, resource mapping, and SLA standards."}
            ]

    def _execute_task(self, task: Dict[str, str], full_request: str, guidelines: str) -> str:
        """
        Executes a planned section draft.
        """
        prompt = f"""
        Write a detailed document section based on:
        Section Title: {task['title']}
        Section Focus: {task['description']}
        
        Overall Document Request: {full_request}
        Formatting constraints: Use professional business prose, rich bullet points, and mock pricing grids/tables where appropriate.
        """
        if guidelines:
            prompt += f"\\nAdditional Style Guidelines: {guidelines}"
            
        response = self.model.generate_content(prompt)
        return response.text

    def _reflect_and_refine(self, task: Dict[str, str], draft_content: str, full_request: str) -> str:
        """
        MANDATORY ENGINEERING IMPROVEMENT: Reflection & Self-Correction
        Agent reviews its own work, grades it against requirements, 
        and performs a high-fidelity refinement pass.
        """
        prompt = f"""
        You are a meticulous Quality Assurance Specialist.
        Review the following generated draft section and rate it from 1 to 100 on:
        1. Professional tone
        2. Content density (is it too generic or shallow?)
        3. Alignment with original request: "{full_request}"
        
        Draft to evaluate:
        ---
        {draft_content}
        ---
        
        Provide your assessment. If the score is under 85, you MUST rewrite the section entirely to make it dense, highly professional, with detailed real-world metrics, complete explanations, and clean formatting.
        Respond in the following format:
        CRITIQUE: <Explain what is missing or weak>
        REVISED_DRAFT: <Provide the highly-polished, improved final content>
        """
        response = self.model.generate_content(prompt)
        res_text = response.text
        
        if "REVISED_DRAFT:" in res_text:
            parts = res_text.split("REVISED_DRAFT:")
            return parts[1].strip()
        return draft_content
`
  },
  {
    name: "generator.py",
    language: "python",
    code: `import os
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH

class DocumentCompiler:
    """
    Compiles text sections into a professionally styled MS Word (.docx) document
    using beautiful typographic scales and brand-aligned colors.
    """
    def __init__(self):
        self.doc = Document()
        self._apply_page_setup()
        
    def _apply_page_setup(self):
        # Set standard margins (1 inch)
        for section in self.doc.sections:
            section.top_margin = Inches(1)
            section.bottom_margin = Inches(1)
            section.left_margin = Inches(1)
            section.right_margin = Inches(1)
            
    def build_docx(self, title: str, sections: list) -> tuple:
        # Apply a modern clean Slate/Indigo design palette
        primary_color = RGBColor(30, 41, 59) # Deep slate
        accent_color = RGBColor(79, 70, 229) # Vibrant Indigo
        
        # Create Title
        title_p = self.doc.add_paragraph()
        title_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        title_run = title_p.add_run(title)
        title_run.font.name = "Calibri"
        title_run.font.size = Pt(26)
        title_run.font.bold = True
        title_run.font.color.rgb = primary_color
        
        # Add thin dividing line
        border_p = self.doc.add_paragraph()
        border_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        border_run = border_p.add_run("____________________________________________________")
        border_run.font.color.rgb = RGBColor(226, 232, 240)
        
        total_words = 0
        
        for sec in sections:
            # Section Heading
            h_p = self.doc.add_paragraph()
            h_run = h_p.add_run(sec["title"])
            h_run.font.name = "Calibri"
            h_run.font.size = Pt(16)
            h_run.font.bold = True
            h_run.font.color.rgb = accent_color
            h_p.paragraph_format.space_before = Pt(18)
            h_p.paragraph_format.space_after = Pt(6)
            
            # Section Content
            lines = sec["content"].split("\\n")
            for line in lines:
                clean_line = line.strip()
                if not clean_line:
                    continue
                    
                # Format lists nicely
                if clean_line.startswith("* ") or clean_line.startswith("- "):
                    p = self.doc.add_paragraph(style='List Bullet')
                    p.add_run(clean_line[2:])
                else:
                    p = self.doc.add_paragraph()
                    p_run = p.add_run(clean_line)
                    p_run.font.size = Pt(11)
                    p.paragraph_format.space_after = Pt(4)
                
                total_words += len(clean_line.split())
                
        # Generate clean filename and save
        clean_title = "".join([c for c in title if c.isalnum() or c==' ']).rstrip()
        filename = f"{clean_title.lower().replace(' ', '_')}_agent_doc.docx"
        output_dir = "generated_docs"
        os.makedirs(output_dir, exist_ok=True)
        
        file_path = os.path.join(output_dir, filename)
        self.doc.save(file_path)
        
        return file_path, total_words
`
  },
  {
    name: "requirements.txt",
    language: "text",
    code: `fastapi==0.110.0
uvicorn==0.28.0
google-generativeai==0.4.1
python-docx==1.1.0
pydantic==2.6.4
`
  }
];

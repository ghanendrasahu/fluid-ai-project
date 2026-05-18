import os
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
            lines = sec["content"].split("\n")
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

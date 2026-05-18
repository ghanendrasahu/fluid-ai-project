import React, { useState } from "react";
import { pythonCodebase, CodeFile } from "./PythonCodebase";
import { Folder, FileCode, Terminal, Copy, Check, FileText } from "lucide-react";

// Simple, high-performance regex code highlighter for Python
const highlightPython = (code: string) => {
  return code.split("\n").map((line, idx) => {
    // Escape HTML first
    let escaped = line
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

    // Skip empty lines
    if (!escaped.trim()) return `<span class="text-slate-600">${idx + 1}</span><span class="block h-4"></span>`;

    // Highlight comments
    escaped = escaped.replace(/(#.*)$/g, '<span class="text-emerald-500 font-normal">$1</span>');

    // Highlight strings
    escaped = escaped.replace(/(".*?")/g, '<span class="text-amber-300 font-normal">$1</span>');
    escaped = escaped.replace(/('.*?')/g, '<span class="text-amber-300 font-normal">$1</span>');

    // Highlight keywords
    const keywords = [
      "def ", "class ", "import ", "from ", "return ", "if ", "else:", "elif ", "try:", "except ",
      "raise ", "await ", "async ", "for ", "in ", "print", "and ", "or ", "not ", "with ", "as "
    ];
    keywords.forEach((kw) => {
      const reg = new RegExp(`\\b(${kw.trim()})\\b`, "g");
      escaped = escaped.replace(reg, '<span class="text-pink-400 font-bold">$1</span>');
    });

    // Highlight decorator and classes
    escaped = escaped.replace(/(@\w+)/g, '<span class="text-violet-400">$1</span>');
    escaped = escaped.replace(/\b(BaseModel|Field|AutonomousAgent|DocumentCompiler|FastAPI|HTTPException|Document)\b/g, '<span class="text-sky-300 font-medium">$1</span>');

    return `
      <div class="flex leading-6 hover:bg-slate-800/40 px-4 transition-colors">
        <span class="w-12 text-right pr-4 text-slate-600 select-none text-xs font-mono border-r border-slate-800/80 mr-4">${idx + 1}</span>
        <span class="font-mono text-xs text-slate-200 whitespace-pre">${escaped}</span>
      </div>
    `;
  }).join("");
};

export const CodeIDE: React.FC = () => {
  const [activeFile, setActiveFile] = useState<CodeFile>(pythonCodebase[0]);
  const [copied, setCopied] = useState<boolean>(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(activeFile.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col h-[680px] bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-2xl" id="developer-workspace-ide">
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 py-3 bg-slate-950 border-b border-slate-800">
        <div className="flex items-center space-x-2">
          {/* Mac-style traffic lights */}
          <div className="flex space-x-1.5 mr-2">
            <span className="w-3 h-3 rounded-full bg-rose-500/80"></span>
            <span className="w-3 h-3 rounded-full bg-amber-500/80"></span>
            <span className="w-3 h-3 rounded-full bg-emerald-500/80"></span>
          </div>
          <span className="text-slate-400 text-xs font-mono">gha-agent-challenge-workspace / workspace /</span>
          <span className="text-indigo-400 text-xs font-mono font-bold">{activeFile.name}</span>
        </div>
        
        <button
          onClick={handleCopy}
          className="flex items-center space-x-1 px-2.5 py-1 text-xs font-medium text-slate-400 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 rounded-md transition-all active:scale-95"
          title="Copy full script to clipboard"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-emerald-400">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5 text-slate-400" />
              <span>Copy Code</span>
            </>
          )}
        </button>
      </div>

      {/* Main Workspace Area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left pane: File explorer */}
        <div className="w-52 bg-slate-950 border-r border-slate-800/60 p-3 flex flex-col space-y-4">
          <div>
            <div className="flex items-center space-x-1 text-slate-400 text-xs font-semibold tracking-wider uppercase mb-2 px-1">
              <Folder className="w-3.5 h-3.5 text-indigo-400" />
              <span>Project Tree</span>
            </div>
            
            <div className="space-y-1 font-mono text-xs">
              <div className="flex items-center space-x-1.5 p-1 text-slate-500 select-none">
                <Folder className="w-4 / 4 h-4 text-slate-600" />
                <span>app_agent/</span>
              </div>
              
              {pythonCodebase.map((file) => {
                const isActive = file.name === activeFile.name;
                const isTxt = file.name.endsWith(".txt");
                return (
                  <button
                    key={file.name}
                    onClick={() => setActiveFile(file)}
                    className={`w-full flex items-center space-x-2 px-2.5 py-1.5 rounded-md text-left transition-all ${
                      isActive 
                        ? "bg-indigo-600/15 text-indigo-300 font-medium border border-indigo-500/20" 
                        : "text-slate-400 hover:bg-slate-900 hover:text-slate-200 border border-transparent"
                    }`}
                  >
                    {isTxt ? (
                      <FileText className={`w-4 h-4 ${isActive ? "text-indigo-400" : "text-slate-500"}`} />
                    ) : (
                      <FileCode className={`w-4 h-4 ${isActive ? "text-indigo-400" : "text-slate-500"}`} />
                    )}
                    <span className="truncate">{file.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-auto border-t border-slate-800/60 pt-3">
            <div className="flex items-center space-x-2 text-slate-500 text-[10px] font-mono px-1">
              <Terminal className="w-3.5 h-3.5 text-indigo-500" />
              <span>Agent runtime: Active</span>
            </div>
          </div>
        </div>

        {/* Right pane: Editor content */}
        <div className="flex-1 bg-slate-900/90 overflow-y-auto pt-4 pb-6 select-text">
          <div 
            className="font-mono text-[11px] leading-relaxed select-text"
            dangerouslySetInnerHTML={{ __html: highlightPython(activeFile.code) }}
          />
        </div>
      </div>
    </div>
  );
};

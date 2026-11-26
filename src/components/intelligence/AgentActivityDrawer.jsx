import React, { useState, useEffect } from 'react';
import {
  Bot,
  X,
  Play,
  CheckCircle2,
  AlertTriangle,
  Clock,
  ChevronRight,
  ShieldAlert,
  Search,
  Code,
  LineChart,
  BookOpen,
  Brain,
  CheckCheck,
  Zap,
  RefreshCw,
} from 'lucide-react';

const AGENT_ICONS = {
  ResearchAgent: Search,
  CodingAgent: Code,
  ReasoningAgent: Brain,
  DataAnalysisAgent: LineChart,
  DocumentAgent: BookOpen,
  MemoryAgent: Brain,
  VerificationAgent: CheckCheck,
  ExecutionAgent: Zap,
};

export function AgentActivityDrawer({ isOpen, onClose, userId = 'admin' }) {
  const [executions, setExecutions] = useState([]);
  const [selectedAgent, setSelectedAgent] = useState('ReasoningAgent');
  const [taskPrompt, setTaskPrompt] = useState('');
  const [isExecuting, setIsExecuting] = useState(false);
  const [activeTab, setActiveTab] = useState('history'); // 'history' | 'dispatch'

  const fetchExecutions = async () => {
    try {
      const res = await fetch(`/api/ai/analytics?userId=${userId}`);
      if (res.ok) {
        const data = await res.json();
        // Get agent stats or we can fetch conversations
      }
    } catch (err) {}
  };

  useEffect(() => {
    if (isOpen) {
      fetchExecutions();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleRunAgent = async (e) => {
    e.preventDefault();
    if (!taskPrompt.trim()) return;

    setIsExecuting(true);
    try {
      const res = await fetch('/api/ai/agents/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agentName: selectedAgent,
          taskDescription: taskPrompt,
          userId,
        }),
      });

      if (res.ok) {
        const execData = await res.json();
        setExecutions((prev) => [execData, ...prev]);
        setTaskPrompt('');
        setActiveTab('history');
      }
    } catch (err) {
      console.error('Agent execution failed:', err);
    } finally {
      setIsExecuting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-xl h-full shadow-2xl flex flex-col border-l border-slate-200">
        {/* Header */}
        <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600">
              <Bot className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Autonomous Multi-Agent Activity</h3>
              <p className="text-[11px] text-slate-500">8 Specialized Agents with Human-in-the-Loop Governance</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-200 bg-white">
          <button
            onClick={() => setActiveTab('history')}
            className={`flex-1 py-2.5 text-xs font-semibold text-center border-b-2 transition-colors ${
              activeTab === 'history'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Execution Logs ({executions.length})
          </button>
          <button
            onClick={() => setActiveTab('dispatch')}
            className={`flex-1 py-2.5 text-xs font-semibold text-center border-b-2 transition-colors ${
              activeTab === 'dispatch'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Dispatch Specialized Agent
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {activeTab === 'dispatch' ? (
            <form onSubmit={handleRunAgent} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">Select Autonomous Agent</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'ReasoningAgent', name: 'Reasoning Agent', desc: 'Complex causal diagnosis' },
                    { id: 'ResearchAgent', name: 'Research Agent', desc: 'Web & knowledge grounding' },
                    { id: 'DataAnalysisAgent', name: 'Data Analysis', desc: 'Telemetry & metric correlation' },
                    { id: 'DocumentAgent', name: 'Document Agent', desc: 'SOP & policy extraction' },
                    { id: 'VerificationAgent', name: 'Verification Agent', desc: 'Safety & ground truth check' },
                    { id: 'ExecutionAgent', name: 'Execution Agent', desc: 'Action trigger & task runner' },
                  ].map((agent) => {
                    const isSelected = selectedAgent === agent.id;
                    const Icon = AGENT_ICONS[agent.id] || Bot;
                    return (
                      <div
                        key={agent.id}
                        onClick={() => setSelectedAgent(agent.id)}
                        className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                          isSelected
                            ? 'bg-indigo-50/60 border-indigo-600 ring-1 ring-indigo-500/30'
                            : 'bg-white border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <Icon className={`w-4 h-4 ${isSelected ? 'text-indigo-600' : 'text-slate-400'}`} />
                          <span className="text-xs font-bold text-slate-900">{agent.name}</span>
                        </div>
                        <p className="text-[10px] text-slate-500 mt-1">{agent.desc}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">Task Description / Prompt</label>
                <textarea
                  rows={4}
                  placeholder="e.g. Audit delay probability for TRK-4587 across Surat-Mumbai corridor and suggest route diversion SOP..."
                  value={taskPrompt}
                  onChange={(e) => setTaskPrompt(e.target.value)}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  required
                />
              </div>

              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800 flex items-start gap-2.5">
                <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span className="text-[11px] leading-relaxed">
                  Autonomous agents operate under strict sandboxing. Tool invocations that modify shipments, drivers, or inventory require manual human approval.
                </span>
              </div>

              <button
                type="submit"
                disabled={isExecuting}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                {isExecuting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                <span>{isExecuting ? 'Agent Executing Multi-Step Plan...' : 'Dispatch Agent Workflow'}</span>
              </button>
            </form>
          ) : (
            <div className="space-y-3">
              {executions.length === 0 ? (
                <div className="py-16 text-center text-slate-400">
                  <Bot className="w-12 h-12 mx-auto mb-2 opacity-30 text-indigo-400" />
                  <p className="text-sm font-semibold text-slate-600">No agent executions logged yet</p>
                  <p className="text-xs text-slate-400 mt-1">
                    Trigger an agent workflow from the dispatch tab or enable Agent Mode in the chat composer.
                  </p>
                </div>
              ) : (
                executions.map((exec, idx) => {
                  const Icon = AGENT_ICONS[exec.agent_name] || Bot;
                  return (
                    <div key={exec.id || idx} className="p-4 rounded-xl border border-slate-200 bg-white space-y-3 shadow-xs">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="p-1.5 bg-indigo-50 rounded-lg text-indigo-600">
                            <Icon className="w-4 h-4" />
                          </div>
                          <div>
                            <span className="text-xs font-bold text-slate-900">{exec.agent_name}</span>
                            <span className="text-[10px] text-slate-400 block font-mono">
                              Execution ID: {exec.id}
                            </span>
                          </div>
                        </div>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase bg-emerald-100 text-emerald-800">
                          {exec.status || 'Completed'}
                        </span>
                      </div>

                      <p className="text-xs text-slate-700 bg-slate-50 p-2.5 rounded-lg border border-slate-100 italic">
                        "{exec.task_description}"
                      </p>

                      {/* Steps executed */}
                      {exec.steps && exec.steps.length > 0 && (
                        <div className="space-y-1.5 border-t border-slate-100 pt-2">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Execution Trace
                          </span>
                          {exec.steps.map((st, sIdx) => (
                            <div key={sIdx} className="text-xs text-slate-600 flex items-center gap-2 font-mono">
                              <ChevronRight className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                              <span>{st.action}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Final Output */}
                      {exec.output_result && (
                        <div className="text-xs text-slate-800 bg-indigo-50/40 p-3 rounded-lg border border-indigo-100">
                          <strong>Output:</strong> {exec.output_result}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}


import React, { useState, useEffect } from 'react';
import {
  Brain,
  X,
  Search,
  Plus,
  Trash2,
  Edit2,
  Check,
  Tag,
  Clock,
  Sparkles,
  Database,
  ShieldCheck,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';

const CATEGORIES = [
  { id: 'all', label: 'All Memories' },
  { id: 'user_preference', label: 'Preferences' },
  { id: 'project_memory', label: 'Project' },
  { id: 'semantic_memory', label: 'Semantic' },
  { id: 'episodic_memory', label: 'Episodic' },
  { id: 'long_term', label: 'Long Term' },
  { id: 'short_term', label: 'Short Term' },
  { id: 'conversational', label: 'Conversational' },
];

export function MemoryExplorerModal({ isOpen, onClose, userId = 'admin' }) {
  const [memories, setMemories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [editingId, setEditingId] = useState(null);
  const [editValue, setEditValue] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newMemory, setNewMemory] = useState({
    category: 'user_preference',
    key: '',
    value: '',
    importance: 0.8,
  });

  const fetchMemories = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/ai/memories?userId=${userId}`);
      if (res.ok) {
        const data = await res.json();
        setMemories(data.memories || []);
      }
    } catch (err) {
      console.error('Failed to fetch memories:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchMemories();
    }
  }, [isOpen, userId]);

  if (!isOpen) return null;

  const handleDelete = async (id) => {
    try {
      const res = await fetch(`/api/ai/memories/${id}?userId=${userId}`, { method: 'DELETE' });
      if (res.ok) {
        setMemories((prev) => prev.filter((m) => m.id !== id));
      }
    } catch (err) {
      console.error('Failed to delete memory:', err);
    }
  };

  const handleSaveEdit = async (id) => {
    try {
      const res = await fetch(`/api/ai/memories/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ value: editValue, userId }),
      });
      if (res.ok) {
        setMemories((prev) =>
          prev.map((m) => (m.id === id ? { ...m, value: editValue, updated_at: new Date().toISOString() } : m))
        );
        setEditingId(null);
      }
    } catch (err) {
      console.error('Failed to edit memory:', err);
    }
  };

  const handleCreateMemory = async (e) => {
    e.preventDefault();
    if (!newMemory.key || !newMemory.value) return;

    try {
      const res = await fetch('/api/ai/memories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newMemory,
          userId,
        }),
      });
      if (res.ok) {
        const created = await res.json();
        setMemories((prev) => [created, ...prev]);
        setShowAddForm(false);
        setNewMemory({ category: 'user_preference', key: '', value: '', importance: 0.8 });
      }
    } catch (err) {
      console.error('Failed to create memory:', err);
    }
  };

  const filteredMemories = memories.filter((m) => {
    const matchCat = selectedCategory === 'all' || m.category === selectedCategory;
    const q = searchQuery.toLowerCase();
    const matchSearch =
      !q ||
      (m.key || '').toLowerCase().includes(q) ||
      (m.value || '').toLowerCase().includes(q) ||
      (m.provenance || '').toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-4xl max-h-[85vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600 shadow-sm">
              <Brain className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-slate-900 text-base">Persistent Memory Engine</h3>
                <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700">
                  7-Tier Memory Active
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Transparent inspection and granular control of AI long-term knowledge for user <span className="font-mono text-indigo-600 font-semibold">{userId}</span>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={fetchMemories}
              disabled={loading}
              className="p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
              title="Refresh"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Toolbar */}
        <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 bg-white">
          <div className="flex items-center gap-2 flex-1 max-w-md">
            <div className="relative w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search memories, facts, preferences..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>
          </div>

          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-xs shadow-sm transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{showAddForm ? 'Cancel' : 'Teach New Memory'}</span>
          </button>
        </div>

        {/* Add Memory Form */}
        {showAddForm && (
          <form onSubmit={handleCreateMemory} className="p-4 bg-indigo-50/50 border-b border-indigo-100 flex flex-col gap-3">
            <div className="text-xs font-semibold text-indigo-950 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              Explicit Memory Ingestion
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="text-[11px] font-medium text-slate-600 block mb-1">Memory Category</label>
                <select
                  value={newMemory.category}
                  onChange={(e) => setNewMemory({ ...newMemory, category: e.target.value })}
                  className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-800"
                >
                  <option value="user_preference">User Preference</option>
                  <option value="project_memory">Project Context</option>
                  <option value="semantic_memory">Semantic Fact</option>
                  <option value="episodic_memory">Episodic Event</option>
                  <option value="long_term">Long-Term Goal</option>
                  <option value="short_term">Short-Term Context</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="text-[11px] font-medium text-slate-600 block mb-1">Concept / Topic Key</label>
                <input
                  type="text"
                  placeholder="e.g. reporting_cadence or preferred_logistics_hub"
                  value={newMemory.key}
                  onChange={(e) => setNewMemory({ ...newMemory, key: e.target.value })}
                  className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-800"
                  required
                />
              </div>
            </div>
            <div>
              <label className="text-[11px] font-medium text-slate-600 block mb-1">Memory Statement / Factual Value</label>
              <textarea
                rows={2}
                placeholder="Describe what the AI must remember and prioritize in future responses..."
                value={newMemory.value}
                onChange={(e) => setNewMemory({ ...newMemory, value: e.target.value })}
                className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 resize-none"
                required
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-200 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 text-xs bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium shadow-sm"
              >
                Save Factual Memory
              </button>
            </div>
          </form>
        )}

        {/* Category Tabs */}
        <div className="flex items-center gap-1.5 px-6 py-2.5 border-b border-slate-100 overflow-x-auto bg-slate-50/50">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                selectedCategory === cat.id
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-200/60'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Memory Items List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-3 bg-slate-50/30">
          {filteredMemories.length === 0 ? (
            <div className="py-12 text-center text-slate-400">
              <Brain className="w-12 h-12 mx-auto mb-2 opacity-30 text-indigo-400" />
              <p className="text-sm font-semibold text-slate-600">No memories match your query</p>
              <p className="text-xs text-slate-400 mt-1">Memories will auto-extract from natural chats or you can add them manually.</p>
            </div>
          ) : (
            filteredMemories.map((m) => (
              <div
                key={m.id}
                className="p-4 bg-white border border-slate-200/90 rounded-xl shadow-sm hover:border-slate-300 transition-all flex flex-col gap-2.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider bg-indigo-50 text-indigo-700 border border-indigo-200/60 font-mono">
                      {m.category?.replace('_', ' ')}
                    </span>
                    <span className="font-semibold text-slate-900 text-xs">
                      {m.key}
                    </span>
                    <span className="text-[11px] text-slate-400 flex items-center gap-1 font-mono">
                      <Clock className="w-3 h-3" />
                      {new Date(m.created_at || Date.now()).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 text-slate-400">
                    {editingId === m.id ? (
                      <button
                        onClick={() => handleSaveEdit(m.id)}
                        className="p-1 hover:text-emerald-600 hover:bg-emerald-50 rounded"
                        title="Save Changes"
                      >
                        <Check className="w-4 h-4 text-emerald-600" />
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          setEditingId(m.id);
                          setEditValue(m.value);
                        }}
                        className="p-1 hover:text-indigo-600 hover:bg-indigo-50 rounded"
                        title="Edit Memory"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(m.id)}
                      className="p-1 hover:text-rose-600 hover:bg-rose-50 rounded"
                      title="Forget Memory"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {editingId === m.id ? (
                  <textarea
                    rows={2}
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    className="w-full p-2 bg-slate-50 border border-indigo-300 rounded-lg text-xs text-slate-800"
                  />
                ) : (
                  <p className="text-xs text-slate-700 leading-relaxed font-sans">{m.value}</p>
                )}

                <div className="flex items-center justify-between text-[11px] text-slate-400 border-t border-slate-100 pt-2 mt-1">
                  <span className="truncate max-w-sm">
                    Source: <span className="text-slate-600 font-mono">{m.provenance || 'natural conversation'}</span>
                  </span>
                  <div className="flex items-center gap-3">
                    <span>
                      Importance: <strong className="text-slate-700 font-mono">{(m.importance || 0.8).toFixed(1)}</strong>
                    </span>
                    <span>
                      Confidence: <strong className="text-slate-700 font-mono">{Math.round((m.confidence || 0.9) * 100)}%</strong>
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer info */}
        <div className="px-6 py-3 border-t border-slate-200 bg-slate-50 text-[11px] text-slate-500 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Strict User Isolation Enforced: Only user {userId} can read or update these memories.</span>
          </div>
          <span>Total: <strong>{filteredMemories.length}</strong> active memories</span>
        </div>
      </div>
    </div>
  );
}


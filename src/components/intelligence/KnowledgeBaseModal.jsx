import React, { useState, useEffect } from 'react';
import {
  FileText,
  X,
  Search,
  Upload,
  Trash2,
  BookOpen,
  Layers,
  Sparkles,
  CheckCircle2,
  FileSpreadsheet,
  AlertCircle,
  RefreshCw,
  ExternalLink,
} from 'lucide-react';

export function KnowledgeBaseModal({ isOpen, onClose }) {
  const [documents, setDocuments] = useState([]);
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [docChunks, setDocChunks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showUploadForm, setShowUploadForm] = useState(false);

  // New Document form state
  const [uploadData, setUploadData] = useState({
    title: '',
    docType: 'telematics_sop',
    content: '',
  });

  const fetchDocuments = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/ai/documents');
      if (res.ok) {
        const data = await res.json();
        setDocuments(data.documents || []);
      }
    } catch (err) {
      console.error('Failed to fetch documents:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchDocuments();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSelectDoc = async (doc) => {
    setSelectedDoc(doc);
    try {
      const res = await fetch(`/api/ai/documents/${doc.id}/chunks`);
      if (res.ok) {
        const data = await res.json();
        setDocChunks(data.chunks || []);
      }
    } catch (err) {
      console.error('Failed to load chunks:', err);
    }
  };

  const handleDeleteDoc = async (id, e) => {
    e.stopPropagation();
    try {
      const res = await fetch(`/api/ai/documents/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setDocuments((prev) => prev.filter((d) => d.id !== id));
        if (selectedDoc?.id === id) {
          setSelectedDoc(null);
          setDocChunks([]);
        }
      }
    } catch (err) {
      console.error('Failed to delete doc:', err);
    }
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!uploadData.title || !uploadData.content) return;

    try {
      const res = await fetch('/api/ai/documents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: uploadData.title,
          docType: uploadData.docType,
          content: uploadData.content,
        }),
      });

      if (res.ok) {
        const created = await res.json();
        setDocuments((prev) => [created, ...prev]);
        setShowUploadForm(false);
        setUploadData({ title: '', docType: 'telematics_sop', content: '' });
      }
    } catch (err) {
      console.error('Failed to upload document:', err);
    }
  };

  const handleDirectSearch = async () => {
    if (!searchQuery.trim()) return;
    setIsSearching(true);
    try {
      const res = await fetch('/api/ai/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: searchQuery, mode: 'knowledge' }),
      });
      if (res.ok) {
        const data = await res.json();
        setSearchResults(data.results || []);
      }
    } catch (err) {
      console.error('Direct search failed:', err);
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-5xl h-[85vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shadow-sm">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-slate-900 text-base">Knowledge Base & RAG Engine</h3>
                <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                  Ground Truth Documents
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Index PDFs, CSVs, SOPs, and fleet policies for citation-grounded multi-LLM retrieval
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={fetchDocuments}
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

        {/* Action Header */}
        <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 bg-white">
          <div className="flex items-center gap-2 flex-1 max-w-md">
            <div className="relative w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Test semantic RAG search across indexed chunks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleDirectSearch()}
                className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              />
            </div>
            <button
              onClick={handleDirectSearch}
              disabled={isSearching}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium rounded-lg transition-colors cursor-pointer"
            >
              Search
            </button>
          </div>

          <button
            onClick={() => setShowUploadForm(!showUploadForm)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs shadow-sm transition-colors cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>{showUploadForm ? 'Cancel' : 'Index Document / SOP'}</span>
          </button>
        </div>

        {/* Upload Form Modal Accordion */}
        {showUploadForm && (
          <form onSubmit={handleUploadSubmit} className="p-5 bg-emerald-50/50 border-b border-emerald-100 flex flex-col gap-3">
            <div className="text-xs font-semibold text-emerald-950 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-600" />
              Add Knowledge Artifact to RAG Index
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="md:col-span-2">
                <label className="text-[11px] font-medium text-slate-600 block mb-1">Document Title</label>
                <input
                  type="text"
                  placeholder="e.g. Surat Corridor Toll Emergency SOP 2026"
                  value={uploadData.title}
                  onChange={(e) => setUploadData({ ...uploadData, title: e.target.value })}
                  className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-800"
                  required
                />
              </div>
              <div>
                <label className="text-[11px] font-medium text-slate-600 block mb-1">Document Type</label>
                <select
                  value={uploadData.docType}
                  onChange={(e) => setUploadData({ ...uploadData, docType: e.target.value })}
                  className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-800"
                >
                  <option value="telematics_sop">Standard Operating Procedure</option>
                  <option value="policy">Fleet Safety & Incident Policy</option>
                  <option value="fleet_contract">Carrier Contract SLA</option>
                  <option value="inventory_spec">Cold Chain Specifications</option>
                  <option value="tabular_csv">CSV Data Index</option>
                </select>
              </div>
            </div>
            <div>
              <label className="text-[11px] font-medium text-slate-600 block mb-1">Document Text / Markdown / CSV Content</label>
              <textarea
                rows={5}
                placeholder="Paste the full text or CSV rows here. The engine will chunk with 350-token windows and 50-token semantic overlap..."
                value={uploadData.content}
                onChange={(e) => setUploadData({ ...uploadData, content: e.target.value })}
                className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 resize-none font-mono text-[11px]"
                required
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowUploadForm(false)}
                className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-200 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 text-xs bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 font-medium shadow-sm"
              >
                Chunk & Index Artifact
              </button>
            </div>
          </form>
        )}

        {/* Main Content Split Pane */}
        <div className="flex-1 flex overflow-hidden">
          {/* Left: Document List */}
          <div className="w-1/3 border-r border-slate-200 overflow-y-auto p-4 space-y-2 bg-slate-50/50">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-1 mb-2">
              Indexed Documents ({documents.length})
            </div>
            {documents.map((doc) => {
              const isSelected = selectedDoc?.id === doc.id;
              return (
                <div
                  key={doc.id}
                  onClick={() => handleSelectDoc(doc)}
                  className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-white border-emerald-500 shadow-sm ring-1 ring-emerald-500/30'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <FileText className={`w-4 h-4 ${isSelected ? 'text-emerald-600' : 'text-slate-400'}`} />
                      <span className="font-semibold text-slate-900 text-xs line-clamp-1">{doc.title}</span>
                    </div>
                    <button
                      onClick={(e) => handleDeleteDoc(doc.id, e)}
                      className="text-slate-300 hover:text-rose-600 p-0.5 rounded transition-colors"
                      title="Delete Document"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="flex items-center gap-2 mt-2 text-[10px] text-slate-500 font-mono">
                    <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 uppercase font-sans">
                      {doc.doc_type || 'DOC'}
                    </span>
                    <span>{doc.total_chunks || 1} chunks</span>
                    <span>•</span>
                    <span>{doc.total_tokens || 0} tokens</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right: Chunks Viewer or Search Results */}
          <div className="flex-1 overflow-y-auto p-6 bg-white space-y-4">
            {searchResults.length > 0 ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <Search className="w-4 h-4 text-emerald-600" />
                    Search Results for: <span className="text-emerald-700 italic font-medium">"{searchQuery}"</span>
                  </div>
                  <button
                    onClick={() => setSearchResults([])}
                    className="text-[11px] text-slate-400 hover:text-slate-600 font-medium"
                  >
                    Clear Results
                  </button>
                </div>
                {searchResults.map((res, i) => (
                  <div key={i} className="p-3.5 rounded-xl border border-emerald-200 bg-emerald-50/20 space-y-2">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-emerald-800">{res.title}</span>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-mono text-[10px]">
                        Similarity: {Math.round((res.similarity || 0.8) * 100)}%
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed font-sans">{res.content}</p>
                    <div className="text-[10px] font-mono text-slate-400">
                      Citation: <code className="bg-slate-100 px-1 py-0.5 rounded text-slate-700">[Doc: {res.title} #chunk_{res.chunk_index}]</code>
                    </div>
                  </div>
                ))}
              </div>
            ) : selectedDoc ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">{selectedDoc.title}</h4>
                    <p className="text-xs text-slate-400 font-mono mt-0.5">
                      Type: {selectedDoc.doc_type} | Chunks: {docChunks.length} | Token Size: ~{selectedDoc.total_tokens}
                    </p>
                  </div>
                  <span className="text-[11px] font-mono bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-lg border border-emerald-200 font-medium">
                    RAG Ready
                  </span>
                </div>

                <div className="space-y-3 mt-3">
                  {docChunks.map((chunk, idx) => (
                    <div key={chunk.id || idx} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
                      <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono">
                        <span className="font-bold text-slate-700">Chunk #{chunk.chunk_index + 1}</span>
                        <span>{chunk.token_count || 120} tokens</span>
                      </div>
                      <p className="text-xs text-slate-700 leading-relaxed font-sans">{chunk.chunk_text}</p>
                      <div className="text-[10px] font-mono text-slate-400">
                        Citation Ref: <code className="bg-white border px-1 py-0.5 rounded text-slate-600">[Doc: {selectedDoc.title} #chunk_{chunk.chunk_index + 1}]</code>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="py-24 text-center text-slate-400">
                <Layers className="w-12 h-12 mx-auto mb-2 opacity-30 text-emerald-400" />
                <p className="text-sm font-semibold text-slate-600">Select a document or test RAG search</p>
                <p className="text-xs text-slate-400 mt-1">Chunk sliding windows and metadata will be displayed here.</p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-200 bg-slate-50 text-[11px] text-slate-500 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Chunking strategy: 350-token sliding window with 50-token semantic overlap.</span>
          </div>
          <span>Total Documents: <strong>{documents.length}</strong></span>
        </div>
      </div>
    </div>
  );
}


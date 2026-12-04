import React, { useEffect, useState, useRef } from "react";
import { MessageSquare, Plus, RefreshCw, Pencil, Trash2, PanelLeftClose, PanelLeftOpen, Search, MoreVertical } from "lucide-react";
import ChatBox from "../components/ChatBox";
import { chatAPI } from "../api/apiClient";

interface SessionItem {
  session_uuid: string;
  title: string;
  created_at: string;
  last_active_at: string;
  report_id?: number | null;
}

const ChatbotPage: React.FC = () => {
  const [sessions, setSessions] = useState<SessionItem[]>([]);
  const [activeSession, setActiveSession] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [editingSessionUuid, setEditingSessionUuid] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [activeDropdownUuid, setActiveDropdownUuid] = useState<string | null>(null);

  const searchInputRef = useRef<HTMLInputElement>(null);

  const loadSessions = async () => {
    setLoading(true);
    try {
      const data = await chatAPI.sessions();
      setSessions(Array.isArray(data) ? data : data.sessions || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSessions();
  }, []);

  const handleNew = () => {
    setActiveSession(undefined);
  };

  const handleSessionChange = (uuid: string) => {
    setActiveSession(uuid);
    loadSessions();
  };

  const handleInlineSave = async (uuid: string) => {
    const trimmed = editingTitle.trim();
    if (!trimmed) {
      setEditingSessionUuid(null);
      return;
    }
    try {
      await chatAPI.renameSession(uuid, trimmed);
      setEditingSessionUuid(null);
      loadSessions();
    } catch (err) {
      console.error(err);
      alert("Failed to rename session");
    }
  };

  const handleDelete = async (uuid: string) => {
    if (!confirm("Are you sure you want to delete this session?")) return;
    try {
      await chatAPI.deleteSession(uuid);
      if (activeSession === uuid) {
        setActiveSession(undefined);
      }
      loadSessions();
    } catch (err) {
      console.error(err);
      alert("Failed to delete session");
    }
  };

  const handleSearchTrigger = () => {
    setSidebarOpen(true);
    setTimeout(() => {
      searchInputRef.current?.focus();
    }, 100);
  };

  // Filter sessions by search query
  const filteredSessions = sessions.filter((s) =>
    (s.title || "Untitled session").toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">PPNA Procurement Chatbot</h1>
        <p className="text-gray-600 mt-1">
          Ask follow-up questions about spend performance, savings attainment, vendor concentration risk,
          overdue AP aging, price variance, and recommended actions from published reports.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Sessions sidebar */}
        {sidebarOpen && (
          <div className="lg:col-span-1 bg-white border border-gray-200 rounded-lg shadow-sm">
            <div className="px-3 py-3 border-b border-gray-200 flex items-center justify-between">
              <h2 className="font-semibold text-gray-800 flex items-center gap-1 text-sm">
                <MessageSquare className="w-4 h-4 text-brand-600" />
                Sessions
              </h2>
              <div className="flex items-center gap-2">
                <button
                  onClick={loadSessions}
                  disabled={loading}
                  className="text-gray-500 hover:text-brand-600 transition"
                  title="Refresh"
                >
                  <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
                </button>
                <button
                  onClick={() => setSidebarOpen(false)}
                  className="text-gray-500 hover:text-brand-600 transition"
                  title="Hide Sessions Sidebar"
                >
                  <PanelLeftClose className="w-4 h-4 text-brand-600" />
                </button>
              </div>
            </div>

            <div className="p-2 space-y-2 border-b border-gray-100">
              <button
                onClick={handleNew}
                className="w-full px-3 py-2 bg-brand-600 text-white text-sm rounded-md hover:bg-brand-700 flex items-center justify-center gap-1"
              >
                <Plus className="w-4 h-4" /> New Chat
              </button>

              {/* Search Box in Main Sidebar */}
              <div className="relative">
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Search sessions..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full border border-gray-200 rounded-md pl-8 pr-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-brand-500 focus:border-brand-500"
                />
                <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div className="max-h-[60vh] overflow-y-auto">
              {filteredSessions.length === 0 && (
                <div className="text-center text-gray-400 text-xs py-6">No sessions found</div>
              )}
              {filteredSessions.map((s) => {
                const isEditing = editingSessionUuid === s.session_uuid;
                return (
                  <div
                    key={s.session_uuid}
                    className={`group relative flex items-center justify-between px-3 py-2 border-b border-gray-100 hover:bg-gray-50 transition ${
                      activeSession === s.session_uuid ? "bg-brand-50" : ""
                    }`}
                  >
                    {isEditing ? (
                      <div className="flex-1 mr-2" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="text"
                          value={editingTitle}
                          onChange={(e) => setEditingTitle(e.target.value)}
                          onBlur={() => handleInlineSave(s.session_uuid)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") handleInlineSave(s.session_uuid);
                            if (e.key === "Escape") setEditingSessionUuid(null);
                          }}
                          className="w-full border border-brand-500 rounded px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-brand-500"
                          autoFocus
                        />
                      </div>
                    ) : (
                      <div
                        onClick={() => setActiveSession(s.session_uuid)}
                        className="flex-1 min-w-0 cursor-pointer"
                      >
                        <div className="text-sm font-medium text-gray-800 truncate">
                          {s.title || "Untitled session"}
                        </div>
                        <div className="text-[10px] text-gray-500 mt-0.5 flex justify-between">
                          <span>{new Date(s.last_active_at || s.created_at).toLocaleDateString()}</span>
                          {s.report_id && <span>Report #{s.report_id}</span>}
                        </div>
                      </div>
                    )}

                    {!isEditing && (
                      <div className="relative">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveDropdownUuid(activeDropdownUuid === s.session_uuid ? null : s.session_uuid);
                          }}
                          className="p-1 hover:bg-gray-200 rounded text-gray-400 hover:text-gray-700 transition opacity-0 group-hover:opacity-100"
                          title="More options"
                        >
                          <MoreVertical className="w-3.5 h-3.5" />
                        </button>
                        
                        {/* Inline Tool Menu overlay - fits completely inside row height to prevent clipping */}
                        {activeDropdownUuid === s.session_uuid && (
                          <>
                            <div 
                              className="fixed inset-0 z-10 cursor-default" 
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveDropdownUuid(null);
                              }}
                            />
                            <div className="absolute right-6 top-1/2 -translate-y-1/2 h-8 bg-white border border-gray-200 rounded-lg shadow-md px-1.5 flex items-center gap-1.5 z-20">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setEditingSessionUuid(s.session_uuid);
                                  setEditingTitle(s.title || "Untitled session");
                                  setActiveDropdownUuid(null);
                                }}
                                className="p-1 hover:bg-gray-100 rounded text-slate-650 hover:text-brand-600 transition"
                                title="Rename"
                              >
                                <Pencil className="w-3.5 h-3.5 text-slate-500 hover:text-brand-600" />
                              </button>
                              <div className="w-px h-4 bg-gray-200" />
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDelete(s.session_uuid);
                                  setActiveDropdownUuid(null);
                                }}
                                className="p-1 hover:bg-red-50 rounded text-red-550 hover:text-red-600 transition"
                                title="Delete"
                              >
                                <Trash2 className="w-3.5 h-3.5 text-red-500" />
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Chat Area */}
        <div className={sidebarOpen ? "lg:col-span-3" : "lg:col-span-4 flex gap-4"}>
          {!sidebarOpen && (
            <div className="w-12 bg-white border border-gray-200 rounded-lg shadow-sm flex flex-col items-center py-4 gap-4 flex-shrink-0">
              <button
                onClick={() => setSidebarOpen(true)}
                className="p-1.5 hover:bg-gray-100 rounded text-gray-500 hover:text-brand-600 transition"
                title="Show Sessions Sidebar"
              >
                <PanelLeftOpen className="w-5 h-5 text-brand-600" />
              </button>
              <button
                onClick={handleNew}
                className="p-1.5 hover:bg-brand-50 rounded text-brand-600 transition border border-dashed border-slate-200 hover:border-brand-300"
                title="New Chat"
              >
                <Plus className="w-5 h-5" />
              </button>
              {/* Search Button in Mini Sidebar */}
              <button
                onClick={handleSearchTrigger}
                className="p-1.5 hover:bg-gray-100 rounded text-gray-500 hover:text-brand-600 transition"
                title="Search Sessions"
              >
                <Search className="w-5 h-5 text-brand-600" />
              </button>
            </div>
          )}
          <div className="flex-1 min-w-0">
            <ChatBox
              key={activeSession || "new"}
              sessionUuid={activeSession}
              onSessionChange={handleSessionChange}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatbotPage;

import React, { useEffect, useRef, useState } from "react";
import { Send, Bot, User, BookOpen, Loader2, PanelLeftOpen } from "lucide-react";
import { chatAPI, ChatResponse } from "../api/apiClient";

interface Message {
  role: "user" | "assistant";
  content: string;
  sources?: { title: string; snippet: string; type: string }[];
  ts: string;
}

interface Props {
  sessionUuid?: string;
  reportId?: number;
  onSessionChange?: (uuid: string) => void;
}

const ChatBox: React.FC<Props> = ({ sessionUuid, reportId, onSessionChange }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [currentSession, setCurrentSession] = useState<string | undefined>(sessionUuid);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setCurrentSession(sessionUuid);
  }, [sessionUuid]);

  useEffect(() => {
    if (currentSession) {
      loadHistory(currentSession);
    } else {
      setMessages([]);
    }
  }, [currentSession]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const loadHistory = async (uuid: string) => {
    try {
      const data = await chatAPI.history(uuid);
      const mapped: Message[] = data.messages.map((m) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
        sources: m.sources_json?.sources || [],
        ts: m.created_at,
      }));
      setMessages(mapped);
    } catch (err) {
      console.error("Failed to load history", err);
    }
  };

  const handleSend = async () => {
    const text = input.trim();
    if (!text || loading) return;

    const userMsg: Message = { role: "user", content: text, ts: new Date().toISOString() };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const resp: ChatResponse = await chatAPI.send({
        session_uuid: currentSession,
        report_id: reportId,
        message: text,
      });
      if (!currentSession) {
        setCurrentSession(resp.session_uuid);
        onSessionChange?.(resp.session_uuid);
      }
      const aiMsg: Message = {
        role: "assistant",
        content: resp.content,
        sources: resp.sources,
        ts: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `Error: ${err?.response?.data?.detail || err.message}`,
          ts: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col bg-white border border-gray-200 rounded-lg shadow-sm h-[calc(100vh-200px)]">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-200 bg-gray-50 rounded-t-lg flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bot className="w-5 h-5 text-brand-600" />
          <span className="font-semibold text-gray-800">MPNA Assistant</span>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {messages.length === 0 && !loading && (
          <div className="text-center text-gray-400 mt-12">
            <Bot className="w-12 h-12 mx-auto mb-3 text-gray-300" />
            <p className="text-sm">
              Ask anything about your manufacturing performance reports.
            </p>
            <p className="text-xs mt-2">
              e.g. "What drove the OEE decline at Plant A in Q3?"
            </p>
          </div>
        )}

        {messages.map((m, i) => (
          <div
            key={i}
            className={`flex gap-3 ${m.role === "user" ? "justify-end" : "justify-start"}`}
          >
            {m.role === "assistant" && (
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center">
                <Bot className="w-4 h-4 text-brand-600" />
              </div>
            )}
            <div
              className={`max-w-[75%] rounded-lg px-4 py-2 ${
                m.role === "user"
                  ? "bg-brand-600 text-white"
                  : "bg-gray-100 text-gray-800"
              }`}
            >
              <div className="whitespace-pre-wrap text-sm leading-relaxed">
                {m.content}
              </div>
              {m.sources && m.sources.length > 0 && (
                <div className="mt-3 pt-2 border-t border-gray-300/50">
                  <div className="flex items-center gap-1 text-xs font-semibold mb-1 opacity-80">
                    <BookOpen className="w-3 h-3" />
                    Sources
                  </div>
                  <ul className="space-y-1">
                    {m.sources.map((s, idx) => (
                      <li key={idx} className="text-xs opacity-80">
                        <span className="font-medium">[{s.type}]</span> {s.title}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            {m.role === "user" && (
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
                <User className="w-4 h-4 text-gray-600" />
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex gap-3 justify-start">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center">
              <Bot className="w-4 h-4 text-brand-600" />
            </div>
            <div className="bg-gray-100 rounded-lg px-4 py-2 flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-gray-500" />
              <span className="text-sm text-gray-500">Thinking…</span>
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="border-t border-gray-200 p-3 bg-white">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Ask about KPIs, plants, anomalies, recommendations…"
            className="flex-1 border border-gray-300 rounded-full px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
            disabled={loading}
          />
          <button
            onClick={handleSend}
            disabled={loading || !input.trim()}
            className="px-5 py-2.5 bg-brand-600 text-white rounded-full hover:bg-brand-700 disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center gap-2 transition shadow-sm"
          >
            <Send className="w-4 h-4" />
            Send
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatBox;

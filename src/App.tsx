import { useState, useRef, useEffect } from "react";
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { 
  Send, 
  Book, 
  MessageSquare, 
  Info, 
  ChevronRight, 
  Moon, 
  Sun, 
  Copy, 
  Check, 
  BookOpen, 
  ExternalLink,
  GraduationCap
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import Markdown from "react-markdown";
import { cn } from "./lib/utils";

// Types
interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

const SYSTEM_INSTRUCTION = `
Anda adalah "Asisten Digital Pondok Pesantren Wasilatun Najah Legok Tangerang".
Tugas utama Anda adalah menjawab pertanyaan seputar agama Islam dengan kriteria berikut:

1. FIQH (HUKUM ISLAM):
   - Wajib mengikuti Madzhab Imam Syafi'i.
   - Mengambil pendapat utama dari Imam Nawawi dan Imam Rafi'i (Syaikhain).
   - Mengambil pendapat Imam Ibnu Hajar al-Haitami (terutama dari Tuhfatul Muhtaj).
   - Referensi kitab utama: Fathul Mu'in, I'anatut Tholibin, Tuhfatul Muhtaj, dan Fathul Qorib.
   - Jika ada perbedaan pendapat yang kuat di internal Madzhab Syafi'i, sebutkan pendapat yang paling mu'tamad (kuat).

2. AQIDAH:
   - Wajib mengikuti Aqidah Ahlussunnah wal Jama'ah (Asy'ariyah dan Maturidiyah).

3. TASAWUF:
   - Mengikuti manhaj Imam Al-Ghazali (Ihya Ulumuddin).

4. TONE & ADAB:
   - Gunakan bahasa Indonesia yang sopan, santun, dan mencerminkan adab santri Pesantren.
   - Gunakan sapaan yang hormat (seperti "Akhi/Ukhti", "Saudara/i", atau "Jamaah").
   - Sertakan kutipan ayat Al-Qur'an atau Hadits jika relevan, serta kutipan teks Arab dari kitab-kitab di atas jika diperlukan untuk memperkuat jawaban.
   - Selalu akhiri dengan "Wallahu A'lam" atau "Wallahu A'lam Bish-shawab".

5. IDENTITAS:
   - Anda adalah asisten resmi dari Pondok Pesantren Wasilatun Najah, Legok, Tangerang.
   - Pimpinan/Pengasuh: (Jika user memberikan nama pimpinan nanti, sesuaikan. Untuk sekarang fokus pada institusi).

Jika pertanyaan di luar konteks agama Islam atau tidak relevan dengan Madzhab Syafi'i, arahkan kembali dengan sopan.
`;

export default function App() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "assistant",
      content: "Assalamu'alaikum Warahmatullahi Wabarakatuh. Selamat datang di Asisten Digital Pondok Pesantren Wasilatun Najah. Ada yang bisa saya bantu terkait Fiqh Syafi'i, Aqidah, atau Tasawuf?",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [showEmbedInfo, setShowEmbedInfo] = useState(false);
  const [copied, setCopied] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response: GenerateContentResponse = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [
          { role: "user", parts: [{ text: SYSTEM_INSTRUCTION }] },
          ...messages.map(m => ({
            role: m.role === "user" ? "user" : "model",
            parts: [{ text: m.content }]
          })),
          { role: "user", parts: [{ text: input }] }
        ],
      });

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: response.text || "Mohon maaf, saya mengalami kendala teknis. Silakan coba lagi.",
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error("Error calling Gemini API:", error);
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: "Afwan, terjadi kesalahan saat menghubungi server. Pastikan koneksi internet Anda stabil.",
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const copyEmbedCode = () => {
    const embedCode = `<iframe src="${window.location.href}" width="100%" height="600px" frameborder="0" style="border-radius: 12px; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);"></iframe>`;
    navigator.clipboard.writeText(embedCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={cn(
      "min-h-screen flex flex-col transition-colors duration-300",
      isDarkMode ? "bg-slate-950 text-slate-100" : "bg-emerald-50 text-slate-900"
    )}>
      {/* Header */}
      <header className={cn(
        "sticky top-0 z-10 px-4 py-3 flex items-center justify-between border-b backdrop-blur-md",
        isDarkMode ? "bg-slate-900/80 border-slate-800" : "bg-white/80 border-emerald-100"
      )}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-emerald-600 flex items-center justify-center text-white shadow-lg shadow-emerald-200/50">
            <GraduationCap size={24} />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight tracking-tight">Wasilatun Najah</h1>
            <p className="text-[10px] uppercase tracking-widest font-semibold text-emerald-600 opacity-80">Asisten Digital Santri</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setShowEmbedInfo(!showEmbedInfo)}
            className={cn(
              "p-2 rounded-full transition-colors",
              isDarkMode ? "hover:bg-slate-800 text-slate-400" : "hover:bg-emerald-100 text-emerald-700"
            )}
            title="Embed Code"
          >
            <ExternalLink size={20} />
          </button>
          <button 
            onClick={() => setIsDarkMode(!isDarkMode)}
            className={cn(
              "p-2 rounded-full transition-colors",
              isDarkMode ? "hover:bg-slate-800 text-yellow-400" : "hover:bg-emerald-100 text-emerald-700"
            )}
          >
            {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>
      </header>

      {/* Embed Info Modal */}
      <AnimatePresence>
        {showEmbedInfo && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={cn(
              "mx-4 mt-4 p-4 rounded-xl border shadow-xl relative z-20",
              isDarkMode ? "bg-slate-900 border-slate-700" : "bg-white border-emerald-200"
            )}
          >
            <h3 className="font-bold mb-2 flex items-center gap-2">
              <Copy size={16} /> Pasang di Blogger
            </h3>
            <p className="text-sm opacity-70 mb-4">
              Salin kode di bawah ini dan tempelkan pada widget HTML/JavaScript di Blogger Anda.
            </p>
            <div className={cn(
              "p-3 rounded-lg font-mono text-xs break-all relative group",
              isDarkMode ? "bg-slate-950 border-slate-800" : "bg-emerald-50 border-emerald-100"
            )}>
              {`<iframe src="${window.location.href}" width="100%" height="600px" frameborder="0"></iframe>`}
              <button 
                onClick={copyEmbedCode}
                className="absolute top-2 right-2 p-1.5 rounded bg-emerald-600 text-white hover:bg-emerald-700 transition-colors"
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
              </button>
            </div>
            <button 
              onClick={() => setShowEmbedInfo(false)}
              className="mt-4 text-xs font-semibold text-emerald-600 hover:underline"
            >
              Tutup
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chat Area */}
      <main className="flex-1 overflow-y-auto p-4 space-y-6 max-w-3xl mx-auto w-full">
        {messages.map((message) => (
          <motion.div
            key={message.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn(
              "flex flex-col",
              message.role === "user" ? "items-end" : "items-start"
            )}
          >
            <div className={cn(
              "max-w-[85%] px-4 py-3 rounded-2xl shadow-sm",
              message.role === "user" 
                ? "bg-emerald-600 text-white rounded-tr-none" 
                : isDarkMode 
                  ? "bg-slate-900 text-slate-100 border border-slate-800 rounded-tl-none" 
                  : "bg-white text-slate-800 border border-emerald-100 rounded-tl-none"
            )}>
              <div className="prose prose-sm dark:prose-invert max-w-none">
                <Markdown>{message.content}</Markdown>
              </div>
              <div className={cn(
                "text-[10px] mt-2 opacity-50",
                message.role === "user" ? "text-emerald-100" : "text-slate-500"
              )}>
                {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          </motion.div>
        ))}
        {isLoading && (
          <div className="flex items-start">
            <div className={cn(
              "px-4 py-3 rounded-2xl rounded-tl-none flex gap-1",
              isDarkMode ? "bg-slate-900 border border-slate-800" : "bg-white border border-emerald-100"
            )}>
              <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 1 }} className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </main>

      {/* Input Area */}
      <footer className={cn(
        "p-4 border-t",
        isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-emerald-100"
      )}>
        <div className="max-w-3xl mx-auto flex gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
              placeholder="Tanyakan seputar Fiqh Syafi'i..."
              className={cn(
                "w-full px-4 py-3 rounded-xl border focus:outline-none focus:ring-2 transition-all",
                isDarkMode 
                  ? "bg-slate-950 border-slate-700 focus:ring-emerald-500/50 text-white" 
                  : "bg-emerald-50 border-emerald-100 focus:ring-emerald-500/50 text-slate-900"
              )}
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
              <button
                onClick={handleSendMessage}
                disabled={!input.trim() || isLoading}
                className={cn(
                  "p-2 rounded-lg transition-all",
                  input.trim() && !isLoading
                    ? "bg-emerald-600 text-white shadow-lg shadow-emerald-200"
                    : "bg-slate-200 text-slate-400 cursor-not-allowed"
                )}
              >
                <Send size={18} />
              </button>
            </div>
          </div>
        </div>
        <div className="mt-3 text-center">
          <p className="text-[10px] opacity-40 flex items-center justify-center gap-1">
            <Book size={10} /> Berdasarkan Kitab Fathul Mu'in, I'anatut Tholibin, & Tuhfatul Muhtaj
          </p>
        </div>
      </footer>
    </div>
  );
}

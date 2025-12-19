"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { 
  Menu, X, Send, Image as ImageIcon, 
  Trash2, Download, Zap, 
  Bot, User, CornerDownLeft, Code, Presentation, 
  MessageSquare, Check
} from "lucide-react";
import hljs from "highlight.js";
import "highlight.js/styles/atom-one-dark.css";
import AdUnit from "@/components/AdUnit"; 
import SlideViewer from "@/components/SlideViewer";

const CopyButton = ({ code }) => {
  const [isCopied, setIsCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy', err);
    }
  };

  return (
    <button 
      onClick={handleCopy}
      className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition group"
    >
      {isCopied ? (
        <>
          <Check size={14} className="text-green-500" />
          <span className="text-green-500 font-medium">Copied!</span>
        </>
      ) : (
        <>
          <span className="group-hover:underline">Copy</span>
        </>
      )}
    </button>
  );
};

const ImageMessage = ({ content, variant }) => {
  const [downloaded, setDownloaded] = useState(false);

  const handleDownload = async (e) => {
    e.preventDefault();
    setDownloaded(true);

    try {
      const response = await fetch(content);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `kuli-it-${variant}-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Download failed", error);
      window.open(content, '_blank');
    }

    setTimeout(() => setDownloaded(false), 2000);
  };

  return (
    <div className="group relative rounded-xl overflow-hidden border border-[#333] bg-black inline-block">
      <img src={content} alt="Generated" className="w-full h-auto object-cover max-h-[500px]" />
      
      <div className={`absolute top-2 right-2 bg-green-600/90 text-white text-xs px-3 py-1 rounded-full backdrop-blur-sm transition-all duration-300 ${downloaded ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2 pointer-events-none'}`}>
        Downloading...
      </div>

      <div className="absolute bottom-0 left-0 right-0 bg-black/80 backdrop-blur-sm p-3 flex justify-between items-center opacity-0 group-hover:opacity-100 transition-opacity">
        <span className="text-xs text-gray-400 capitalize">{variant} Style</span>
        <button 
          onClick={handleDownload}
          className={`p-2 rounded-lg transition-colors ${downloaded ? 'bg-green-500/20 text-green-400' : 'bg-white/10 hover:bg-white/20 text-white'}`}
        >
          {downloaded ? <Check size={16} /> : <Download size={16} />}
        </button>
      </div>
    </div>
  );
};

const BotMessage = ({ content, animate, onComplete }) => {
  const [displayedContent, setDisplayedContent] = useState(animate ? "" : content);
  const containerRef = useRef(null);
  
  useEffect(() => {
    if (!animate) {
        setDisplayedContent(content);
        return;
    }

    let index = 0;
    const intervalId = setInterval(() => {
      setDisplayedContent((prev) => content.slice(0, index + 1));
      index++;
      if (index === content.length) {
        clearInterval(intervalId);
        if (onComplete) onComplete();
      }
    }, 5); 

    return () => clearInterval(intervalId);
  }, [content, animate, onComplete]);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.querySelectorAll('pre code').forEach((block) => {
          block.removeAttribute('data-highlighted');
          hljs.highlightElement(block);
      });
    }
  }, [displayedContent]);

  const parts = displayedContent.split("```");

  return (
    <div className="space-y-4" ref={containerRef}>
      {parts.map((part, index) => {
        if (index % 2 === 1) {
          const firstLineBreak = part.indexOf('\n');
          let language = 'plaintext';
          let code = part;

          if (firstLineBreak !== -1) {
             const potentialLang = part.slice(0, firstLineBreak).trim();
             if (potentialLang && !potentialLang.includes(' ')) {
                language = potentialLang;
                code = part.slice(firstLineBreak + 1);
             }
          }

          return (
            <div key={index} className="rounded-lg overflow-hidden bg-[#1e1e1e] border border-[#333] my-2">
              <div className="flex justify-between items-center px-4 py-2 bg-[#252526] border-b border-[#333]">
                <span className="text-xs font-mono text-gray-400 lowercase">{language || 'code'}</span>
                <CopyButton code={code} />
              </div>
              <pre className="!m-0 !p-4 overflow-x-auto">
                <code className={`language-${language} !bg-transparent !p-0 text-sm`}>
                  {code}
                </code>
              </pre>
            </div>
          );
        }
        
        return (
          <div key={index} className="whitespace-pre-wrap break-words">
            {part}
          </div>
        );
      })}
    </div>
  );
};

export default function Home() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  
  const [mode, setMode] = useState("text"); 
  const [textVariant, setTextVariant] = useState("normal");
  const [imageVariant, setImageVariant] = useState("normal");

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  const scrollRef = useRef(null);
  const textareaRef = useRef(null); 

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  useEffect(() => {
    if (textareaRef.current) {
        textareaRef.current.style.height = 'auto'; 
        textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [input]);

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!input.trim()) return;

    const currentInput = input;
    const currentVariant = mode === 'text' ? textVariant : imageVariant;
    
    setInput("");
    if (textareaRef.current) textareaRef.current.style.height = 'auto'; 
    
    setMessages(prev => [...prev, { role: "user", content: currentInput, type: "text" }]);
    setLoading(true);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
            prompt: currentInput, 
            mode: mode,
            variant: currentVariant
        }),
      });

      const data = await res.json();
      
      if (res.ok) {
        setMessages(prev => [...prev, { 
            role: "bot", 
            content: data.result, 
            type: data.type, 
            variant: data.variant,
            animate: true 
        }]);
      } else {
        throw new Error(data.details || "Gagal memuat");
      }
    } catch (err) {
      setMessages(prev => [...prev, { role: "bot", content: "Coba lagi yang lebih pendek dan mudah dipahami.", type: "text", isError: true }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && e.ctrlKey) {
        e.preventDefault();
        handleSubmit();
    }
  };

  const handleAnimationComplete = (index) => {
    setMessages(prev => prev.map((msg, i) => 
      i === index ? { ...msg, animate: false } : msg
    ));
  };

  return (
    <div className="flex flex-col h-screen bg-[#131314] text-[#e3e3e3] font-sans overflow-hidden">
      
      <header className="h-16 flex-shrink-0 border-b border-[#333] bg-[#1e1f20] flex items-center justify-between px-4 z-30">
        <div className="flex items-center gap-3">
          <button onClick={() => setMobileMenuOpen(true)} className="lg:hidden p-2 text-gray-400">
            <Menu size={24} />
          </button>
          <span className="font-bold text-xl tracking-tight text-white hidden md:block">KULI IT <span className="text-blue-500">BOT</span></span>
          <span className="font-bold text-lg tracking-tight text-white md:hidden">KULI IT</span>
        </div>
        
        <div className="hidden md:block w-[400px] h-[50px]">
           <AdUnit size="horizontal" className="w-full h-full rounded bg-[#252627]" />
        </div>

        <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded bg-green-900/30 text-green-400 text-xs font-bold border border-green-800 uppercase tracking-wide">Free</span>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden relative">
        
        <aside className={`absolute lg:relative w-[280px] h-full bg-[#18181b] border-r border-[#333] transform transition-transform duration-300 z-40 ${mobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
            <div className="p-4 flex flex-col h-full">
                <div className="flex justify-between items-center mb-6 lg:hidden">
                    <span className="font-bold text-gray-400">Menu</span>
                    <button onClick={() => setMobileMenuOpen(false)}><X size={20} /></button>
                </div>

                <button 
                  onClick={() => { setMessages([]); setMobileMenuOpen(false); }}
                  className="w-full flex items-center justify-center gap-2 bg-[#2d2e30] hover:bg-[#3c4043] py-3 rounded-full transition-colors mb-6 text-sm font-medium border border-[#333]"
                >
                    <Trash2 size={16} /> Reset Chat
                </button>

                <div className="flex-1 overflow-y-auto space-y-6">
                    <div>
                        <div className="px-1 text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Main Mode</div>
                        <div className="grid grid-cols-2 gap-2">
                            <button 
                                onClick={() => setMode('text')} 
                                className={`flex items-center justify-center gap-2 py-2 rounded-lg text-sm border ${mode === 'text' ? 'bg-blue-600/20 border-blue-600 text-blue-400' : 'bg-[#27272a] border-transparent text-gray-400'}`}
                            >
                                <Zap size={16} /> Text
                            </button>
                            <button 
                                onClick={() => setMode('image')} 
                                className={`flex items-center justify-center gap-2 py-2 rounded-lg text-sm border ${mode === 'image' ? 'bg-purple-600/20 border-purple-600 text-purple-400' : 'bg-[#27272a] border-transparent text-gray-400'}`}
                            >
                                <ImageIcon size={16} /> Image
                            </button>
                        </div>
                    </div>

                    <div className="animate-in fade-in slide-in-from-left-2 duration-300">
                        <div className="px-1 text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                            {mode === 'text' ? 'Assistant Type' : 'Art Style'}
                        </div>
                        
                        {mode === 'text' ? (
                            <div className="space-y-2">
                                <button onClick={() => setTextVariant('normal')} className={`w-full text-left px-3 py-3 rounded-lg text-sm border flex items-center gap-3 transition-all ${textVariant === 'normal' ? 'bg-[#27272a] border-emerald-500 text-white shadow-lg shadow-emerald-900/10' : 'border-transparent text-gray-400 hover:bg-[#27272a]'}`}>
                                    <MessageSquare size={18} className={textVariant === 'normal' ? 'text-emerald-500' : 'text-gray-500'}/> 
                                    <span>Normal / Chat</span>
                                </button>
                                <button onClick={() => setTextVariant('vibe_code')} className={`w-full text-left px-3 py-3 rounded-lg text-sm border flex items-center gap-3 transition-all ${textVariant === 'vibe_code' ? 'bg-[#27272a] border-blue-500 text-white shadow-lg shadow-blue-900/10' : 'border-transparent text-gray-400 hover:bg-[#27272a]'}`}>
                                    <Code size={18} className={textVariant === 'vibe_code' ? 'text-blue-500' : 'text-gray-500'}/> 
                                    <span>Vibe Code</span>
                                </button>
                                <button onClick={() => setTextVariant('presentation')} className={`w-full text-left px-3 py-3 rounded-lg text-sm border flex items-center gap-3 transition-all ${textVariant === 'presentation' ? 'bg-[#27272a] border-orange-500 text-white shadow-lg shadow-orange-900/10' : 'border-transparent text-gray-400 hover:bg-[#27272a]'}`}>
                                    <Presentation size={18} className={textVariant === 'presentation' ? 'text-orange-500' : 'text-gray-500'}/> 
                                    <span>Ide Presentasi</span>
                                </button>
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 gap-2">
                                {['normal', 'anime', 'photorealistic', 'cyberpunk', '3d'].map(style => (
                                    <button 
                                        key={style}
                                        onClick={() => setImageVariant(style)}
                                        className={`text-xs capitalize py-2 rounded-lg border flex items-center justify-center gap-2 ${imageVariant === style ? 'bg-[#27272a] border-purple-500 text-white' : 'bg-[#18181b] border-transparent text-gray-400 hover:bg-[#27272a]'}`}
                                    >
                                        {style}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                <div className="mt-auto border-t border-[#333] pt-4">
                    <Link href="/docs" className="flex items-center justify-center gap-2 w-full py-3 bg-[#1e1f20] hover:bg-black rounded-lg text-sm text-gray-400 hover:text-white transition-colors border border-[#333]">
                        <span className="font-mono text-xs">{'</>'}</span> API Docs
                    </Link>
                </div>
            </div>
        </aside>

        {mobileMenuOpen && <div className="fixed inset-0 bg-black/60 z-30 lg:hidden" onClick={() => setMobileMenuOpen(false)} />}

        <main className="flex-1 flex flex-col min-w-0 bg-[#131314] relative">
            <div className="flex-1 overflow-y-auto p-4 md:p-6 scroll-smooth">
                {messages.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center space-y-8 animate-in fade-in duration-500 pb-20">
                        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center shadow-lg shadow-blue-900/20">
                            <Bot size={40} className="text-white"/>
                        </div>
                        <div className="text-center space-y-2 max-w-md px-4">
                            <h2 className="text-2xl font-semibold text-white">Kuli IT Bot</h2>
                            <p className="text-gray-400">Pilih mode di sidebar kiri dan mulai percakapan.</p>
                        </div>
                        <AdUnit size="horizontal" className="w-[300px] h-[250px] md:w-[600px] md:h-[90px] rounded-lg opacity-90 border border-[#333]" />
                    </div>
                ) : (
                    <div className="max-w-6xl mx-auto space-y-6 pb-20">
                        {messages.map((msg, i) => (
                            <div key={i} className={`flex gap-3 md:gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                                <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center ${msg.role === 'user' ? 'bg-[#3c4043]' : 'bg-blue-600'}`}>
                                    {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                                </div>
                                
                                <div className={`relative max-w-[90%] lg:max-w-[85%] p-3 md:p-4 rounded-2xl text-sm md:text-base leading-relaxed overflow-hidden ${
                                    msg.role === 'user' ? 'bg-[#2d2e30] text-white rounded-tr-sm' : 'bg-transparent text-gray-100 pl-0 pt-1 w-full'
                                }`}>
                                    
                                    {msg.type === 'text' && msg.variant === 'presentation' && (
                                        <div className="w-full">
                                            <div className="flex items-center gap-2 mb-4 text-orange-400 bg-orange-900/10 p-2 rounded-lg border border-orange-900/30 w-fit">
                                                <Presentation size={18} />
                                                <span className="font-bold text-xs">PITCH DECK GENERATED</span>
                                            </div>
                                            <SlideViewer jsonData={msg.content} />
                                        </div>
                                    )}

                                    {msg.type === 'text' && msg.variant !== 'presentation' && (
                                        msg.role === 'bot' ? (
                                            <BotMessage 
                                                content={msg.content} 
                                                animate={msg.animate} 
                                                onComplete={() => handleAnimationComplete(i)}
                                            />
                                        ) : (
                                            <BotMessage content={msg.content} animate={false} />
                                        )
                                    )}
                                    
                                    {msg.type === 'image' && (
                                        <ImageMessage content={msg.content} variant={msg.variant} />
                                    )}

                                    {msg.isError && (
                                    <div
                                        role="alert"
                                        aria-live="assertive"
                                        className="bg-black-50 border border-red-400 text-red-300 px-4 py-3 rounded-md mt-2 flex items-start"
                                        aria-label="Error"
                                    >
                                        <span className="font-semibold mr-2">Error:</span>
                                        <span>Terjadi Kesalahan..</span>
                                    </div>
                                    )}

                                    
                                </div>
                            </div>
                        ))}
                        {loading && (
                            <div className="flex gap-4">
                                <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center animate-pulse"><Bot size={16} /></div>
                                <div className="pt-2 text-gray-400 text-sm animate-pulse">Thinking…</div>
                            </div>
                        )}
                        <div ref={scrollRef} />
                    </div>
                )}
            </div>

            <div className="p-4 bg-[#131314] border-t border-[#333] z-10 w-full">
                <div className="max-w-3xl mx-auto relative">
                    <form onSubmit={handleSubmit} className="relative flex items-end bg-[#1e1f20] border border-[#3c4043] rounded-xl shadow-lg focus-within:border-blue-500 transition-colors p-2">
                        <div className="pl-3 pb-3 pr-2 text-gray-500">
                           {mode === 'image' ? <ImageIcon size={20} className="text-purple-400" /> : 
                            textVariant === 'presentation' ? <Presentation size={20} className="text-orange-400"/> :
                            textVariant === 'vibe_code' ? <Code size={20} className="text-blue-400" /> :
                            <MessageSquare size={20} className="text-emerald-400" />}
                        </div>
                        
                        <textarea
                            ref={textareaRef}
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder={
                                mode === 'image' ? `Deskripsikan gambar (${imageVariant})...` : 
                                textVariant === 'presentation' ? "Topik bisnis/produk..." :
                                textVariant === 'vibe_code' ? "Tanya coding..." :
                                "Kirim pesan..."
                            }
                            rows={1}
                            className="flex-1 bg-transparent border-none text-white py-3 px-2 focus:ring-0 focus:outline-none placeholder:text-gray-500 min-w-0 resize-none max-h-[200px] overflow-y-auto"
                            style={{ minHeight: '44px' }}
                        />

                        <button 
                            type="submit" 
                            disabled={!input.trim() || loading}
                            className="mb-1 p-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-full disabled:opacity-50 disabled:cursor-not-allowed transition flex-shrink-0"
                        >
                            <Send size={18} />
                        </button>
                    </form>
                    <div className="text-center mt-2 text-[10px] text-gray-600 flex justify-center items-center gap-2">
                        <span>Enter = Baris Baru</span>
                        <span className="w-1 h-1 rounded-full bg-gray-700"></span>
                        <span className="flex items-center gap-1">Ctrl + Enter <CornerDownLeft size={10} /> = Kirim</span>
                    </div>
                </div>
            </div>
        </main>

        <aside className="hidden xl:block w-[300px] h-full bg-[#131314] border-l border-[#333] p-4 flex-shrink-0">
            <div className="sticky top-4 flex flex-col items-center">
                <div className="text-xs font-bold text-gray-500 text-center mb-2 tracking-widest">ADVERTISEMENT</div>
                <AdUnit size="vertical" className="w-[290px] h-96  rounded-lg bg-[#1e1f20]" />
            </div>
        </aside>
      
      </div>
    </div>
  );
}
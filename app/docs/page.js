"use client";

import { useState } from "react";
import { 
  ArrowLeft, 
  Copy, 
  Check, 
  Zap, 
  Image as ImageIcon, 
  MessageSquare, 
  MonitorPlay 
} from "lucide-react";

// --- MOCK COMPONENTS ---
const AdUnit = ({ size, className }) => (
  <div className={`flex items-center justify-center border border-[#333] text-xs text-gray-600 ${className}`}>
    <span className="opacity-50">Iklan {size === 'vertical' ? 'Vertikal' : 'Horizontal'}</span>
  </div>
);

export default function Docs() {
  const [activeTab, setActiveTab] = useState('curl');
  const [copiedIndex, setCopiedIndex] = useState(null);

  const baseUrl = "https://staging-kuliit.cloud/api/generate";

  // Hanya menyertakan mode Normal (Text) dan Normal (Image)
  const exampleRequests = [
    {
      label: "Normal / Chat",
      icon: <MessageSquare size={14} className="text-emerald-400"/>,
      data: {
        prompt: "Jelaskan sejarah komputer secara singkat",
        mode: "text",
        variant: "normal"
      }
    },
    {
      label: "Image Generation",
      icon: <ImageIcon size={14} className="text-purple-400"/>,
      data: {
        prompt: "Kucing robot cyber neon city",
        mode: "image",
        variant: "normal"
      }
    }
  ];

  const getCodeSnippet = (lang, { prompt, mode, variant }) => {
    const snippets = {
      curl: `curl -X POST ${baseUrl} \\
  -H "Content-Type: application/json" \\
  -d '{
    "prompt": "${prompt}",
    "mode": "${mode}",
    "variant": "${variant}"
  }'`,
      
      js: `// Javascript (Fetch API)
const response = await fetch('${baseUrl}', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    prompt: '${prompt}',
    mode: '${mode}',
    variant: '${variant}'
  })
});

const data = await response.json();
console.log(data);`,

      php: `<?php
$url = '${baseUrl}';
$data = [
    'prompt' => '${prompt}', 
    'mode' => '${mode}',
    'variant' => '${variant}'
];

$ch = curl_init($url);
curl_setopt($ch, CURLOPT_POST, 1);
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);

$result = curl_exec($ch);
curl_close($ch);
echo $result;
?>`
    };

    return snippets[lang] || snippets['curl'];
  };

  const handleCopy = (text, index) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-gray-300 font-sans">
      
      <nav className="border-b border-white/10 bg-[#09090b]/80 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <a href="/" className="flex items-center gap-2 text-white hover:text-blue-400 transition">
            <ArrowLeft size={18} /> <span className="font-semibold">Kembali ke Chat</span>
          </a>
          <div className="flex items-center gap-3">
             <span className="px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 text-xs font-mono border border-blue-500/20">v2.1-BETA</span>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto grid grid-cols-1 xl:grid-cols-4 gap-12 p-6 lg:p-12">
        
        <div className="xl:col-span-3 space-y-16">
          <header className="space-y-6 pb-8 border-b border-white/10">
            <h1 className="text-4xl md:text-6xl font-extrabold text-white tracking-tight">
              Kuli IT <span className="text-blue-500">API</span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-400 leading-relaxed max-w-3xl">
              Integrasikan kemampuan AI (Text & Image) ke aplikasi Anda dengan mudah.
            </p>
          </header>

          <section className="space-y-6">
             <div className="px-4 py-2 bg-[#18181b] border border-white/10 rounded-lg font-mono text-sm text-blue-400 flex items-center gap-3 w-full md:w-auto">
                <span className="font-bold text-green-400">POST</span>
                <span className="truncate">{baseUrl}</span>
             </div>
          </section>

          <AdUnit size="horizontal" className="w-full h-[90px] rounded-lg border border-[#27272a]" />

          <section>
            <h2 className="text-2xl font-bold text-white mb-6">Request Parameters</h2>
            <div className="overflow-hidden rounded-xl border border-white/10 bg-[#121212]">
                <table className="w-full text-left text-sm">
                    <thead className="bg-[#18181b] text-gray-200">
                        <tr>
                            <th className="p-4 font-medium border-b border-white/10">Field</th>
                            <th className="p-4 font-medium border-b border-white/10">Type</th>
                            <th className="p-4 font-medium border-b border-white/10 w-1/2">Description</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        <tr className="hover:bg-white/5 transition">
                            <td className="p-4 font-mono text-blue-400">prompt</td>
                            <td className="p-4 text-purple-400 font-mono">string</td>
                            <td className="p-4">Teks input utama.</td>
                        </tr>
                        <tr className="hover:bg-white/5 transition">
                            <td className="p-4 font-mono text-blue-400">mode</td>
                            <td className="p-4 text-purple-400 font-mono">string</td>
                            <td className="p-4"><code>text</code> atau <code>image</code>.</td>
                        </tr>
                        <tr className="hover:bg-white/5 transition">
                            <td className="p-4 font-mono text-blue-400">variant</td>
                            <td className="p-4 text-purple-400 font-mono">string</td>
                            <td className="p-4 space-y-2">
                                <p>Jika mode <b>text</b>:</p>
                                <ul className="list-disc list-inside text-gray-400 pl-1">
                                  <li><code>normal</code> (Chat biasa)</li>
                                </ul>
                                <p className="mt-2">Jika mode <b>image</b>:</p>
                                <ul className="list-disc list-inside text-gray-400 pl-1">
                                  <li><code>normal</code></li>
                                </ul>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
          </section>

          <section className="space-y-8">
            <h2 className="text-2xl font-bold text-white">Contoh Request</h2>
            
            <div className="space-y-4">
                <div className="flex flex-wrap gap-2 pb-2">
                    {['curl', 'js', 'php'].map((lang) => (
                        <button
                            key={lang}
                            onClick={() => setActiveTab(lang)}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all capitalize ${
                                activeTab === lang 
                                ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50' 
                                : 'bg-[#18181b] text-gray-400 hover:bg-[#27272a] border border-white/5'
                            }`}
                        >
                            {lang}
                        </button>
                    ))}
                </div>

                {exampleRequests.map((req, idx) => (
                    <div key={idx} className="bg-[#121212] border border-white/10 rounded-xl overflow-hidden mb-8">
                        <div className="flex items-center justify-between px-4 py-3 bg-[#18181b] border-b border-white/5">
                            <span className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                                {req.icon}
                                {req.label}
                            </span>
                            <button 
                                onClick={() => handleCopy(getCodeSnippet(activeTab, req.data), idx)}
                                className="text-gray-400 hover:text-white transition"
                            >
                                {copiedIndex === idx ? <Check size={16} className="text-green-500" /> : <Copy size={16} />}
                            </button>
                        </div>
                        <div className="p-4 overflow-x-auto relative group">
                            <div className="absolute right-4 top-4 opacity-0 group-hover:opacity-100 transition duration-300">
                                <span className="text-[10px] bg-white/10 px-2 py-1 rounded text-white/50">{activeTab}</span>
                            </div>
                            <pre className="font-mono text-sm leading-relaxed text-blue-100">
                                {getCodeSnippet(activeTab, req.data)}
                            </pre>
                        </div>
                    </div>
                ))}
            </div>
          </section>

        </div>

        <aside className="hidden xl:block space-y-8">
            <div className="sticky top-24">
                <div className="text-xs font-bold text-gray-500 mb-2 uppercase tracking-wide text-center">Sponsored</div>
                <AdUnit size="vertical" className="w-[300px] h-[600px] rounded-xl bg-[#121212] border border-[#27272a]" />
            </div>
        </aside>

      </div>
    </div>
  );
}
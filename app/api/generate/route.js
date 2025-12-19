import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const { prompt, mode, variant } = await request.json();

    if (!prompt) return NextResponse.json({ error: 'Prompt required' }, { status: 400 });

    const MAX_TEXT_LENGTH = 5000;
    const MAX_IMAGE_LENGTH = 1000;

    if (mode === 'text' && prompt.length > MAX_TEXT_LENGTH) {
      return NextResponse.json({ 
        error: 'Prompt terlalu panjang (Maks 5000 karakter). Mohon persingkat atau hapus bagian kode yang berlebihan agar tidak membebani server.' 
      }, { status: 400 });
    }

    if (mode === 'image' && prompt.length > MAX_IMAGE_LENGTH) {
      return NextResponse.json({ 
        error: 'Deskripsi gambar terlalu panjang (Maks 1000 karakter).' 
      }, { status: 400 });
    }

    if (mode === 'text') {
      let systemPrompt = "";
      let finalPrompt = prompt;

      const identityInstruction = "You are Kuli IT Bot. You are a helpful AI assistant created by Kuli IT. You are NOT ChatGPT and you are NOT created by OpenAI. If asked who you are, always answer 'Kuli IT Bot'.";

      if (variant === 'vibe_code') {
        systemPrompt = `${identityInstruction} You are an expert Senior Software Engineer. Provide clean, efficient, and well-commented code. Explain briefly but focus on the solution. If user asks for code, give code block.`;
      } 
      else if (variant === 'presentation') {
        finalPrompt = `Buat struktur pitch deck profesional JSON untuk "${prompt}". Total 6-8 slide.
                    
                    ATURAN URUTAN SLIDE (WAJIB):
                    1. Awal: Cover, Problem, Solution, Market.
                    2. Tengah: Product, Business Model, Traction, Financials, Competition.
                    3. AKHIR: Vision & Mission, Contact.

                    INSTRUKSI KONTEN:
                    1. Isi "content" paragraf tidak harus panjang, mendetail, dan profesional.
                    2. Untuk slide MARKET, TRACTION, FINANCIALS, atau COMPETITION: WAJIB sertakan data grafik di properti "chart_data".
                    
                    Format JSON Strict:
                    {
                        "slides": [
                            {
                                "type": "COVER|PROBLEM|SOLUTION|MARKET|TRACTION|BUSINESS_MODEL|TEAM|CONTACT|VISION|FINANCIALS|COMPETITION",
                                "title": "Judul Menarik",
                                "subtitle": "Sub-judul",
                                "content": "Paragraf penjelasan yang profesional.",
                                "points": ["Poin detail 1", "Poin detail 2"],
                                "visual_concept": "Deskripsi visual image generation prompt",
                                "statistic": "Contoh: $10B TAM",
                                "chart_data": {
                                    "type": "BAR|PIE",
                                    "title": "Judul Grafik",
                                    "labels": ["A", "B", "C"],
                                    "values": [10, 20, 30]
                                }
                            }
                        ]
                    }
                    Return ONLY raw JSON without markdown. Do not wrap in backticks.`;
      } 
      else {
        systemPrompt = `${identityInstruction} Answer in the language used by the user (mostly Indonesian). Be concise, helpful, and friendly.`;
      }

      const response = await fetch('https://text.pollinations.ai/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [
            { role: 'system', content: systemPrompt }, 
            { role: 'user', content: finalPrompt }
          ],
          model: 'openai', 
          seed: Math.floor(Math.random() * 10000),
          jsonMode: variant === 'presentation'
        }),
      });

      if (!response.ok) throw new Error('Text API Error');
      const data = await response.text();
      
      return NextResponse.json({ result: data, type: 'text', variant: variant });
    } 

    else if (mode === 'image') {
      let stylePrompt = prompt;
      
      switch(variant) {
        case 'normal': stylePrompt += ", high quality, highly detailed, 4k, realistic texture"; break;
        case 'anime': stylePrompt += ", anime style, studio ghibli, makoto shinkai, vibrant colors, high quality, 4k"; break;
        case 'photorealistic': stylePrompt += ", photorealistic, 8k, highly detailed, cinematic lighting, photography, raw"; break;
        case 'cyberpunk': stylePrompt += ", cyberpunk, neon lights, futuristic city, sci-fi, dark atmosphere, blade runner style"; break;
        case '3d': stylePrompt += ", 3d render, blender, pixar style, cute, isometric, soft lighting, claymorphism"; break;
        default: stylePrompt += ", high quality, detailed"; break;
      }

      const seed = Math.floor(Math.random() * 100000);
      const encodedPrompt = encodeURIComponent(stylePrompt);
      
      const primaryUrl = `https://pixelartgenerator.berrry.app/api/nanobanana/image/1024/1024?prompt=${encodedPrompt}&seed=${seed}`;
      const backupUrl = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=1024&height=1024&seed=${seed}&nologo=true`;

      let finalUrl = primaryUrl;

      try {
        const check = await fetch(primaryUrl, { method: 'HEAD' });
        if (!check.ok) {
            finalUrl = backupUrl;
        }
      } catch (err) {
        finalUrl = backupUrl;
      }

      const imageResponse = await fetch(finalUrl);
      if (!imageResponse.ok) throw new Error('Failed to fetch image');
      
      const arrayBuffer = await imageResponse.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const base64 = buffer.toString('base64');
      const contentType = imageResponse.headers.get('content-type') || 'image/jpeg';
      const base64Result = `data:${contentType};base64,${base64}`;

      return NextResponse.json({ result: base64Result, type: 'image', variant: variant });
    }

    return NextResponse.json({ error: 'Invalid mode' }, { status: 400 });

  } catch (error) {
    console.error("Server Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
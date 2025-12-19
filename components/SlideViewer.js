"use client";
import React from 'react';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { User, Target, DollarSign, TrendingUp, Layers, Lightbulb, PieChart as PieIcon } from 'lucide-react';

const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#10b981', '#f59e0b'];

const getIcon = (type) => {
  switch (type) {
    case 'PROBLEM': return <Target className="text-red-400" size={24} />;
    case 'SOLUTION': return <Lightbulb className="text-yellow-400" size={24} />;
    case 'FINANCIALS': return <DollarSign className="text-green-400" size={24} />;
    case 'TRACTION': return <TrendingUp className="text-blue-400" size={24} />;
    case 'TEAM': return <User className="text-purple-400" size={24} />;
    case 'MARKET': return <PieIcon className="text-orange-400" size={24} />;
    default: return <Layers className="text-gray-400" size={24} />;
  }
};

const SlideViewer = ({ jsonData }) => {
  let slides = [];
  try {
    const cleanJson = jsonData.replace(/```json/g, '').replace(/```/g, '');
    const parsed = JSON.parse(cleanJson);
    slides = parsed.slides || [];
  } catch (e) {
    return <div className="p-4 bg-red-900/20 text-red-400 rounded border border-red-900">Error parsing presentation data. Raw JSON might be invalid.</div>;
  }

  return (
    <div className="space-y-12 mt-6 w-full">
      {slides.map((slide, idx) => (
        <div key={idx} className="bg-[#1e1f20] border border-[#333] rounded-xl overflow-hidden shadow-2xl relative flex flex-col">
          
          <div className="bg-[#252627] p-4 border-b border-[#333] flex items-center justify-between">
             <div className="flex items-center gap-3">
                <span className="text-[10px] font-mono px-2 py-1 bg-blue-900/20 text-blue-400 rounded border border-blue-900/30">
                  SLIDE {idx + 1}
                </span>
                <span className="text-gray-300 text-sm font-bold tracking-widest">{slide.type}</span>
             </div>
             {getIcon(slide.type)}
          </div>

          <div className="p-6 md:p-8 grid md:grid-cols-2 gap-8 h-full">
            <div className="space-y-5 flex flex-col justify-center">
              <div>
                <h2 className="text-2xl md:text-3xl font-bold text-white mb-2 leading-tight">{slide.title}</h2>
                <h3 className="text-lg text-blue-400 font-medium">{slide.subtitle}</h3>
              </div>
              
              <p className="text-gray-300 text-sm leading-relaxed">{slide.content}</p>

              {slide.points && (
                <ul className="space-y-2 mt-2">
                  {slide.points.map((p, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-gray-400">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-blue-500 flex-shrink-0"></span>
                      {p}
                    </li>
                  ))}
                </ul>
              )}

              {slide.statistic && (
                <div className="mt-4 inline-block px-5 py-3 bg-gradient-to-r from-blue-900/20 to-purple-900/20 border border-blue-500/20 rounded-lg">
                  <span className="text-xs font-bold text-white block">{slide.statistic}</span>
                </div>
              )}
            </div>

            <div className="bg-[#131314] rounded-xl p-4 flex items-center justify-center min-h-[300px] border border-[#333] relative">
              {slide.chart_data ? (
                <div className="w-full h-[300px]">
                  <p className="text-center text-xs text-gray-500 mb-4 uppercase tracking-wider font-bold">{slide.chart_data.title}</p>
                  <ResponsiveContainer width="100%" height="90%">
                    {slide.chart_data.type === 'PIE' ? (
                      <PieChart>
                        <Pie
                          data={slide.chart_data.values.map((val, i) => ({ name: slide.chart_data.labels[i], value: val }))}
                          cx="50%" cy="50%" innerRadius={60} outerRadius={100} fill="#8884d8" paddingAngle={5} dataKey="value"
                        >
                          {slide.chart_data.values.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', color: '#fff', borderRadius: '8px' }} />
                        <Legend verticalAlign="bottom" height={36}/>
                      </PieChart>
                    ) : (
                      <BarChart data={slide.chart_data.values.map((val, i) => ({ name: slide.chart_data.labels[i], value: val }))}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                        <XAxis dataKey="name" stroke="#666" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis stroke="#666" fontSize={12} tickLine={false} axisLine={false} />
                        <Tooltip contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', color: '#fff', borderRadius: '8px' }} cursor={{fill: '#ffffff05'}} />
                        <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]}>
                            {slide.chart_data.values.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Bar>
                      </BarChart>
                    )}
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="text-center text-gray-600 flex flex-col items-center">
                  <div className="text-5xl mb-4 opacity-20 grayscale">🖼️</div>
                  <span className="text-xs uppercase font-mono px-4 text-center">{slide.visual_concept || "Visual Placeholder"}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default SlideViewer;
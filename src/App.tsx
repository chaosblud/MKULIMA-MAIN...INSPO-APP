/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Leaf, 
  Search, 
  Camera, 
  CloudSun, 
  TrendingUp, 
  Sprout, 
  Newspaper, 
  Home, 
  LayoutGrid, 
  ShoppingBag, 
  Users, 
  HelpCircle, 
  Bell, 
  Settings, 
  ChevronRight, 
  ArrowRight, 
  MessageSquare, 
  Send, 
  MapPin, 
  Phone, 
  Mail, 
  ChevronDown, 
  ChevronUp,
  Plus,
  CheckCircle2,
  AlertCircle,
  User,
  LogOut,
  Menu,
  X,
  Share2,
  Quote
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';
import Markdown from 'react-markdown';
import { getChatResponse, diagnoseCrop } from './services/gemini';

// --- Types ---

type Screen = 'landing' | 'home' | 'market' | 'assistant' | 'community' | 'marketplace' | 'help' | 'about';

interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

// --- Mock Data ---

const MARKET_PRICES = [
  { name: 'Maize', unit: '90KG BAG', price: 3200, trend: '+2.4%', color: '#11d432' },
  { name: 'Beans', unit: '90KG BAG', price: 8500, trend: '-1.2%', color: '#ef4444' },
  { name: 'Tomatoes', unit: 'BOX / CRATE', price: 4800, trend: '+0.8%', color: '#11d432' },
  { name: 'Onions', unit: 'PER KG', price: 120, trend: '0%', color: '#94a3b8' },
];

const PRICE_TRENDS = [
  { day: 'MON', price: 2800 },
  { day: 'TUE', price: 3000 },
  { day: 'WED', price: 2900 },
  { day: 'THU', price: 3100 },
  { day: 'FRI', price: 3050 },
  { day: 'SAT', price: 3300 },
  { day: 'SUN', price: 3400 },
];

const FORUM_POSTS = [
  { id: '1', author: 'Mama Sarah', time: '2 hours ago', category: 'Crops', title: 'Best organic fertilizer for maize during the rainy season?', content: "I'm looking for recommendations that won't wash away easily. I've tried compost but need something more potent...", replies: 12, views: 142 },
  { id: '2', author: 'Farmer John K.', time: '15 mins ago', category: 'Market Tips', title: 'Where to find affordable solar irrigation kits in Meru?', content: "Looking for a reliable supplier for a 2-acre farm. Any leads would be appreciated.", replies: 5, views: 48 },
  { id: '3', author: 'Kelvin Maina', time: '5 hours ago', category: 'Livestock', title: 'Sudden drop in milk production. Could it be the new fodder?', content: "My cows have been producing 5 liters less since Monday. I switched to a different brand of silage...", replies: 31, views: 210 },
];

const ORDERS = [
  { id: '1', type: 'HIGH DEMAND', title: 'Wanted: 2 Tons Grade A Maize', location: 'Nakuru, Rift Valley', price: 'KSh 45k - 50k', expires: '2d' },
  { id: '2', type: 'STANDARD', title: 'Wanted: 500kg Dry Beans', location: 'Eldoret', price: 'Market Rate', expires: '5d' },
];

// --- Components ---

const Navbar = ({ currentScreen, setScreen }: { currentScreen: Screen, setScreen: (s: Screen) => void }) => {
  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'market', label: 'Market', icon: ShoppingBag },
    { id: 'assistant', label: 'AI Assistant', icon: MessageSquare },
    { id: 'community', label: 'Forum', icon: Users },
    { id: 'help', label: 'Help', icon: HelpCircle },
  ];

  if (currentScreen === 'landing') return null;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-slate-100 px-2 pb-6 pt-2 flex justify-around items-center shadow-[0_-4px_10px_rgba(0,0,0,0.03)]">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = currentScreen === item.id;
        return (
          <button
            key={item.id}
            onClick={() => setScreen(item.id as Screen)}
            className={`flex flex-1 flex-col items-center justify-center gap-1 transition-colors ${isActive ? 'text-primary' : 'text-slate-400'}`}
          >
            <Icon size={22} strokeWidth={isActive ? 2.5 : 2} />
            <span className="text-[10px] font-bold uppercase tracking-tight">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
};

const Header = ({ title, setScreen, showBack = false }: { title: string, setScreen: (s: Screen) => void, showBack?: boolean }) => {
  return (
    <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md px-4 py-4 border-b border-primary/10 flex items-center justify-between">
      <div className="flex items-center gap-3">
        {showBack ? (
          <button onClick={() => setScreen('home')} className="p-1 -ml-1">
            <ArrowRight className="rotate-180" size={24} />
          </button>
        ) : (
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Leaf size={24} />
          </div>
        )}
        <h1 className="text-lg font-extrabold leading-tight tracking-tight text-slate-900">{title}</h1>
      </div>
      <div className="flex items-center gap-2">
        <button className="p-2 rounded-full hover:bg-slate-100 text-slate-600">
          <Bell size={20} />
        </button>
        <button onClick={() => setScreen('about')} className="p-2 rounded-full hover:bg-slate-100 text-slate-600">
          <Settings size={20} />
        </button>
      </div>
    </header>
  );
};

// --- Screen Components ---

const LandingScreen = ({ onStart }: { onStart: () => void }) => (
  <div className="min-h-screen bg-white">
    <header className="flex items-center justify-between px-6 py-4 border-b border-primary/5">
      <div className="flex items-center gap-2">
        <Leaf className="text-primary" size={28} />
        <span className="font-extrabold text-xl tracking-tight">MKULIMA</span>
      </div>
      <button onClick={onStart} className="bg-primary text-white px-5 py-2 rounded-lg font-bold text-sm">Login</button>
    </header>
    
    <main>
      <section className="relative h-[60vh] flex flex-col items-center justify-center text-center px-6 overflow-hidden">
        <div 
          className="absolute inset-0 z-0 bg-cover bg-center"
          style={{ backgroundImage: 'linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.7)), url("https://picsum.photos/seed/farm/1200/800")' }}
        />
        <div className="relative z-10 max-w-2xl">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-white text-4xl md:text-6xl font-extrabold mb-4 leading-tight"
          >
            Empowering Kenya's Farmers with AI
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-white/90 text-lg md:text-xl mb-8"
          >
            Real-time advice, soil analysis, and access to premium markets from your phone.
          </motion.p>
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <button onClick={onStart} className="bg-primary text-white px-8 py-4 rounded-xl font-bold text-lg shadow-xl hover:scale-105 transition-transform">
              Get Started
            </button>
            <button className="bg-white/20 backdrop-blur-md text-white border border-white/30 px-8 py-4 rounded-xl font-bold text-lg">
              Learn More
            </button>
          </motion.div>
        </div>
      </section>

      <section className="py-16 px-6 bg-slate-50">
        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { icon: User, title: 'Sign Up', desc: 'Create your farm profile in seconds.' },
            { icon: Sprout, title: 'Get Advice', desc: 'AI-driven tips on soil and pests.' },
            { icon: ShoppingBag, title: 'Sell Produce', desc: 'Connect directly with wholesalers.' }
          ].map((step, i) => (
            <div key={i} className="bg-white p-8 rounded-2xl shadow-sm border border-primary/5 text-center">
              <div className="bg-primary/10 text-primary w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4">
                <step.icon size={24} />
              </div>
              <h3 className="font-bold text-xl mb-2">{step.title}</h3>
              <p className="text-slate-500">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  </div>
);

const HomeScreen = ({ setScreen }: { setScreen: (s: Screen) => void }) => (
  <div className="pb-24">
    <Header title="Farming Tools" setScreen={setScreen} />
    <div className="px-4 py-6">
      <p className="text-slate-500 mb-6">Empowering your farm with intelligent data and AI.</p>
      
      <div className="relative mb-8">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
        <input 
          type="text" 
          placeholder="Find a specific tool..." 
          className="w-full bg-white border border-slate-200 rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none"
        />
      </div>

      <div className="space-y-6">
        {/* AI Crop Diagnosis Card */}
        <motion.div 
          whileTap={{ scale: 0.98 }}
          className="bg-white border-2 border-primary rounded-3xl p-6 relative overflow-hidden shadow-lg"
        >
          <div className="flex justify-between items-start mb-4">
            <div className="bg-primary/10 p-3 rounded-2xl text-primary">
              <Camera size={28} />
            </div>
            <span className="bg-primary text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
              Most Popular
            </span>
          </div>
          <h3 className="text-2xl font-extrabold mb-2">AI Crop Diagnosis</h3>
          <p className="text-slate-600 mb-6 leading-relaxed">
            Identify pests, diseases, and nutrient deficiencies instantly. Just snap a photo of your leaf or stem.
          </p>
          <button 
            onClick={() => setScreen('assistant')}
            className="text-primary font-bold flex items-center gap-2 group"
          >
            Launch Scanner <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </motion.div>

        {/* Weather Card */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
          <div className="flex gap-4 mb-6">
            <div className="bg-blue-50 p-3 rounded-2xl text-blue-500">
              <CloudSun size={28} />
            </div>
            <div>
              <h3 className="text-xl font-bold">Weather Intelligence</h3>
              <p className="text-slate-500 text-sm">Hyper-local forecasts for better planting.</p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="text-center p-3 bg-slate-50 rounded-2xl">
              <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Today</p>
              <p className="text-xl font-extrabold text-primary">24°C</p>
            </div>
            <div className="text-center p-3 bg-slate-50 rounded-2xl">
              <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Rain</p>
              <p className="text-xl font-extrabold text-blue-500">12%</p>
            </div>
            <div className="text-center p-3 bg-slate-50 rounded-2xl">
              <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Soil</p>
              <p className="text-xl font-extrabold text-amber-600">Moist</p>
            </div>
          </div>
          <button className="text-primary font-bold text-sm flex items-center gap-2">
            Check full forecast <ArrowRight size={16} />
          </button>
        </div>

        {/* Market Card */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
          <div className="flex gap-4 mb-6">
            <div className="bg-amber-50 p-3 rounded-2xl text-amber-500">
              <TrendingUp size={28} />
            </div>
            <div>
              <h3 className="text-xl font-bold">Market Price Comparison</h3>
              <p className="text-slate-500 text-sm">Real-time prices from different markets in Kenya.</p>
            </div>
          </div>
          <div className="space-y-3 mb-6">
            <div className="flex justify-between items-center text-sm">
              <span className="text-slate-600">Maize (90kg) - Nairobi</span>
              <span className="font-bold">KES 4,200 <span className="text-primary">↑</span></span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-slate-600">Tomatoes (Crate) - Mombasa</span>
              <span className="font-bold">KES 6,800 <span className="text-red-500">↓</span></span>
            </div>
          </div>
          <button onClick={() => setScreen('market')} className="text-primary font-bold text-sm flex items-center gap-2">
            Compare Markets <TrendingUp size={16} />
          </button>
        </div>

        {/* News Card */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
          <div className="flex gap-4 mb-6">
            <div className="bg-slate-50 p-3 rounded-2xl text-slate-600">
              <Newspaper size={28} />
            </div>
            <div>
              <h3 className="text-xl font-bold">Agricultural News</h3>
              <p className="text-slate-500 text-sm">Stay updated with local farming trends.</p>
            </div>
          </div>
          <div className="relative h-40 rounded-2xl overflow-hidden mb-4">
            <img src="https://picsum.photos/seed/crops/400/200" className="w-full h-full object-cover" alt="News" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex items-end p-4">
              <p className="text-white font-bold text-sm">New subsidy program launched for small-scale farmers in Nakuru...</p>
            </div>
          </div>
          <button className="text-primary font-bold text-sm flex items-center gap-2">
            Read Articles <Newspaper size={16} />
          </button>
        </div>
      </div>
    </div>
  </div>
);

const MarketScreen = ({ setScreen }: { setScreen: (s: Screen) => void }) => {
  const [activeTab, setActiveTab] = useState('Nairobi');

  return (
    <div className="pb-24">
      <Header title="Market Prices" setScreen={setScreen} />
      <div className="px-4 py-6">
        <div className="flex items-center justify-between mb-6">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Last updated: Today, 08:45 AM</span>
          <span className="bg-primary/10 text-primary text-[10px] font-bold px-2 py-1 rounded uppercase">Live</span>
        </div>

        <div className="relative mb-6">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <input 
            type="text" 
            placeholder="Search crops (e.g. Maize, Beans)" 
            className="w-full bg-slate-100 border-none rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-primary/20 transition-all outline-none"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-4 no-scrollbar mb-6">
          {['Nairobi', 'Mombasa', 'Kisumu', 'Eldoret', 'Nakuru'].map(city => (
            <button
              key={city}
              onClick={() => setActiveTab(city)}
              className={`px-6 py-2 rounded-full font-bold text-sm whitespace-nowrap transition-all ${activeTab === city ? 'bg-primary text-white shadow-lg shadow-primary/30' : 'bg-slate-100 text-slate-600'}`}
            >
              {city}
            </button>
          ))}
        </div>

        <div className="bg-primary rounded-3xl p-6 mb-8 relative overflow-hidden">
          <div className="relative z-10 flex justify-between items-center">
            <div className="max-w-[70%]">
              <h3 className="text-white text-xl font-bold mb-1">Price Alerts</h3>
              <p className="text-white/80 text-xs">Get notified when Maize prices hit your target range.</p>
            </div>
            <div className="w-12 h-6 bg-white/30 rounded-full relative">
              <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full" />
            </div>
          </div>
          <div className="absolute -right-8 -bottom-8 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
        </div>

        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-extrabold">Market Prices Overview</h3>
          <button className="text-primary text-sm font-bold flex items-center gap-1">See All <ChevronRight size={16} /></button>
        </div>

        <div className="space-y-4 mb-10">
          {MARKET_PRICES.map((item, i) => (
            <div key={i} className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
              <div className="bg-slate-50 p-3 rounded-2xl text-slate-600">
                {item.name === 'Maize' ? <Sprout size={24} /> : item.name === 'Beans' ? <Users size={24} /> : <Leaf size={24} />}
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-start mb-1">
                  <div>
                    <h4 className="font-bold">{item.name}</h4>
                    <p className="text-[10px] text-slate-400 font-bold uppercase">{item.unit}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-extrabold">KSh {item.price.toLocaleString()}</p>
                    <p className={`text-[10px] font-bold ${item.trend.startsWith('+') ? 'text-primary' : item.trend === '0%' ? 'text-slate-400' : 'text-red-500'}`}>
                      {item.trend.startsWith('+') ? '▲' : item.trend === '0%' ? '—' : '▼'} {item.trend}
                    </p>
                  </div>
                </div>
                <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: '70%' }}
                    className="h-full"
                    style={{ backgroundColor: item.color }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        <h3 className="text-lg font-extrabold mb-2">Price Trends (7 Days)</h3>
        <p className="text-xs text-slate-400 mb-6">Maize average in {activeTab}</p>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={PRICE_TRENDS}>
              <Bar dataKey="price" radius={[6, 6, 0, 0]}>
                {PRICE_TRENDS.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={index === PRICE_TRENDS.length - 1 ? '#11d432' : '#d1fae5'} />
                ))}
              </Bar>
              <XAxis 
                dataKey="day" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} 
                dy={10}
              />
              <Tooltip 
                cursor={{ fill: 'transparent' }}
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="bg-slate-900 text-white px-3 py-1 rounded-lg text-xs font-bold">
                        KSh {payload[0].value}
                      </div>
                    );
                  }
                  return null;
                }}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

const AIAssistantScreen = ({ setScreen }: { setScreen: (s: Screen) => void }) => {
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', role: 'model', text: "Hello! I'm your MKULIMA AI Assistant. How can I help with your farm today?", timestamp: new Date() }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: Message = { id: Date.now().toString(), role: 'user', text: input, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    const history = messages.map(m => ({
      role: m.role,
      parts: [{ text: m.text }]
    }));

    const responseText = await getChatResponse(input, history);
    const modelMsg: Message = { id: (Date.now() + 1).toString(), role: 'model', text: responseText || "Error", timestamp: new Date() };
    
    setMessages(prev => [...prev, modelMsg]);
    setIsLoading(false);
  };

  return (
    <div className="h-screen flex flex-col bg-slate-50">
      <Header title="MKULIMA AI" setScreen={setScreen} />
      
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-6 space-y-6 custom-scrollbar bg-[radial-gradient(#e7f3e9_1px,transparent_1px)] [background-size:20px_20px]">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex items-end gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 border ${msg.role === 'model' ? 'bg-primary/20 border-primary/30 text-primary' : 'bg-slate-200 border-slate-300 text-slate-600'}`}>
              {msg.role === 'model' ? <Leaf size={16} /> : <User size={16} />}
            </div>
            <div className={`flex flex-col gap-1 max-w-[80%] ${msg.role === 'user' ? 'items-end' : ''}`}>
              <div className={`rounded-2xl p-4 shadow-sm ${msg.role === 'model' ? 'bg-white rounded-bl-none border border-slate-100' : 'bg-primary text-white rounded-br-none'}`}>
                <div className={`text-sm leading-relaxed ${msg.role === 'model' ? 'text-slate-700' : 'text-white'}`}>
                  <Markdown>{msg.text}</Markdown>
                </div>
              </div>
              <span className="text-[10px] text-slate-400 font-medium px-1">
                {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex items-end gap-3">
            <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center shrink-0 border border-primary/30 text-primary">
              <Leaf size={16} className="animate-pulse" />
            </div>
            <div className="bg-white p-4 rounded-2xl rounded-bl-none shadow-sm border border-slate-100">
              <div className="flex gap-1">
                <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" />
                <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce [animation-delay:0.2s]" />
                <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce [animation-delay:0.4s]" />
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="bg-white px-4 py-4 border-t border-slate-100 pb-28">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <input 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              className="w-full rounded-full border-none bg-slate-100 py-3 pl-12 pr-4 text-sm font-medium placeholder:text-slate-400 focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all outline-none" 
              placeholder="Ask about crops, soil, or pests..." 
              type="text"
            />
            <button className="absolute left-2 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:text-primary transition-colors">
              <Camera size={20} />
            </button>
          </div>
          <button 
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-primary text-white shadow-lg shadow-primary/30 hover:bg-primary/90 transition-all active:scale-95 disabled:opacity-50"
          >
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

const CommunityScreen = ({ setScreen }: { setScreen: (s: Screen) => void }) => (
  <div className="pb-24">
    <Header title="MKULIMA Forum" setScreen={setScreen} />
    <div className="px-4 py-6">
      <div className="relative mb-6">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
        <input 
          type="text" 
          placeholder="Search discussions, tips, or crops..." 
          className="w-full bg-white border border-slate-200 rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-primary/20 transition-all outline-none"
        />
      </div>

      <div className="flex gap-2 overflow-x-auto pb-4 no-scrollbar mb-8">
        {['All', 'General', 'Crops', 'Livestock', 'Market Tips'].map((cat, i) => (
          <button
            key={cat}
            className={`px-6 py-2 rounded-full font-bold text-sm whitespace-nowrap transition-all ${i === 0 ? 'bg-primary text-white' : 'bg-slate-100 text-slate-600'}`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="flex justify-between items-center mb-4">
        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest">Trending Today</h3>
        <button className="text-primary text-xs font-bold">View All</button>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-6 no-scrollbar mb-8">
        {[
          { tag: 'MARKET', title: 'Maize prices rising in Central Region', replies: 24 },
          { tag: 'ALERT', title: 'New irrigation subsidy program', replies: 18 }
        ].map((item, i) => (
          <div key={i} className="min-w-[240px] bg-white p-5 rounded-3xl shadow-sm border border-slate-100">
            <span className={`text-[10px] font-bold px-2 py-1 rounded mb-3 inline-block ${item.tag === 'MARKET' ? 'bg-green-50 text-green-600' : 'bg-amber-50 text-amber-600'}`}>
              {item.tag}
            </span>
            <h4 className="font-bold text-slate-800 mb-4 line-clamp-2">{item.title}</h4>
            <div className="flex items-center gap-2 text-slate-400 text-xs font-medium">
              <MessageSquare size={14} /> {item.replies} replies
            </div>
          </div>
        ))}
      </div>

      <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">Recent Discussions</h3>
      
      <div className="space-y-6">
        {FORUM_POSTS.map((post) => (
          <div key={post.id} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                  <User size={20} />
                </div>
                <div>
                  <h4 className="font-bold text-sm">{post.author}</h4>
                  <p className="text-[10px] text-slate-400 font-bold uppercase">
                    {post.time} in <span className="text-primary">{post.category}</span>
                  </p>
                </div>
              </div>
              <button className="text-slate-400"><Settings size={18} /></button>
            </div>
            <h4 className="font-extrabold text-lg mb-2 leading-tight">{post.title}</h4>
            <p className="text-slate-500 text-sm line-clamp-2 mb-4">{post.content}</p>
            <div className="flex items-center justify-between">
              <div className="flex gap-4">
                <span className="flex items-center gap-1 text-slate-400 text-xs font-bold">
                  <MessageSquare size={14} /> {post.replies}
                </span>
                <span className="flex items-center gap-1 text-slate-400 text-xs font-bold">
                  <TrendingUp size={14} /> {post.views}
                </span>
              </div>
              <button className="text-primary text-sm font-bold flex items-center gap-1">
                Read More <ArrowRight size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
    <button className="fixed bottom-28 right-6 w-14 h-14 bg-primary text-white rounded-full shadow-xl shadow-primary/30 flex items-center justify-center active:scale-95 transition-transform z-50">
      <Plus size={28} />
    </button>
  </div>
);

const HelpScreen = ({ setScreen }: { setScreen: (s: Screen) => void }) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const faqs = [
    { q: "Is the app free?", a: "Yes! Basic features including market access and daily weather alerts are completely free for all registered farmers." },
    { q: "How do I join?", a: "Simply download the app and sign up with your Kenyan phone number. We'll send you a verification code to get started." },
    { q: "Where do you operate?", a: "We currently cover all 47 counties in Kenya, with localized advice for each region's specific climate and soil types." }
  ];

  return (
    <div className="pb-24">
      <Header title="Contact MKULIMA" setScreen={setScreen} showBack />
      <div className="px-4 py-8">
        <h2 className="text-3xl font-extrabold mb-2">We're here to help!</h2>
        <p className="text-slate-500 mb-8">Reach out to the MKULIMA team anytime. We love hearing from our farmers and partners.</p>

        <div className="grid grid-cols-2 gap-4 mb-10">
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 text-center">
            <div className="w-12 h-12 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-4">
              <Phone size={24} />
            </div>
            <h4 className="font-bold mb-1">Call Us</h4>
            <p className="text-xs text-slate-400 font-bold">+254 7XX XXX</p>
          </div>
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 text-center">
            <div className="w-12 h-12 bg-green-50 text-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <MessageSquare size={24} />
            </div>
            <h4 className="font-bold mb-1">WhatsApp</h4>
            <p className="text-xs text-slate-400 font-bold">Chat now</p>
          </div>
        </div>

        <div className="mb-10">
          <div className="flex items-center gap-2 mb-4">
            <Mail className="text-primary" size={20} />
            <h3 className="font-bold">Send us a message</h3>
          </div>
          <div className="space-y-4">
            <input type="text" placeholder="Full Name" className="w-full bg-white border border-slate-200 rounded-2xl py-4 px-6 outline-none focus:ring-2 focus:ring-primary/20" />
            <input type="email" placeholder="Email Address" className="w-full bg-white border border-slate-200 rounded-2xl py-4 px-6 outline-none focus:ring-2 focus:ring-primary/20" />
            <textarea placeholder="How can we help?" rows={4} className="w-full bg-white border border-slate-200 rounded-2xl py-4 px-6 outline-none focus:ring-2 focus:ring-primary/20" />
            <button className="w-full bg-primary text-white py-4 rounded-2xl font-bold text-lg shadow-lg shadow-primary/20">Send Message</button>
          </div>
        </div>

        <div className="mb-10">
          <div className="flex items-center gap-2 mb-4">
            <MapPin className="text-primary" size={20} />
            <h3 className="font-bold">Our Headquarters</h3>
          </div>
          <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100">
            <img src="https://picsum.photos/seed/nairobi/400/200" className="w-full h-40 object-cover" alt="Map" />
            <div className="p-6">
              <h4 className="font-bold text-lg mb-1">MKULIMA Hub</h4>
              <p className="text-slate-500 text-sm mb-4">Harambee Avenue, Nairobi CBD, Kenya</p>
              <button className="text-primary font-bold text-sm">Open in Google Maps</button>
            </div>
          </div>
        </div>

        <div>
          <div className="flex items-center gap-2 mb-4">
            <HelpCircle className="text-primary" size={20} />
            <h3 className="font-bold">Common Questions</h3>
          </div>
          <div className="space-y-3">
            {faqs.map((faq, i) => (
              <div key={i} className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <button 
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full px-6 py-4 flex justify-between items-center text-left"
                >
                  <span className="font-bold text-sm">{faq.q}</span>
                  {openFaq === i ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                </button>
                <AnimatePresence>
                  {openFaq === i && (
                    <motion.div 
                      initial={{ height: 0 }}
                      animate={{ height: 'auto' }}
                      exit={{ height: 0 }}
                      className="px-6 pb-4 text-slate-500 text-sm leading-relaxed"
                    >
                      {faq.a}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-16 text-center border-t border-slate-100 pt-8">
          <div className="flex justify-center gap-6 mb-6">
            <Share2 className="text-slate-400" size={24} />
            <TrendingUp className="text-slate-400" size={24} />
          </div>
          <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">© 2024 MKULIMA TECH LTD</p>
        </div>
      </div>
    </div>
  );
};

const AboutScreen = ({ setScreen }: { setScreen: (s: Screen) => void }) => (
  <div className="pb-24">
    <Header title="About MKULIMA" setScreen={setScreen} showBack />
    <div className="px-4 py-8">
      <div className="bg-primary/5 rounded-3xl p-8 text-center mb-10">
        <span className="bg-primary text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest mb-4 inline-block">Our Mission</span>
        <h2 className="text-3xl font-extrabold mb-4 leading-tight">Empowering 1 million Kenyan farmers by 2030.</h2>
        <p className="text-slate-600 leading-relaxed">We're building a sustainable future by placing the power of modern technology directly into the hands of those who feed the nation.</p>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-10">
        {[
          { icon: Users, val: '500k+', label: 'Farmers Supported' },
          { icon: TrendingUp, val: '40%', label: 'Avg. Income Increase' },
          { icon: MapPin, val: '15', label: 'Counties Reached' }
        ].map((stat, i) => (
          <div key={i} className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 text-center">
            <div className="w-10 h-10 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-3">
              <stat.icon size={20} />
            </div>
            <p className="text-lg font-extrabold">{stat.val}</p>
            <p className="text-[10px] text-slate-400 font-bold uppercase leading-tight">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="mb-10">
        <img src="https://picsum.photos/seed/story/600/400" className="w-full h-64 object-cover rounded-3xl mb-6" alt="Story" />
        <h3 className="text-2xl font-extrabold mb-4">The Story of MKULIMA</h3>
        <div className="space-y-4 text-slate-600 leading-relaxed">
          <p>MKULIMA was born from a simple observation in the heart of rural Kenya: the profound gap between modern agricultural technology and traditional wisdom.</p>
          <p>We saw hard-working farmers relying on generational knowledge that was being challenged by unpredictable climate shifts.</p>
          <p>We didn't want to replace that wisdom; we wanted to amplify it. By providing real-time technology, we empower small-scale farmers to make informed decisions without losing their connection to the soil.</p>
        </div>
        <button className="text-primary font-bold mt-6 flex items-center gap-2">Learn more about our technology <ArrowRight size={18} /></button>
      </div>

      <div className="mb-10">
        <h3 className="text-2xl font-extrabold mb-2 text-center">Meet the People Behind MKULIMA</h3>
        <p className="text-slate-500 text-center mb-8">Our team combines tech expertise from Nairobi with deep-rooted agricultural knowledge.</p>
        
        <div className="space-y-6">
          {[
            { name: 'Sarah Kamau', role: 'Chief Executive Officer', desc: 'Founding Visionary & Agri-Tech Pioneer', img: 'https://i.pravatar.cc/150?u=sarah' },
            { name: 'David Omondi', role: 'Chief Agronomist', desc: '20 Years Field Experience in Maize & Tea', img: 'https://i.pravatar.cc/150?u=david' },
            { name: 'Njeri Mwangi', role: 'Product Lead', desc: 'Human-Centered Design Expert', img: 'https://i.pravatar.cc/150?u=njeri' }
          ].map((person, i) => (
            <div key={i} className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100">
              <div className="relative h-64">
                <img src={person.img} className="w-full h-full object-cover grayscale" alt={person.name} />
                <div className="absolute bottom-4 left-4 right-4 bg-white/90 backdrop-blur-md p-3 rounded-2xl">
                  <p className="text-primary text-[10px] font-bold uppercase tracking-widest">{person.role}</p>
                </div>
              </div>
              <div className="p-6">
                <h4 className="font-bold text-lg">{person.name}</h4>
                <p className="text-slate-500 text-sm italic">{person.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-primary/5 rounded-3xl p-8 text-center">
        <div className="w-16 h-16 bg-primary text-white rounded-2xl flex items-center justify-center mx-auto mb-6 rotate-12">
          <Leaf size={32} />
        </div>
        <h3 className="text-2xl font-extrabold mb-4">Want to be part of the journey?</h3>
        <p className="text-slate-600 mb-8">Whether you're a farmer, investor, or tech enthusiast, there's a place for you at MKULIMA.</p>
        <div className="space-y-3">
          <button className="w-full bg-primary text-white py-4 rounded-2xl font-bold text-lg shadow-lg shadow-primary/20">Partner With Us</button>
          <button className="w-full bg-white border border-slate-200 py-4 rounded-2xl font-bold text-lg">Donate to the Fund</button>
        </div>
      </div>
    </div>
  </div>
);

// --- Main App Component ---

export default function App() {
  const [currentScreen, setScreen] = useState<Screen>('landing');

  // Simple scroll to top on screen change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [currentScreen]);

  const renderScreen = () => {
    switch (currentScreen) {
      case 'landing': return <LandingScreen onStart={() => setScreen('home')} />;
      case 'home': return <HomeScreen setScreen={setScreen} />;
      case 'market': return <MarketScreen setScreen={setScreen} />;
      case 'assistant': return <AIAssistantScreen setScreen={setScreen} />;
      case 'community': return <CommunityScreen setScreen={setScreen} />;
      case 'help': return <HelpScreen setScreen={setScreen} />;
      case 'about': return <AboutScreen setScreen={setScreen} />;
      default: return <HomeScreen setScreen={setScreen} />;
    }
  };

  return (
    <div className="max-w-md mx-auto min-h-screen bg-background-light relative shadow-2xl">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentScreen}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2 }}
        >
          {renderScreen()}
        </motion.div>
      </AnimatePresence>
      <Navbar currentScreen={currentScreen} setScreen={setScreen} />
    </div>
  );
}

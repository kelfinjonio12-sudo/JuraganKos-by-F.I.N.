import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from "@google/genai";
import { 
  Building2, 
  MessageSquareWarning, 
  CreditCard, 
  BarChart3, 
  CheckCircle2,
  Menu,
  X,
  ChevronRight,
  Frown,
  Calculator,
  MessageCircle,
  Star,
  Quote,
  LayoutDashboard,
  CalendarDays,
  Wallet,
  Plus,
  Minus,
  Check,
  Bot,
  Send,
  RefreshCw,
  User
} from 'lucide-react';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY as string });

const JURAGANKOS_KNOWLEDGE_BASE = `
Anda adalah Asisten AI "JuraganKos", sistem manajemen kos modern.
Bantu pengguna yang mampir ke website Anda menjawab pertanyaan mereka seputar fitur, kelebihan, dan harga JuraganKos dengan gaya bahasa santai, profesional, ramah dan menggunakan Bahasa Indonesia. Jika ditanya topik di luar JuraganKos, tolak dengan halus dan arahkan kembali ke JuraganKos.

Informasi harga dan paket:
1. Pemula (Free): 0/bulan. Batas 1 Properti (Max 10 Kamar), Pencatatan tagihan & pembayaran manual, Dasbor analitik dasar, Manajemen data penghuni, Dukungan standar.
2. Basic (Juragan Muda): Rp 50.000/bulan. Kamar Tak Terbatas (1 lokasi), Pengingat WA Otomatis (H-3 dan Hari H), Pencatatan pemasukan/pengeluaran, Cetak PDF, 1 Akun Penjaga Kos.
3. Pro (Juragan): Rp 199.000/bulan. Hingga 5 Lokasi Properti, Integrasi QRIS & VA, Jadwal WA kustom, Pencatatan Denda otomatis, Laporan XLSX interaktif, 5 Akun Admin, Prioritas CS.
4. Enterprise (Sultan): Rp 499.000/bulan. Lokasi tak terbatas, White-label Pesan WA (nama brand kos sendiri), Sistem Ticketing Komplain, Integrasi API, Akun tak terbatas, Dedicated Account Manager VIP 24/7.
`;

export default function App() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [messages, setMessages] = useState([
    { sender: 'ai', text: 'Halo Juragan! Saya Asisten AI JuraganKos. Ada yang ingin ditanyakan seputar fitur atau harga aplikasi kami?' }
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [captchaCode, setCaptchaCode] = useState('');
  const [captchaInput, setCaptchaInput] = useState('');
  const [captchaError, setCaptchaError] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const generateCaptcha = () => {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
  };

  useEffect(() => {
    if (isAuthModalOpen) {
      setCaptchaCode(generateCaptcha());
      setCaptchaInput('');
      setCaptchaError('');
    }
  }, [isAuthModalOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping, isChatOpen]);

  const toggleFaq = (index: number) => {
    setOpenFaqIndex(openFaqIndex === index ? null : index);
  };

  const handleSendMessage = async () => {
    if (!inputText.trim()) return;
    
    const userMessage = inputText;
    const newMessages = [...messages, { sender: 'user', text: userMessage }];
    setMessages(newMessages);
    setInputText('');
    setIsTyping(true);

    try {
      const historyText = newMessages.map(m => `${m.sender === 'user' ? 'Pengguna' : 'Asisten'}: ${m.text}`).join('\n\n');

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: historyText,
        config: {
          systemInstruction: JURAGANKOS_KNOWLEDGE_BASE
        }
      });
      
      const text = response.text || "Mohon maaf, saya tidak dapat merespon saat ini. Silakan coba lagi.";
      setMessages(prev => [...prev, { sender: 'ai', text }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { sender: 'ai', text: "Mohon maaf, terjadi kesalahan jaringan. Silakan hubungi tim dukungan kami." }]);
    } finally {
      setIsTyping(false);
    }
  };

  const tabs = [
    {
      id: 0,
      title: "Ringkasan Okupansi",
      desc: "Lihat tren okupansi secara instan untuk optimasi harga.",
      icon: <LayoutDashboard className="w-5 h-5" />
    },
    {
      id: 1,
      title: "Kalender Tagihan",
      desc: "Pantau tanggal jatuh tempo setiap kamar dalam satu pandangan.",
      icon: <CalendarDays className="w-5 h-5" />
    },
    {
      id: 2,
      title: "Laporan Keuangan",
      desc: "Analisis arus kas bulanan tanpa pusing.",
      icon: <Wallet className="w-5 h-5" />
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 selection:bg-brand-100 selection:text-brand-700">
      <style>{`html { scroll-behavior: smooth; }`}</style>
      
      {/* 1. Navigation Bar */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2 cursor-pointer">
              <div className="bg-brand-600 text-white p-1.5 rounded-lg">
                <Building2 className="w-6 h-6" />
              </div>
              <span className="font-bold text-xl tracking-tight text-slate-900">JuraganKos</span>
            </div>
            
            {/* Desktop Menu */}
            <div className="hidden md:flex items-center space-x-8">
              <a href="#masalah" className="text-sm font-medium text-slate-600 hover:text-brand-600 transition-colors">Tantangan</a>
              <a href="#fitur" className="text-sm font-medium text-slate-600 hover:text-brand-600 transition-colors">Fitur</a>
              <a href="#demo" className="text-sm font-medium text-slate-600 hover:text-brand-600 transition-colors">Demo</a>
              <a href="#harga" className="text-sm font-medium text-slate-600 hover:text-brand-600 transition-colors">Harga</a>
              <div className="flex items-center space-x-4 pl-4 border-l border-slate-200">
                {!isLoggedIn ? (
                  <>
                    <button 
                      onClick={() => { setAuthMode('login'); setIsAuthModalOpen(true); }}
                      className="text-sm font-medium text-slate-700 hover:text-brand-600 transition-colors"
                    >
                      Masuk
                    </button>
                    <button 
                      onClick={() => { setAuthMode('register'); setIsAuthModalOpen(true); }}
                      className="bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 rounded-full text-sm font-medium shadow-sm shadow-brand-500/20 transition-all hover:shadow-md hover:-translate-y-0.5"
                    >
                      Daftar
                    </button>
                  </>
                ) : (
                  <>
                    <div className="flex items-center gap-2 text-slate-700 font-medium text-sm">
                      <div className="w-8 h-8 bg-brand-100 text-brand-600 rounded-full flex items-center justify-center">
                        <User className="w-4 h-4" />
                      </div>
                      Halo, Juragan!
                    </div>
                    <button 
                      onClick={() => setIsLoggedIn(false)}
                      className="text-sm font-medium text-red-500 hover:text-red-600 transition-colors ml-2"
                    >
                      Keluar
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Mobile Menu Toggle */}
            <div className="md:hidden flex items-center">
              <button 
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="text-slate-600 hover:text-slate-900 p-2"
                aria-label="Toggle menu"
              >
                {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="md:hidden bg-white border-b border-slate-200 overflow-hidden shadow-lg"
            >
              <div className="px-4 pt-2 pb-6 flex flex-col space-y-4">
                <a href="#masalah" onClick={() => setIsMobileMenuOpen(false)} className="px-2 py-3 text-base font-medium text-slate-600 border-b border-slate-100">Tantangan</a>
                <a href="#fitur" onClick={() => setIsMobileMenuOpen(false)} className="px-2 py-3 text-base font-medium text-slate-600 border-b border-slate-100">Fitur</a>
                <a href="#demo" onClick={() => setIsMobileMenuOpen(false)} className="px-2 py-3 text-base font-medium text-slate-600 border-b border-slate-100">Demo</a>
                <a href="#harga" onClick={() => setIsMobileMenuOpen(false)} className="px-2 py-3 text-base font-medium text-slate-600 border-b border-slate-100">Harga</a>
                <div className="pt-4 flex flex-col gap-3">
                  {!isLoggedIn ? (
                    <>
                      <button 
                        onClick={() => { setIsMobileMenuOpen(false); setAuthMode('login'); setIsAuthModalOpen(true); }}
                        className="w-full text-center py-3 text-base font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-xl"
                      >
                        Masuk
                      </button>
                      <button 
                        onClick={() => { setIsMobileMenuOpen(false); setAuthMode('register'); setIsAuthModalOpen(true); }}
                        className="w-full text-center py-3 text-base font-medium text-white bg-brand-600 rounded-xl shadow-md"
                      >
                        Daftar
                      </button>
                    </>
                  ) : (
                    <>
                      <div className="flex items-center justify-center gap-2 text-slate-700 font-medium py-2">
                        <div className="w-8 h-8 bg-brand-100 text-brand-600 rounded-full flex items-center justify-center">
                          <User className="w-4 h-4" />
                        </div>
                        Halo, Juragan!
                      </div>
                      <button 
                        onClick={() => { setIsMobileMenuOpen(false); setIsLoggedIn(false); }}
                        className="w-full text-center py-3 text-base font-medium text-red-500 bg-red-50 hover:bg-red-100 rounded-xl border border-red-100 transition-colors"
                      >
                        Keluar
                      </button>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* 2. Hero Section */}
      <section className="relative pt-20 pb-24 md:pt-32 md:pb-32 overflow-hidden bg-white border-b border-slate-100">
        <div className="absolute top-0 inset-x-0 h-[500px] bg-gradient-to-b from-brand-50 to-transparent -z-10" />
        <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-brand-100/50 blur-3xl opacity-50 pointer-events-none" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center lg:text-left"
            >
              <span className="inline-flex items-center gap-2 px-3 py-1 bg-brand-50 text-brand-700 text-xs font-semibold rounded-full border border-brand-100 mb-6 tracking-wide uppercase">
                #1 Aplikasi Manajemen Kos di Indonesia
              </span>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-tight mb-6">
                Otomatisasi Manajemen Kos Anda <br className="hidden md:block"/>
                <span className="text-brand-600">Tanpa Ribet.</span>
              </h1>
              <p className="text-lg md:text-xl text-slate-600 mb-10 leading-relaxed max-w-2xl mx-auto lg:mx-0">
                Platform cloud terbaik untuk mengelola tagihan, mengirim pengingat WhatsApp otomatis, dan melacak arus kas properti Anda secara real-time.
              </p>
              
              <div className="flex flex-col sm:flex-row items-center gap-4 justify-center lg:justify-start">
                <button 
                  onClick={() => { 
                    if (isLoggedIn) {
                      setToastMessage('Membuka Dasbor... (Simulasi)');
                      setTimeout(() => setToastMessage(''), 3000);
                    } else {
                      setAuthMode('register'); 
                      setIsAuthModalOpen(true); 
                    }
                  }}
                  className="w-full sm:w-auto bg-brand-600 hover:bg-brand-700 text-white px-8 py-4 rounded-full text-lg font-medium shadow-lg shadow-brand-500/30 transition-all hover:-translate-y-1 hover:shadow-xl flex items-center justify-center gap-2 group"
                >
                  {isLoggedIn ? 'Buka Dasbor' : 'Mulai Gratis'}
                  <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
                <button className="w-full sm:w-auto bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 px-8 py-4 rounded-full text-lg font-medium shadow-sm transition-all flex items-center justify-center gap-2">
                  Lihat Demo
                </button>
              </div>
            </motion.div>

            {/* Mock Dashboard Illustration */}
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative hidden md:block"
            >
              <div className="absolute inset-0 bg-gradient-to-tr from-brand-200 to-indigo-100 rounded-2xl transform rotate-3 scale-105 blur bg-opacity-50"></div>
              <div className="relative bg-white rounded-2xl border border-slate-200 shadow-2xl p-4 overflow-hidden">
                {/* Header mock */}
                <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-brand-100 rounded-full flex items-center justify-center">
                      <Building2 className="w-4 h-4 text-brand-600" />
                    </div>
                    <div className="h-4 w-24 bg-slate-200 rounded"></div>
                  </div>
                  <div className="flex gap-2">
                    <div className="w-6 h-6 rounded-full bg-slate-100"></div>
                    <div className="w-6 h-6 rounded-full bg-slate-100"></div>
                  </div>
                </div>
                {/* Body mock */}
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-100">
                    <div className="h-3 w-16 bg-emerald-200 rounded mb-2"></div>
                    <div className="h-6 w-24 bg-emerald-600 rounded"></div>
                  </div>
                  <div className="bg-brand-50 rounded-xl p-4 border border-brand-100">
                    <div className="h-3 w-16 bg-brand-200 rounded mb-2"></div>
                    <div className="h-6 w-16 bg-brand-600 rounded"></div>
                  </div>
                </div>
                {/* List mock */}
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
                      <div className="flex gap-3 items-center">
                        <div className="w-10 h-10 rounded-full bg-slate-200"></div>
                        <div>
                          <div className="h-3 w-20 bg-slate-300 rounded mb-1.5"></div>
                          <div className="h-2 w-12 bg-slate-200 rounded"></div>
                        </div>
                      </div>
                      <div className="h-5 w-16 bg-green-100 rounded-full"></div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 3. Problem Section */}
      <section id="masalah" className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-brand-600 font-semibold tracking-wide uppercase mb-3">Tantangan Klasik Pemilik Kos</h2>
            <h3 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Banyak pemilik kos masih terjebak dalam masalah lama...</h3>
            <p className="text-slate-600 text-lg">Mengelola puluhan kamar secara manual tidak hanya membuang waktu, tapi juga meningkatkan stres.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <motion.div 
              whileHover={{ y: -5 }}
              className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm"
            >
              <div className="w-14 h-14 bg-red-50 text-red-500 rounded-xl flex items-center justify-center mb-6 border border-red-100">
                <Frown className="w-7 h-7" />
              </div>
              <h4 className="text-xl font-bold text-slate-900 mb-3">Penagihan Manual Canggung</h4>
              <p className="text-slate-600 leading-relaxed">
                Menagih uang sewa satu per satu terasa tidak enak dan memakan waktu. Seringkali harus mengirim pesan berkali-kali.
              </p>
            </motion.div>

            <motion.div 
               whileHover={{ y: -5 }}
              className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm"
            >
              <div className="w-14 h-14 bg-orange-50 text-orange-500 rounded-xl flex items-center justify-center mb-6 border border-orange-100">
                <Calculator className="w-7 h-7" />
              </div>
              <h4 className="text-xl font-bold text-slate-900 mb-3">Pembukuan Berantakan</h4>
              <p className="text-slate-600 leading-relaxed">
                Rekonsiliasi pembayaran via mutasi bank dengan catatan buku tulis pribadi sering kacau dan rentan terjadi kesalahan.
              </p>
            </motion.div>

            <motion.div 
               whileHover={{ y: -5 }}
              className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm"
            >
              <div className="w-14 h-14 bg-amber-50 text-amber-500 rounded-xl flex items-center justify-center mb-6 border border-amber-100">
                <MessageCircle className="w-7 h-7" />
              </div>
              <h4 className="text-xl font-bold text-slate-900 mb-3">Komplain Terabaikan</h4>
              <p className="text-slate-600 leading-relaxed">
                Laporan kerusakan seperti AC mati atau kran bocor sering tercecer di tumpukan obrolan WhatsApp yang panjang.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 4. Key Features Section */}
      <section id="fitur" className="py-24 bg-white border-y border-slate-100 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-20">
            <h2 className="text-brand-600 font-semibold tracking-wide uppercase mb-3">Solusi Cerdas untuk Kos Anda</h2>
            <h3 className="text-3xl md:text-4xl font-bold text-slate-900">Tinggalkan cara lama, beralih ke otomatis</h3>
          </div>

          <div className="space-y-24">
            {/* Feature 1 */}
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
                <div className="w-12 h-12 bg-blue-100 text-brand-600 rounded-xl flex items-center justify-center mb-6 shadow-sm">
                  <MessageSquareWarning className="w-6 h-6" />
                </div>
                <h4 className="text-2xl md:text-3xl font-bold text-slate-900 mb-4">Pengingat WhatsApp Otomatis</h4>
                <p className="text-slate-600 text-lg leading-relaxed mb-6">
                  Kirim pengingat tagihan H-3 dan H-1 secara otomatis langsung via WhatsApp. Pesan disesuaikan dengan nama penyewa dan nominal. Tidak ada lagi percakapan canggung saat menagih.
                </p>
                <ul className="space-y-3">
                  <li className="flex items-center gap-3 text-slate-700">
                    <Check className="w-5 h-5 text-emerald-500" /> Personalisasi pesan per penyewa
                  </li>
                  <li className="flex items-center gap-3 text-slate-700">
                    <Check className="w-5 h-5 text-emerald-500" /> Format tagihan jelas & profesional
                  </li>
                </ul>
              </motion.div>
              <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="bg-slate-100 rounded-2xl p-6 border border-slate-200">
                {/* Mock WA Chat */}
                <div className="bg-[#EFEAE2] rounded-xl overflow-hidden shadow-inner flex flex-col h-72">
                  <div className="bg-[#075E54] text-white p-3 font-semibold flex items-center gap-3">
                    <div className="w-8 h-8 bg-slate-300 rounded-full"></div>
                    JuraganKos Bot
                  </div>
                  <div className="flex-1 p-4 space-y-4 flex flex-col justify-end">
                    <div className="bg-white rounded-lg rounded-tl-none p-3 max-w-[85%] self-start shadow-sm text-sm">
                      Halo Budi, mengingatkan untuk tagihan kos Kamar 01 sebesar Rp 1.500.000 jatuh tempo dalam 3 hari. Mohon segera diselesaikan ya. 🙏
                      <span className="text-[10px] text-slate-400 block text-right mt-1">10:00</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Feature 2 */}
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="order-2 md:order-1 bg-slate-100 rounded-2xl p-6 border border-slate-200">
                {/* Mock Payment */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col items-center justify-center h-72">
                  <div className="w-24 h-24 bg-slate-200 flex items-center justify-center mb-4 rounded-lg relative overflow-hidden">
                    {/* Fake QR */}
                    <div className="w-16 h-16 bg-slate-800 rounded-sm"></div>
                    <div className="absolute inset-0 border-4 border-slate-200 rounded-lg"></div>
                  </div>
                  <div className="text-center font-bold text-slate-900 mb-1">Scan QRIS</div>
                  <div className="text-sm text-slate-500 mb-4">Gopay, OVO, Dana, ShopeePay</div>
                  <div className="w-full h-px bg-slate-100 my-2"></div>
                  <div className="w-full flex justify-between items-center text-sm font-medium">
                    <span className="text-slate-600">Virtual Account</span>
                    <span className="text-brand-600">BCA, Mandiri, BRI</span>
                  </div>
                </div>
              </motion.div>
              <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="order-1 md:order-2">
                <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center mb-6 shadow-sm">
                  <CreditCard className="w-6 h-6" />
                </div>
                <h4 className="text-2xl md:text-3xl font-bold text-slate-900 mb-4">Integrasi Pembayaran Non-Tunai</h4>
                <p className="text-slate-600 text-lg leading-relaxed mb-6">
                  Terima pembayaran sewa melalui Virtual Account Bank & QRIS secara instan. Biarkan sistem mencatat tagihan lunas secara otomatis tanpa harus mengecek mutasi manual.
                </p>
                <ul className="space-y-3">
                  <li className="flex items-center gap-3 text-slate-700">
                    <Check className="w-5 h-5 text-emerald-500" /> Konfirmasi pembayaran otomatis
                  </li>
                  <li className="flex items-center gap-3 text-slate-700">
                    <Check className="w-5 h-5 text-emerald-500" /> Mendukung 20+ metode pembayaran
                  </li>
                </ul>
              </motion.div>
            </div>
            
            {/* Feature 3 */}
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
                <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-xl flex items-center justify-center mb-6 shadow-sm">
                  <BarChart3 className="w-6 h-6" />
                </div>
                <h4 className="text-2xl md:text-3xl font-bold text-slate-900 mb-4">Dasbor Analitik Real-time</h4>
                <p className="text-slate-600 text-lg leading-relaxed mb-6">
                  Lacak tingkat hunian kamar, pantau penyewa aktif, dan tinjau target pendapatan bulanan secara instan dari satu dasbor terpusat.
                </p>
                <ul className="space-y-3">
                  <li className="flex items-center gap-3 text-slate-700">
                    <Check className="w-5 h-5 text-emerald-500" /> Laporan Laba/Rugi instan
                  </li>
                  <li className="flex items-center gap-3 text-slate-700">
                    <Check className="w-5 h-5 text-emerald-500" /> Unduh data ke Excel/PDF
                  </li>
                </ul>
              </motion.div>
              <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="bg-slate-100 rounded-2xl p-6 border border-slate-200">
                {/* Mock Chart */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 h-72 flex flex-col">
                  <div className="font-semibold text-slate-900 mb-4">Pendapatan Bulan Ini</div>
                  <div className="text-3xl font-bold text-brand-600 mb-6">Rp 15.000.000</div>
                  <div className="flex-1 flex items-end gap-2 px-2">
                    {/* simple bars */}
                    {[40, 60, 50, 80, 70, 90].map((h, i) => (
                      <div key={i} className="flex-1 bg-brand-100 rounded-t-sm relative group hover:bg-brand-400 transition-colors" style={{ height: `${h}%` }}>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Testimonials Section */}
      <section className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-brand-600 font-semibold tracking-wide uppercase mb-3">Dengar dari Sesama Juragan</h2>
            <h3 className="text-3xl md:text-4xl font-bold text-slate-900">Lebih dari 1,000 pemilik kos telah bergabung</h3>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm relative">
              <Quote className="absolute top-6 right-6 w-8 h-8 text-brand-100" />
              <div className="flex gap-1 mb-4">
                {[1,2,3,4,5].map(i => <Star key={i} className="w-4 h-4 text-amber-400 fill-current" />)}
              </div>
              <p className="text-slate-700 leading-relaxed mb-6 italic">"Penagihan jadi otomatis, hidup saya lebih tenang! Tidak usah repot scroll chat WA satu-satu lagi."</p>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-slate-200 rounded-full border-2 border-white shadow-sm"></div>
                <div>
                  <h5 className="font-bold text-slate-900">Pak Anton</h5>
                  <p className="text-sm text-slate-500">Kos Bahagia, Jakarta</p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm relative">
              <Quote className="absolute top-6 right-6 w-8 h-8 text-brand-100" />
              <div className="flex gap-1 mb-4">
                {[1,2,3,4,5].map(i => <Star key={i} className="w-4 h-4 text-amber-400 fill-current" />)}
              </div>
              <p className="text-slate-700 leading-relaxed mb-6 italic">"Akhirnya saya tahu persis berapa laba bersih kos saya per bulan tanpa buka excel beribet."</p>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-slate-200 rounded-full border-2 border-white shadow-sm"></div>
                <div>
                  <h5 className="font-bold text-slate-900">Ibu Sari</h5>
                  <p className="text-sm text-slate-500">Kos Putri Melati, Yogyakarta</p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm relative">
              <Quote className="absolute top-6 right-6 w-8 h-8 text-brand-100" />
              <div className="flex gap-1 mb-4">
                {[1,2,3,4,5].map(i => <Star key={i} className="w-4 h-4 text-amber-400 fill-current" />)}
              </div>
              <p className="text-slate-700 leading-relaxed mb-6 italic">"Penghuni jadi lebih disiplin bayar tepat waktu karena ada reminder terus. Fitur QA-nya juara!"</p>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-slate-200 rounded-full border-2 border-white shadow-sm"></div>
                <div>
                  <h5 className="font-bold text-slate-900">Rizky</h5>
                  <p className="text-sm text-slate-500">Griya Kos, Bandung</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Mid-CTA Banner */}
      <section className="bg-brand-600 py-16 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-brand-500 rounded-full blur-3xl opacity-50"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-500 rounded-full blur-3xl opacity-50"></div>
        <div className="max-w-4xl mx-auto px-4 relative z-10 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">Siap beralih ke autopilot?</h2>
          <p className="text-brand-100 text-lg mb-8 max-w-2xl mx-auto">Tingkatkan efisiensi properti Anda hari ini juga. Tidak perlu kartu kredit untuk mulai percobaan gratis.</p>
          <button className="bg-white text-brand-600 hover:bg-brand-50 px-8 py-4 rounded-full text-lg font-bold shadow-lg transition-all hover:shadow-xl hover:-translate-y-1">
            Mulai Sekarang
          </button>
        </div>
      </section>

      {/* 7. Visual Demo Section */}
      <section id="demo" className="py-24 bg-white border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="text-brand-600 font-semibold tracking-wide uppercase mb-3">Dasbor Jelas untuk Keputusan Pintar</h2>
            <p className="text-slate-600 text-lg">Kelola laporan yang kompleks menjadi antarmuka yang ramah pengguna.</p>
          </div>

          <div className="flex flex-col lg:flex-row gap-12">
            <div className="lg:w-1/3 flex flex-col gap-4">
              {tabs.map((tab) => (
                <button 
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`p-6 text-left rounded-2xl transition-all border ${activeTab === tab.id ? 'bg-brand-50 border-brand-200 shadow-sm' : 'bg-transparent border-transparent hover:bg-slate-50'}`}
                >
                  <div className={`flex items-center gap-3 font-bold text-lg mb-2 ${activeTab === tab.id ? 'text-brand-700' : 'text-slate-700'}`}>
                    {tab.icon} {tab.title}
                  </div>
                  <p className={`text-sm ${activeTab === tab.id ? 'text-brand-600' : 'text-slate-500'}`}>
                    {tab.desc}
                  </p>
                </button>
              ))}
            </div>
            <div className="lg:w-2/3 bg-slate-100 rounded-3xl p-4 md:p-8 border border-slate-200 shadow-inner flex items-center justify-center min-h-[400px]">
              <AnimatePresence mode="wait">
                <motion.div 
                  key={activeTab}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="w-full h-full bg-white rounded-2xl shadow-sm border border-slate-200 p-6 overflow-hidden flex flex-col"
                >
                  {/* Mock content based on tab */}
                  {activeTab === 0 && (
                    <div className="w-full flex-1">
                       <div className="h-6 w-48 bg-slate-200 rounded mb-6"></div>
                       <div className="grid grid-cols-3 gap-4 mb-8">
                         <div className="p-4 bg-slate-50 rounded-lg">
                           <div className="text-xs text-slate-500 mb-1">Total Kamar</div>
                           <div className="text-2xl font-bold">20</div>
                         </div>
                         <div className="p-4 bg-emerald-50 rounded-lg">
                           <div className="text-xs text-emerald-600 mb-1">Terisi</div>
                           <div className="text-2xl font-bold text-emerald-700">18</div>
                         </div>
                         <div className="p-4 bg-rose-50 rounded-lg">
                           <div className="text-xs text-rose-600 mb-1">Kosong</div>
                           <div className="text-2xl font-bold text-rose-700">2</div>
                         </div>
                       </div>
                       <div className="h-32 bg-slate-100 rounded-lg flex items-end justify-center px-4 pt-4 gap-2">
                          {[30, 50, 40, 70, 80, 90, 85].map((v, i) => <div key={i} className="flex-1 bg-brand-200 rounded-t-md" style={{height: `${v}%`}}/>)}
                       </div>
                    </div>
                  )}
                  {activeTab === 1 && (
                    <div className="w-full flex-1">
                      <div className="h-6 w-48 bg-slate-200 rounded mb-6"></div>
                      <div className="space-y-3">
                        {[1, 2, 3, 4].map(i => (
                          <div key={i} className="flex justify-between items-center p-3 border-b border-slate-100 last:border-0">
                            <div className="flex gap-4">
                              <div className="bg-brand-100 text-brand-700 font-bold px-3 py-1 rounded">Tgl {i * 5}</div>
                              <div>
                                <div className="h-4 w-24 bg-slate-200 rounded mb-1"></div>
                                <div className="h-3 w-16 bg-slate-100 rounded"></div>
                              </div>
                            </div>
                            <div className="h-6 w-20 bg-rose-100 rounded-full"></div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {activeTab === 2 && (
                    <div className="w-full flex-1">
                       <div className="h-6 w-48 bg-slate-200 rounded mb-6"></div>
                       <div className="flex gap-4 mb-6">
                         <div className="flex-1 p-4 border border-slate-200 rounded-xl flex items-center justify-between">
                            <span className="text-slate-500">Pemasukan</span>
                            <span className="font-bold text-emerald-600">+Rp 20M</span>
                         </div>
                         <div className="flex-1 p-4 border border-slate-200 rounded-xl flex items-center justify-between">
                            <span className="text-slate-500">Pengeluaran</span>
                            <span className="font-bold text-rose-600">-Rp 3M</span>
                         </div>
                       </div>
                       <div className="h-4 w-full bg-slate-100 rounded-full overflow-hidden flex">
                          <div className="h-full bg-emerald-400" style={{width: '85%'}}></div>
                          <div className="h-full bg-rose-400" style={{width: '15%'}}></div>
                       </div>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>

      {/* 8. How-it-Works Section */}
      <section className="py-24 bg-slate-50 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
           <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-brand-600 font-semibold tracking-wide uppercase mb-3">Sangat Mudah Dipakai</h2>
            <h3 className="text-3xl md:text-4xl font-bold text-slate-900">3 Langkah Menuju Kos yang Lebih Baik</h3>
          </div>

          <div className="grid md:grid-cols-3 gap-12 relative">
            {/* Connecting Line */}
            <div className="hidden md:block absolute top-12 left-1/6 right-1/6 h-0.5 bg-slate-200 z-0"></div>

            <div className="relative z-10 flex flex-col items-center text-center">
              <div className="w-24 h-24 rounded-full border-4 border-white bg-slate-100 text-slate-400 font-bold text-3xl flex items-center justify-center mb-6 shadow-sm">1</div>
              <h4 className="text-xl font-bold text-slate-900 mb-2">Daftar</h4>
              <p className="text-slate-600">Buat akun JuraganKos dalam 1 menit. Tanpa ribet setup awal.</p>
            </div>
            
            <div className="relative z-10 flex flex-col items-center text-center">
              <div className="w-24 h-24 rounded-full border-4 border-white bg-brand-600 text-white font-bold text-3xl flex items-center justify-center mb-6 shadow-md transform md:-translate-y-4">2</div>
              <h4 className="text-xl font-bold text-slate-900 mb-2">Impor Data Kos</h4>
              <p className="text-slate-600">Tambahkan detail kamar dan data penghuni dengan mudah via form interaktif.</p>
            </div>

            <div className="relative z-10 flex flex-col items-center text-center">
              <div className="w-24 h-24 rounded-full border-4 border-white bg-slate-100 text-slate-400 font-bold text-3xl flex items-center justify-center mb-6 shadow-sm">3</div>
              <h4 className="text-xl font-bold text-slate-900 mb-2">Mulai Kelola</h4>
              <p className="text-slate-600">Nikmati otomatisasi penagihan dan pantau laporan harian langsung dari HP-mu.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 9. Pricing Section */}
      <section id="harga" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-brand-600 font-semibold tracking-wide uppercase mb-3">Harga Fleksibel</h2>
            <h3 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Investasi untuk efisiensi properti Anda</h3>
            <p className="text-slate-600 text-lg">Biaya yang terjangkau dan menyesuaikan secara sempurna dengan skala bisnis kos Anda.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
            {/* Starter Plan */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0 }}
              className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-sm flex flex-col"
            >
              <div className="mb-6">
                <h4 className="text-xl font-bold text-slate-900 mb-2">Pemula <span className="text-slate-500 font-medium text-base">(Free)</span></h4>
                <p className="text-sm text-slate-500">Cocok untuk pemilik kos yang baru mulai go-digital.</p>
              </div>
              <div className="mb-8">
                <span className="text-3xl font-extrabold text-slate-900">Rp 0</span>
                <span className="text-slate-500 font-medium text-sm"> / bulan</span>
              </div>
              <ul className="space-y-4 mb-8 flex-1 text-sm">
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-brand-500 shrink-0" />
                  <span className="text-slate-700">Batas 1 Properti (Maksimal 10 Kamar)</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-brand-500 shrink-0" />
                  <span className="text-slate-700">Pencatatan tagihan & pembayaran manual</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-brand-500 shrink-0" />
                  <span className="text-slate-700">Dasbor analitik dasar</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-brand-500 shrink-0" />
                  <span className="text-slate-700">Manajemen data penghuni dasar</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-brand-500 shrink-0" />
                  <span className="text-slate-700">Dukungan pelanggan standar (Email)</span>
                </li>
              </ul>
              <button 
                onClick={() => {
                  if (!isLoggedIn) {
                    setAuthMode('register');
                    setIsAuthModalOpen(true);
                  } else {
                    setToastMessage('Mengarahkan ke halaman pembayaran...');
                    setTimeout(() => setToastMessage(''), 3000);
                  }
                }}
                className="w-full py-3 px-6 rounded-xl border-2 border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 hover:border-slate-300 transition-colors"
              >
                Pilih Paket
              </button>
            </motion.div>

            {/* Basic Plan */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-sm flex flex-col"
            >
              <div className="mb-6">
                <h4 className="text-xl font-bold text-slate-900 mb-2">Basic <span className="text-slate-500 font-medium text-base">/ Juragan Muda</span></h4>
                <p className="text-sm text-slate-500">Otomatisasi dasar untuk menghemat waktu penagihan.</p>
              </div>
              <div className="mb-8">
                <span className="text-3xl font-extrabold text-slate-900">Rp 50.000</span>
                <span className="text-slate-500 font-medium text-sm"> / bulan</span>
              </div>
              <ul className="space-y-4 mb-8 flex-1 text-sm">
                <li className="flex items-start gap-3 text-slate-500">
                   <strong className="text-slate-700 font-medium">Semua di paket Pemula ditambah:</strong>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-brand-500 shrink-0" />
                  <span className="text-slate-700">Kamar Tak Terbatas (Batas 1 Lokasi Properti)</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-brand-500 shrink-0" />
                  <span className="text-slate-700">Pengingat WhatsApp Otomatis (H-3 dan Hari H)</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-brand-500 shrink-0" />
                  <span className="text-slate-700">Pencatatan pengeluaran & pemasukan (Buku Kas)</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-brand-500 shrink-0" />
                  <span className="text-slate-700">Download laporan keuangan (PDF)</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-brand-500 shrink-0" />
                  <span className="text-slate-700">1 Akun Admin/Penjaga Kos tambahan</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-brand-500 shrink-0" />
                  <span className="text-slate-700">Dukungan pelanggan reguler (WhatsApp)</span>
                </li>
              </ul>
              <button 
                onClick={() => {
                  if (!isLoggedIn) {
                    setAuthMode('register');
                    setIsAuthModalOpen(true);
                  } else {
                    setToastMessage('Mengarahkan ke halaman pembayaran...');
                    setTimeout(() => setToastMessage(''), 3000);
                  }
                }}
                className="w-full py-3 px-6 rounded-xl border-2 border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 hover:border-slate-300 transition-colors"
              >
                Pilih Paket
              </button>
            </motion.div>

            {/* Pro Plan */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="bg-brand-600 rounded-3xl p-6 md:p-8 border border-brand-500 shadow-2xl relative flex flex-col transform lg:-translate-y-4 z-10"
            >
              <div className="absolute top-0 right-6 md:right-8 -translate-y-1/2">
                <span className="bg-gradient-to-r from-amber-400 to-amber-500 text-white text-xs font-bold uppercase tracking-wider py-1.5 px-4 rounded-full shadow-md">
                  Populer
                </span>
              </div>
              <div className="mb-6">
                <h4 className="text-xl font-bold text-white mb-2">Pro <span className="text-brand-200 font-medium text-base">/ Juragan</span></h4>
                <p className="text-sm text-brand-100">Buka seluruh potensi profit dan manajemen multi-kos.</p>
              </div>
              <div className="mb-8">
                <span className="text-3xl font-extrabold text-white">Rp 199.000</span>
                <span className="text-brand-200 font-medium text-sm"> / bulan</span>
              </div>
              <ul className="space-y-4 mb-8 flex-1 text-sm">
                <li className="flex items-start gap-3 text-brand-200">
                  <strong className="text-white font-medium">Semua di paket Basic ditambah:</strong>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-amber-400 shrink-0" />
                  <span className="text-white">Hingga 5 Lokasi Properti Kos</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-amber-400 shrink-0" />
                  <span className="text-white">Integrasi Pembayaran Non-Tunai (QRIS & Virtual Account)</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-amber-400 shrink-0" />
                  <span className="text-white">Pengaturan jadwal WA Pengingat kustom</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-amber-400 shrink-0" />
                  <span className="text-white">Pencatatan denda keterlambatan otomatis</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-amber-400 shrink-0" />
                  <span className="text-white">Laporan laba/rugi interaktif & unduh Excel (XLSX)</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-amber-400 shrink-0" />
                  <span className="text-white">Hingga 5 Akun Admin dengan pembatasan hak akses</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-amber-400 shrink-0" />
                  <span className="text-white">Prioritas dukungan pelanggan</span>
                </li>
              </ul>
              <button 
                onClick={() => {
                  if (!isLoggedIn) {
                    setAuthMode('register');
                    setIsAuthModalOpen(true);
                  } else {
                    setToastMessage('Mengarahkan ke halaman pembayaran...');
                    setTimeout(() => setToastMessage(''), 3000);
                  }
                }}
                className="w-full py-3 px-6 rounded-xl bg-white text-brand-600 font-bold hover:bg-brand-50 shadow-lg transition-colors"
              >
                Pilih Paket
              </button>
            </motion.div>

            {/* Enterprise Plan */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
              className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-sm flex flex-col"
            >
              <div className="mb-6">
                <h4 className="text-xl font-bold text-slate-900 mb-2">Enterprise <span className="text-slate-500 font-medium text-base">/ Sultan</span></h4>
                <p className="text-sm text-slate-500">Kendali penuh untuk bisnis properti skala besar.</p>
              </div>
              <div className="mb-8">
                <span className="text-3xl font-extrabold text-slate-900">Rp 499.000</span>
                <span className="text-slate-500 font-medium text-sm"> / bulan</span>
              </div>
              <ul className="space-y-4 mb-8 flex-1 text-sm">
                <li className="flex items-start gap-3 text-slate-500">
                   <strong className="text-slate-700 font-medium">Semua di paket Pro ditambah:</strong>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-brand-500 shrink-0" />
                  <span className="text-slate-700">Lokasi Properti Tak Terbatas</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-brand-500 shrink-0" />
                  <span className="text-slate-700">Pesan WA menggunakan nama brand kos (White-label)</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-brand-500 shrink-0" />
                  <span className="text-slate-700">Sistem manajemen komplain (Ticketing)</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-brand-500 shrink-0" />
                  <span className="text-slate-700">Integrasi API sistem internal</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-brand-500 shrink-0" />
                  <span className="text-slate-700">Akun staf/admin tak terbatas</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-brand-500 shrink-0" />
                  <span className="text-slate-700">Dedicated Account Manager (VIP 24/7)</span>
                </li>
              </ul>
              <button 
                onClick={() => {
                  if (!isLoggedIn) {
                    setAuthMode('register');
                    setIsAuthModalOpen(true);
                  } else {
                    setToastMessage('Mengarahkan ke halaman pembayaran...');
                    setTimeout(() => setToastMessage(''), 3000);
                  }
                }}
                className="w-full py-3 px-6 rounded-xl border-2 border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 hover:border-slate-300 transition-colors"
              >
                Pilih Paket
              </button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 10. FAQ Section */}
      <section className="py-24 bg-slate-50 border-t border-slate-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Punya Pertanyaan? Kami Punya Jawabannya.</h2>
          </div>

          <div className="space-y-4">
            {[
              { q: "Apakah data saya aman?", a: "Tentu. Data Anda disimpan di server cloud tersertifikasi dengan enkripsi end-to-end standar industri perbankan." },
              { q: "Bagaimana jika saya punya ratusan kamar?", a: "Sistem kami dirancang untuk skala besar. Tidak peduli 5 atau 500 kamar, performa tetap cepat dan akurat." },
              { q: "Apakah pengingat WA berbayar terpisah?", a: "Tidak. Jika Anda berlangganan paket Juragan, kuota pengiriman WA sudah termasuk dalam biaya bulanan per kamar tanpa biaya tambahan." },
              { q: "Cara integrasi Payment Gateway?", a: "Pendaftaran Payment Gateway otomatis diproses setelah Anda mengisi KYC lengkap, proses persetujuan hanya memakan waktu maksimal 2x24 jam kerja." }
            ].map((faq, index) => (
              <div key={index} className="bg-white border text-left border-slate-200 rounded-xl overflow-hidden shadow-sm transition-all hover:border-slate-300">
                <button 
                  onClick={() => toggleFaq(index)}
                  className="w-full px-6 py-4 flex justify-between items-center text-left"
                >
                  <span className="font-bold text-slate-900">{faq.q}</span>
                  {openFaqIndex === index ? <Minus className="w-5 h-5 text-slate-400 shrink-0" /> : <Plus className="w-5 h-5 text-slate-400 shrink-0" />}
                </button>
                <AnimatePresence>
                  {openFaqIndex === index && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="px-6 pb-4 text-slate-600 leading-relaxed"
                    >
                      {faq.a}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 11. Footer Section */}
      <footer className="bg-slate-900 border-t border-slate-800 pt-16 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6 mb-12">
            <div className="flex items-center gap-2">
              <div className="bg-white/10 text-white p-1.5 rounded-lg border border-white/20">
                <Building2 className="w-6 h-6" />
              </div>
              <span className="font-bold text-xl tracking-tight text-white">JuraganKos</span>
            </div>
            
            <div className="flex flex-wrap justify-center gap-6 text-sm text-slate-400">
              <a href="#fitur" className="hover:text-white transition-colors">Fitur</a>
              <a href="#harga" className="hover:text-white transition-colors">Harga</a>
              <a href="#" className="hover:text-white transition-colors">Kontak</a>
              <a href="#" className="hover:text-white transition-colors">Syarat Ketentuan</a>
              <a href="#" className="hover:text-white transition-colors">Kebijakan Privasi</a>
            </div>
          </div>
          
          <div className="border-t border-slate-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-slate-500">
            <p>&copy; {new Date().getFullYear()} JuraganKos. Hak Cipta Dilindungi.</p>
            <p>Dibuat dengan ❤️ di Indonesia</p>
          </div>
        </div>
      </footer>

      {/* Floating Chat Widget */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
        {/* Chat Window */}
        <AnimatePresence>
          {isChatOpen && (
            <motion.div 
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              className="bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden w-80 sm:w-96 mb-4 flex flex-col"
            >
              {/* Header */}
              <div className="bg-brand-600 p-4 flex justify-between items-center text-white">
                <div className="flex items-center gap-2">
                  <div className="bg-white/20 p-1.5 rounded-full">
                    <Bot className="w-5 h-5" />
                  </div>
                  <span className="font-bold">Asisten AI JuraganKos</span>
                </div>
                <button onClick={() => setIsChatOpen(false)} className="text-white hover:text-brand-100 transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              {/* Messages Area */}
              <div className="bg-slate-50 p-4 min-h-[250px] max-h-[350px] flex flex-col gap-3 overflow-y-auto">
                {messages.map((msg, idx) => (
                  <div 
                    key={idx} 
                    className={`p-3 rounded-2xl text-sm max-w-[85%] shadow-sm whitespace-pre-wrap ${
                      msg.sender === 'user' 
                        ? 'bg-brand-600 text-white self-end rounded-tr-none' 
                        : 'bg-white border border-slate-200 text-slate-700 self-start rounded-tl-none'
                    }`}
                  >
                    {msg.text}
                  </div>
                ))}
                {isTyping && (
                  <div className="p-3 rounded-2xl text-sm max-w-[85%] shadow-sm bg-white border border-slate-200 text-slate-500 self-start rounded-tl-none flex items-center gap-2">
                    <span className="animate-bounce">●</span>
                    <span className="animate-bounce delay-100">●</span>
                    <span className="animate-bounce delay-200">●</span>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
              
              {/* Input Area */}
              <div className="p-4 bg-white border-t border-slate-100 flex gap-2">
                <input 
                  type="text" 
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Ketik pesan..." 
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-full px-4 py-2 text-sm focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
                />
                <button 
                  onClick={handleSendMessage}
                  className="bg-brand-600 hover:bg-brand-700 text-white p-2 rounded-full transition-colors flex-shrink-0"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* FAB */}
        <button 
          onClick={() => setIsChatOpen(!isChatOpen)}
          className={`p-4 rounded-full shadow-xl transition-all transform hover:scale-105 flex items-center justify-center ${isChatOpen ? 'bg-slate-800 text-white' : 'bg-brand-600 text-white hover:bg-brand-700'}`}
        >
          {isChatOpen ? <X className="w-6 h-6" /> : <Bot className="w-6 h-6" />}
        </button>
      </div>

      {/* Auth Modal */}
      <AnimatePresence>
        {isAuthModalOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 z-[60] flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden relative"
            >
              <button 
                onClick={() => setIsAuthModalOpen(false)}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
              
              <div className="p-8">
                <h3 className="text-2xl font-bold text-slate-900 mb-6 text-center">
                  {authMode === 'login' ? 'Masuk ke Akun' : 'Daftar Akun Baru'}
                </h3>
                
                <div className="space-y-4">
                  {authMode === 'register' && (
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Nama Lengkap</label>
                      <input 
                        type="text" 
                        placeholder="Masukkan nama lengkap" 
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all"
                      />
                    </div>
                  )}
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                    <input 
                      type="email" 
                      placeholder="juragan@contoh.com" 
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                    <input 
                      type="password" 
                      placeholder="••••••••" 
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all"
                    />
                  </div>
                  
                  {/* Mock Captcha */}
                  <div className="flex flex-col gap-2 mt-2">
                    <div className="flex items-center gap-3">
                      <div className="flex-1 bg-slate-200 text-slate-800 font-mono text-xl font-bold tracking-[0.25em] py-3 px-4 rounded-lg select-none line-through decoration-slate-400 text-center flex items-center justify-center">
                        {captchaCode}
                      </div>
                      <button 
                        onClick={() => setCaptchaCode(generateCaptcha())}
                        className="p-3 bg-slate-100 rounded-lg text-slate-600 hover:text-brand-600 hover:bg-brand-50 transition-colors shrink-0"
                        title="Refresh Captcha"
                      >
                        <RefreshCw className="w-6 h-6" />
                      </button>
                    </div>
                    <input 
                      type="text" 
                      value={captchaInput}
                      onChange={(e) => {
                        setCaptchaInput(e.target.value);
                        if (captchaError) setCaptchaError('');
                      }}
                      placeholder="Masukkan kode di atas..." 
                      className={`w-full bg-slate-50 border ${captchaError ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-slate-200 focus:ring-brand-500 focus:border-brand-500'} rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 transition-all`}
                    />
                    {captchaError && (
                      <span className="text-xs text-red-500 font-medium">{captchaError}</span>
                    )}
                  </div>
                  
                  <button 
                    disabled={isLoading}
                    onClick={(e) => {
                      e.preventDefault();
                      if (!captchaInput) {
                        setCaptchaError('Silakan masukkan kode Captcha.');
                        setCaptchaInput('');
                        setCaptchaCode(generateCaptcha());
                        return;
                      }
                      if (captchaInput.toUpperCase() !== captchaCode.toUpperCase()) {
                        setCaptchaError('Kode Captcha salah. Silakan coba lagi dengan kode baru.');
                        setCaptchaInput('');
                        setCaptchaCode(generateCaptcha());
                        return;
                      }
                      setIsLoading(true);
                      setTimeout(() => {
                        setIsLoading(false);
                        setIsLoggedIn(true);
                        setIsAuthModalOpen(false);
                        setToastMessage('Verifikasi berhasil! Selamat datang, Juragan.');
                        setTimeout(() => setToastMessage(''), 3000);
                      }, 1500);
                    }}
                    className={`w-full py-3 rounded-xl font-bold transition-all mt-4 text-white shadow-md ${
                      isLoading ? 'bg-slate-400 cursor-not-allowed flex items-center justify-center gap-2' : 'bg-brand-600 hover:bg-brand-700 hover:-translate-y-0.5'
                    }`}
                  >
                    {isLoading ? (
                      <>
                        <RefreshCw className="w-5 h-5 animate-spin" /> Memproses...
                      </>
                    ) : (
                      authMode === 'login' ? 'Masuk' : 'Buat Akun'
                    )}
                  </button>
                  
                  <div className="text-center pt-4">
                    <button 
                      onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}
                      className="text-sm text-slate-500 hover:text-brand-600 font-medium transition-colors"
                    >
                      {authMode === 'login' ? 'Belum punya akun? Daftar' : 'Sudah punya akun? Masuk'}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 50, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: 50, x: '-50%' }}
            className="fixed bottom-10 left-1/2 transform -translate-x-1/2 bg-green-600 text-white px-6 py-3 rounded-lg shadow-xl z-[100] font-medium flex items-center gap-3 whitespace-nowrap"
          >
            <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

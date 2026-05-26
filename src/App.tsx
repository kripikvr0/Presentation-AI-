/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence, useScroll, useSpring, useMotionValue, useTransform } from 'motion/react';
import { 
  Brain, 
  Cpu, 
  X,
  User,
  Layout,
  LucideIcon,
  ChevronUp,
  ChevronDown,
  ExternalLink,
  Sun,
  Moon,
  Lightbulb,
  HeartHandshake,
  Gamepad2,
  MessageSquareShare,
  QrCode,
  Cat,
  Grid3x3,
  Gauge,
  StickyNote
} from 'lucide-react';

interface Member {
  name: string;
  role: string;
  presenter: string;
}

const GeminiSparkle = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <path d="M12 2C12 7.5 16.5 12 22 12C16.5 12 12 16.5 12 22C12 16.5 7.5 12 2 12C7.5 12 12 7.5 12 2Z" fill="currentColor"/>
  </svg>
);

interface ShowcaseItem {
  id: string;
  type: string;
  name: string;
  prompt: string;
  asset: string;
  icon: LucideIcon;
}

// --- DATA ---
const MEMBERS: Member[] = [
  { name: 'Fikri', role: 'Host & Definisi', presenter: 'Fikri' },
  { name: 'Niko', role: 'Cara Kerja AI', presenter: 'Niko' },
  { name: 'Fatir', role: 'Manfaat & Risiko', presenter: 'Fatir' },
  { name: 'Riski Maulana', role: 'Masa Depan AI', presenter: 'Riski' },
];

const SHOWCASE_ITEMS: ShowcaseItem[] = [
  { id: 'hole-in-one', type: 'Game', name: 'Hole In One', prompt: 'Buatkan mini game golf hole in one...', asset: 'https://ai.studio/apps/fe3db672-dc2d-4023-bf98-595bdd1a6176?fullscreenApplet=true', icon: Gamepad2 },
  { id: 'wa-direct-link', type: 'Utility', name: 'WA Direct Link', prompt: 'Bikin tool buat generate whatsapp direct link dengan pesan...', asset: 'https://ai.studio/apps/e26bb075-3293-4c34-b17b-adad1516c6de?fullscreenApplet=true', icon: MessageSquareShare },
  { id: 'qrmaker', type: 'Utility', name: 'QR Maker', prompt: 'Buatkan QR code generator yang bisa dicustomize...', asset: 'https://ai.studio/apps/f11acbc6-3f79-422e-b1ed-db6926517fd7?fullscreenApplet=true', icon: QrCode },
  { id: 'stretch-cat', type: 'Game', name: 'Stretch Cat', prompt: 'Buat game interaktif kucing yang bisa diregangkan (stretch)...', asset: 'https://ai.studio/apps/b7a2bfd1-bc22-46df-b8e3-1bfdbcee72de?fullscreenApplet=true', icon: Cat },
  { id: 'instagrid', type: 'Utility', name: 'InstaGRID', prompt: 'Buat web app untuk memotong gambar menjadi grid Instagram...', asset: 'https://ai.studio/apps/dbdd727a-4337-4bb7-bda8-4292855c012d?fullscreenApplet=true', icon: Grid3x3 },
  { id: 'speedtest', type: 'Utility', name: 'SpeedTest', prompt: 'Bikinin web panel untuk speed test koneksi internet...', asset: 'https://ai.studio/apps/70c86be3-df7d-4b05-b2f9-57db8f1891a5?fullscreenApplet=true', icon: Gauge },
  { id: 'air-hockey', type: 'Game', name: 'Air Hockey', prompt: 'Buatkan arcade game air hockey yang interaktif...', asset: 'https://ai.studio/apps/431a7073-7feb-402a-b5e7-07954517ef0a?fullscreenApplet=true', icon: Gamepad2 },
  { id: 'neural-network', type: 'Web', name: 'Neural Network', prompt: 'Buatkan visualisasi neural network yang interaktif dengan kanvas...', asset: 'assets/showcase/web-neural-network.html', icon: Brain },
];

const PRESENTER_NOTES = [
  "Slide 1 (Intro): Selamat datang! Mulai dengan perkenalan audiens secara interaktif. Sebutkan bahwa ini adalah presentasi mengenai Artificial Intelligence dari Kelompok 2.",
  "Slide 2 (Cover): Perkenalkan judul utama: 'Artificial Intelligence'. Tarik perhatian audiens dengan menanyakan siapa yang sudah pernah menggunakan AI hari ini.",
  "Slide 3 (Definisi AI): Jelaskan bahwa AI bukan sekadar robot. Ini adalah program komputer yang dilatih untuk meniru kognisi manusia (seperti memecahkan masalah atau belajar dari pola).",
  "Slide 4 (Cara Kerja AI): Fokus ke analogi otak. Jelaskan urutan dari Input -> Hidden Layers (proses trial-error) -> Output.",
  "Slide 5 (Manfaat & Risiko): Sebutkan sisi positif (Efisiensi, Kesehatan) lalu seimbangkan dengan potensi negatif (Kehilangan Pekerjaan, Bias Data).",
  "Slide 6 (Risiko/Disrupsi Lanjutan): Perdalam ancaman AI jika tidak diregulasi. Gunakan contoh nyata, seperti deepfake atau pergeseran industri.",
  "Slide 7 (Timeline Masa Depan): Berikan gambaran prediksi evolusi AI dari saat ini hingga masa depan (seperti Artificial General Intelligence/AGI).",
  "Slide 8 (Showcase): Berikan demonstrasi langsung aplikasi atau interaksi yang telah dibuat oleh kelompok. Ajak audiens untuk proaktif bertanya.",
  "Slide 9 (Kesimpulan): Rangkum dengan pesan bahwa AI adalah alat/tools (bukan pengganti manusia seutuhnya). Ucapkan terima kasih dan buka sesi QnA."
];

// --- EASING & VARIANTS ---
const PRIMARY_EASE = [0.22, 1, 0.36, 1] as const;

export let globalSlideDirection = 1;

const SLIDE_VARIANTS = {
  initial: () => ({
    opacity: 0,
    y: globalSlideDirection > 0 ? "100%" : "-100%",
    scale: 0.9,
    filter: "blur(15px)",
    zIndex: 10,
  }),
  animate: {
    opacity: 1,
    y: "0%",
    scale: 1,
    filter: "blur(0px)",
    zIndex: 5,
  },
  exit: () => ({
    opacity: 0,
    y: globalSlideDirection > 0 ? "-30%" : "30%",
    scale: 0.85,
    filter: "blur(20px)",
    zIndex: 0,
  })
};

const SLIDE_TRANSITION = {
  duration: 1.1,
  ease: [0.19, 1, 0.22, 1] as const,
};

function InteractiveBackground() {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 50, damping: 20 });
  const smoothY = useSpring(mouseY, { stiffness: 50, damping: 20 });
  
  useEffect(() => {
    const handlePointerMove = (e: MouseEvent) => {
      smoothX.set(e.clientX - window.innerWidth / 2);
      smoothY.set(e.clientY - window.innerHeight / 2);
    };
    window.addEventListener('mousemove', handlePointerMove);
    return () => window.removeEventListener('mousemove', handlePointerMove);
  }, [smoothX, smoothY]);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-[60] flex items-center justify-center text-primary/5">
      {/* Subtle Grid Pattern for structure */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(0,0,0,0.01)_1px,transparent_1px),linear-gradient(to_bottom,rgba(0,0,0,0.01)_1px,transparent_1px)] bg-[size:100px_100px] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,#000_70%,transparent_100%)] dark:bg-[linear-gradient(to_right,rgba(255,255,255,0.01)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.01)_1px,transparent_1px)]" />
      
      {/* Magic glow following mouse - subtle and matching primary */}
      <motion.div
        style={{ x: smoothX, y: smoothY }}
        className="absolute w-[80vw] h-[80vw] bg-primary/5 rounded-full blur-[150px]"
      />
      
      {/* Counter-movement accent glow - Ultra subtle */}
      <motion.div
        style={{ 
          x: useTransform(smoothX, (v) => -v * 0.2), 
          y: useTransform(smoothY, (v) => -v * 0.2) 
        }}
        className="absolute w-[30vw] h-[30vw] bg-primary/5 opacity-[0.02] rounded-full blur-[120px]"
      />
    </div>
  );
}

export default function App() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [showNotes, setShowNotes] = useState(false);
  const [portalItem, setPortalItem] = useState<ShowcaseItem | null>(null);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('theme') as 'light' | 'dark' || 'dark';
    }
    return 'dark';
  });

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');
  const lastScrollTime = useRef(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ container: containerRef });
  const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });

  const totalSlides = 9;

  const navigate = useCallback((direction: 'next' | 'prev') => {
    const now = Date.now();
    if (now - lastScrollTime.current < 900 || portalItem) return;
    
    if (direction === 'next' && currentSlide < totalSlides - 1) {
      globalSlideDirection = 1;
      setCurrentSlide(prev => prev + 1);
      lastScrollTime.current = now;
    } else if (direction === 'prev' && currentSlide > 0) {
      globalSlideDirection = -1;
      setCurrentSlide(prev => prev - 1);
      lastScrollTime.current = now;
    }
  }, [currentSlide, portalItem, totalSlides]);

  const forceNavigate = useCallback((index: number) => {
    const now = Date.now();
    if (now - lastScrollTime.current < 900 || portalItem) return;
    
    globalSlideDirection = index > currentSlide ? 1 : -1;
    setCurrentSlide(index);
    lastScrollTime.current = now;
  }, [currentSlide, portalItem]);

  const touchStartY = useRef(0);
  const touchEndY = useRef(0);
  const scrollRef = useRef<HTMLElement | null>(null);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
    touchEndY.current = e.touches[0].clientY;
    scrollRef.current = (e.target as HTMLElement).closest('.overflow-y-auto');
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    touchEndY.current = e.touches[0].clientY;
  }, []);

  const handleTouchEnd = useCallback(() => {
    if (!touchStartY.current || !touchEndY.current) return;
    const distance = touchStartY.current - touchEndY.current;
    
    // Increased threshold for less slippery feel
    if (Math.abs(distance) > 100) {
      if (scrollRef.current) {
        const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
        const isAtTop = scrollTop <= 0;
        const isAtBottom = scrollTop + clientHeight >= scrollHeight - 1;
        
        if (distance > 0 && !isAtBottom) return; // Swiping up, but not at bottom
        if (distance < 0 && !isAtTop) return;    // Swiping down, but not at top
      }
      navigate(distance > 0 ? 'next' : 'prev');
    }
    
    touchStartY.current = 0;
    touchEndY.current = 0;
  }, [navigate]);

  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      // Significantly increase wheel threshold to prevent accidental slides
      if (Math.abs(e.deltaY) < 40) return;

      const target = e.target as HTMLElement;
      const scrollableContext = target.closest('.overflow-y-auto');
      
      if (scrollableContext) {
        const { scrollTop, scrollHeight, clientHeight } = scrollableContext;
        const isAtTop = scrollTop <= 0;
        const isAtBottom = scrollTop + clientHeight >= scrollHeight - 1;
        
        if (e.deltaY > 0 && !isAtBottom) return;
        if (e.deltaY < 0 && !isAtTop) return;
      }

      navigate(e.deltaY > 0 ? 'next' : 'prev');
    };
    const container = containerRef.current;
    if (container) container.addEventListener('wheel', handleWheel, { passive: false });
    return () => container?.removeEventListener('wheel', handleWheel);
  }, [navigate]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown' || e.key === 'PageDown') navigate('next');
      if (e.key === 'ArrowUp' || e.key === 'PageUp') navigate('prev');
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [navigate]);

  return (
    <div className="bg-background text-foreground h-[100dvh] overflow-hidden relative font-sans selection:bg-primary selection:text-primary-foreground">
      <InteractiveBackground />
      {/* Theme Toggle */}
      {/* Notes Toggle Button */}
      <motion.button
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setShowNotes(prev => !prev)}
        aria-label="Toggle presenter notes"
        className={`fixed top-20 right-6 z-[100] p-3 rounded-full backdrop-blur-md border border-border/50 shadow-lg transition-all duration-300 ${showNotes ? 'bg-primary text-primary-foreground border-primary/50' : 'bg-card/80 text-foreground hover:bg-primary/20'}`}
      >
        <StickyNote size={20} />
      </motion.button>

      {/* Presenter Notes Viewer */}
      <AnimatePresence>
        {showNotes && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="fixed bottom-6 md:bottom-12 left-6 md:left-12 max-w-md md:max-w-lg p-6 bg-card/90 backdrop-blur-xl border border-border text-card-foreground shadow-2xl rounded-2xl z-[150]"
          >
            <div className="flex items-center gap-2 mb-3">
              <StickyNote size={16} className="text-primary" />
              <h3 className="font-mono text-xs uppercase tracking-widest text-muted-foreground font-semibold">Presenter Notes</h3>
            </div>
            <p className="text-sm md:text-base font-light leading-relaxed">
              {PRESENTER_NOTES[currentSlide]}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={toggleTheme}
        aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
        className="fixed top-6 right-6 z-[100] p-3 rounded-full bg-card/80 backdrop-blur-md border border-border/50 shadow-lg text-foreground hover:bg-primary hover:text-primary-foreground hover:border-primary/50 transition-all duration-300"
      >
        <motion.div animate={{ rotate: theme === 'dark' ? 180 : 0 }} transition={{ duration: 0.5, ease: "backOut" }}>
          {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
        </motion.div>
      </motion.button>

      {/* Progress Bar */}
      <motion.div className="fixed top-0 left-0 right-0 h-1 bg-primary/80 backdrop-blur-sm z-[100] origin-left shadow-[0_0_10px_rgba(var(--primary),0.5)]" style={{ scaleX }} />

      {/* Navigation Dots */}
      <div className="fixed right-2 md:right-8 top-1/2 -translate-y-1/2 z-50 flex flex-col gap-2 md:gap-3 scale-75 md:scale-100 origin-right">
        {[
          "Kelompok 2", "Artificial Intelligence", "Definisi AI", 
          "Arsitektur Data", "Manfaat Nyata", "Risiko & Disrupsi", 
          "Timeline Masa Depan", "Showcase", "Kesimpulan"
        ].map((title, i) => (
          <motion.button 
            key={i} 
            onClick={() => forceNavigate(i)}
            className="group p-2 flex justify-center items-center cursor-pointer relative z-[300]" 
            aria-label={`Go to slide ${i + 1}`}
            whileHover={{ scale: 1.2 }}
            whileTap={{ scale: 0.9 }}
          >
             {/* Tooltip on hover */}
             <div className="absolute right-8 opacity-0 group-hover:opacity-100 group-hover:-translate-x-1 transition-all duration-300 pointer-events-none pr-3">
               <div className="bg-foreground text-background text-[10px] uppercase tracking-widest px-3 py-2 rounded-md whitespace-nowrap shadow-xl font-medium">
                 {title}
               </div>
             </div>
             <div className={`w-[3px] rounded-full transition-all duration-500 ease-out shadow-sm ${currentSlide === i ? 'h-10 bg-primary shadow-[0_0_8px_rgba(var(--primary),0.6)]' : 'h-2.5 bg-primary/20 group-hover:bg-primary/80 group-hover:h-5'}`} />
          </motion.button>
        ))}
      </div>

      {/* Slide Container */}
      <main 
        ref={containerRef} 
        className="h-full w-full relative z-10 overflow-hidden"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <style>{`
          main > section {
            position: absolute !important;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
          }
        `}</style>
        <AnimatePresence initial={false} custom={globalSlideDirection}>
          {currentSlide === 0 && <SlideIntro key="intro" />}
          {currentSlide === 1 && <SlideCover key="cover" />}
          {currentSlide === 2 && <SlideDefinition key="definition" />}
          {currentSlide === 3 && <SlideHowWorks key="works" />}
          {currentSlide === 4 && <SlidePros key="pros" />}
          {currentSlide === 5 && <SlideCons key="cons" />}
          {currentSlide === 6 && <SlideFuture key="future" />}
          {currentSlide === 7 && <SlideShowcase key="showcase" onOpenPortal={setPortalItem} />}
          {currentSlide === 8 && <SlideOutro key="outro" />}
        </AnimatePresence>
      </main>

      <div className="fixed bottom-6 right-6 flex flex-col gap-2 z-[300] md:hidden">
        <button 
          onClick={() => forceNavigate(Math.max(0, currentSlide - 1))} 
          disabled={currentSlide === 0} 
          aria-label="Previous slide"
          className="p-4 bg-foreground/10 rounded-full text-foreground disabled:opacity-30 disabled:cursor-not-allowed shadow-[0_4px_12px_rgba(0,0,0,0.5)] active:scale-95 transition-transform backdrop-blur-md"
        >
          <ChevronUp size={24} />
        </button>
        <button 
          onClick={() => forceNavigate(Math.min(totalSlides - 1, currentSlide + 1))} 
          disabled={currentSlide === totalSlides - 1} 
          aria-label="Next slide"
          className="p-4 bg-foreground/10 rounded-full text-foreground disabled:opacity-30 disabled:cursor-not-allowed shadow-[0_4px_12px_rgba(0,0,0,0.5)] active:scale-95 transition-transform backdrop-blur-md"
        >
          <ChevronDown size={24} />
        </button>
      </div>

      {/* Portal System */}
      <AnimatePresence>
        {portalItem && <PortalView item={portalItem} onClose={() => setPortalItem(null)} />}
      </AnimatePresence>
    </div>
  );
}

// --- SLIDE COMPONENTS ---

function SlideIntro() {
  return (
    <motion.section 
      variants={SLIDE_VARIANTS}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={SLIDE_TRANSITION}
      className="h-[100dvh] flex flex-col items-center justify-start p-6 md:p-8 bg-background relative overflow-y-auto overflow-x-hidden pt-24 md:pt-32 pb-12 md:pb-24"
    >
      {/* Purity - No background gradients on this slide */}
      
      <motion.div
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3, ease: PRIMARY_EASE, duration: 1 }}
        className="text-center mb-24 relative z-10"
      >
        <div className="inline-flex items-center gap-3 px-3 py-1.5 rounded-full border border-primary/10 bg-primary/5 mb-8">
           <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
           <span className="text-[9px] font-mono tracking-[0.3em] uppercase text-primary/70">Kelompok 2</span>
        </div>
        <h2 className="text-[clamp(3rem,8vw,6rem)] font-serif italic text-foreground tracking-tighter mb-8 leading-tight capitalize flex justify-center gap-4 flex-wrap">
          {["Artificial", "Intelligence"].map((word, w_idx) => (
            <span key={word} className="overflow-hidden inline-flex">
              {word.split('').map((letter, i) => (
                 <motion.span
                   key={i}
                   initial={{ y: "150%", rotate: 10, opacity: 0 }}
                   animate={{ y: 0, rotate: 0, opacity: 1 }}
                   transition={{ delay: 0.5 + (w_idx * 0.1) + (i * 0.03), duration: 0.8, ease: PRIMARY_EASE }}
                   className="inline-block"
                 >
                   {letter}
                 </motion.span>
              ))}
            </span>
          ))}
        </h2>
        <p className="mt-8 text-muted-foreground uppercase tracking-[0.5em] text-[9px] font-medium">Kelas X • Semester 2</p>
      </motion.div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-12 w-full max-w-[90vw] xl:max-w-6xl relative z-10">
        {MEMBERS.map((m, i) => (
          <motion.div 
            key={m.name} 
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 + (i * 0.1), duration: 0.8, ease: PRIMARY_EASE }}
            whileHover={{ y: -5 }}
            className="group text-center cursor-default"
          >
             <User className="text-primary/20 group-hover:text-primary transition-colors mx-auto mb-4" size={20} />
             <div className="font-serif italic text-xl mb-1 text-foreground/90 group-hover:text-foreground transition-colors">{m.name}</div>
             <div className="text-[9px] text-muted-foreground font-mono uppercase tracking-widest leading-relaxed">{m.role}</div>
          </motion.div>
        ))}
      </div>
    </motion.section>
  );
}

function SlideCover() {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const containerRef = useRef<HTMLElement>(null);
  const { scrollY } = useScroll({ container: containerRef });
  
  const handleMouseMove = (e: React.MouseEvent) => {
    const { clientX, clientY } = e;
    const { innerWidth, innerHeight } = window;
    mouseX.set(clientX - innerWidth / 2);
    mouseY.set(clientY - innerHeight / 2);
  };
  
  const rotateX = useSpring(useTransform(mouseY, [-window.innerHeight / 2, window.innerHeight / 2], [15, -15]), { stiffness: 100, damping: 30 });
  const rotateY = useSpring(useTransform(mouseX, [-window.innerWidth / 2, window.innerWidth / 2], [-15, 15]), { stiffness: 100, damping: 30 });
  
  const bgMouseX = useSpring(useTransform(mouseX, [-window.innerWidth / 2, window.innerWidth / 2], [30, -30]), { stiffness: 50, damping: 30 });
  const bgMouseY = useSpring(useTransform(mouseY, [-window.innerHeight / 2, window.innerHeight / 2], [30, -30]), { stiffness: 50, damping: 30 });

  return (
    <motion.section 
      ref={containerRef}
      variants={SLIDE_VARIANTS}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={SLIDE_TRANSITION}
      onMouseMove={handleMouseMove}
      className="h-[100dvh] w-full flex flex-col items-center justify-start text-center p-6 md:p-8 bg-background perspective-1000 relative overflow-y-auto overflow-x-hidden pt-36 md:pt-32 pb-12 md:pb-24"
    >
      <motion.div 
        style={{ x: bgMouseX, y: bgMouseY }}
        className="absolute inset-0 bg-[radial-gradient(circle_at_center,theme(colors.foreground/5%)_0%,transparent_70%)] pointer-events-none scale-110" 
      />
      
      {/* Floating Elements Background */}
      {Array.from({ length: 15 }).map((_, i) => (
        <motion.div
          key={`float-${i}`}
          initial={{ 
            opacity: 0, 
            x: (Math.random() - 0.5) * window.innerWidth, 
            y: (Math.random() - 0.5) * window.innerHeight,
            scale: 0 
          }}
          animate={{ 
            opacity: [0.1, 0.3, 0.1],
            y: [null, (Math.random() - 0.5) * 100],
            rotate: [0, 360],
            scale: Math.random() * 0.5 + 0.5
          }}
          transition={{ 
            duration: Math.random() * 10 + 10, 
            repeat: Infinity,
            repeatType: "reverse",
            delay: Math.random() * 2 
          }}
          className="absolute text-foreground/5 font-mono text-xl whitespace-nowrap pointer-events-none select-none mix-blend-overlay"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            x: useTransform(mouseX, [-window.innerWidth / 2, window.innerWidth / 2], [i * 2, -i * 2]),
            y: useTransform(scrollY, [0, 1000], [0, i % 2 === 0 ? 200 : -200])
          }}
        >
          {['01000001', '01001001', 'Neural Net', 'import torch', 'epochs=1000', 'await fetch', 'f(x) = σ(Wx + b)', 'loss_fn()'][i % 8]}
        </motion.div>
      ))}

      <motion.div
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        className="relative z-10 flex flex-col items-center w-full max-w-5xl"
      >
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2, duration: 1.5, ease: PRIMARY_EASE }}
          className="mb-4 inline-flex items-center gap-3 px-4 py-2 rounded-full border border-primary/20 bg-primary/5 backdrop-blur-sm"
          style={{ translateZ: 50 }}
        >
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-primary"></span>
          </span>
          <span className="text-sm font-mono tracking-widest text-primary uppercase">The Future Is Now</span>
        </motion.div>

        <motion.h1 
          initial={{ y: 50, letterSpacing: '0.3em', opacity: 0 }}
          animate={{ y: 0, letterSpacing: '0.05em', opacity: 1 }}
          transition={{ delay: 0.4, duration: 1.2, ease: PRIMARY_EASE }}
          className="text-[max(4rem,min(15vw,12rem))] lg:text-[max(6rem,min(12vw,14rem))] font-serif italic leading-[0.8] text-foreground mb-8 lg:mb-12 tracking-tighter cursor-default select-none relative"
        >
          <span className="inline-block hover:text-primary transition-colors duration-500">A</span>
          <span className="inline-block hover:text-primary transition-colors duration-500">I</span>
          <motion.span 
            className="absolute -right-8 lg:-right-16 top-0 text-primary/40" 
            animate={{ rotate: 360 }}
            transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
          >
            <Brain size={48} className="md:w-32 md:h-32 opacity-20" />
          </motion.span>
        </motion.h1>
      </motion.div>
      
      <motion.div 
        style={{ rotateX, rotateY, translateZ: 60 }}
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ delay: 0.9, duration: 1, ease: PRIMARY_EASE }}
        className="relative z-20 backdrop-blur-xl bg-card/40 p-8 rounded-3xl border border-border/10 shadow-2xl max-w-3xl w-full mx-4 mt-8 group"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 rounded-3xl" />
        <h2 className="text-[clamp(1.5rem,5vw,4.5rem)] font-serif italic font-medium mb-4 text-foreground drop-shadow-sm leading-tight text-balance">
          Artificial Intelligence
        </h2>
        <p className="text-[clamp(1.125rem,2vw,1.5rem)] text-muted-foreground font-light leading-relaxed text-balance">
          Eksplorasi Revolusi Teknologi yang Menghubungkan 
          <span className="font-mono text-primary text-sm mx-2 bg-primary/10 px-2 py-1 rounded">Data</span> 
          dengan Realitas Masa Depan.
        </p>
      </motion.div>
    </motion.section>
  );
}

function SlideDefinition() {
  const [activePill, setActivePill] = useState<number | null>(null);
  const [activeTimeline, setActiveTimeline] = useState<number | null>(null);

  return (
    <motion.section 
      variants={SLIDE_VARIANTS}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={SLIDE_TRANSITION}
      className="h-[100dvh] flex flex-col items-center justify-start p-6 md:p-12 bg-background relative overflow-y-auto overflow-x-hidden pt-24 md:pt-32 pb-12 md:pb-24"
    >
      {/* Decorative Background Elements */}
      <div className="absolute top-[10%] -right-[5%] w-[50%] h-[50%] bg-[radial-gradient(circle_at_center,theme(colors.primary/10%)_0%,transparent_60%)] rounded-full blur-[80px] pointer-events-none" />
      <div className="absolute -bottom-[10%] -left-[5%] w-[40%] h-[40%] bg-[radial-gradient(circle_at_center,theme(colors.foreground/5%)_0%,transparent_60%)] rounded-full blur-[80px] pointer-events-none" />
      
      <div className="max-w-[90vw] xl:max-w-7xl w-full grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center z-10 perspective-1000">
        <div>
          <motion.div
            initial={{ opacity: 0, scale: 0.8, rotateX: 45 }}
            animate={{ opacity: 1, scale: 1, rotateX: 0 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 100, damping: 20 }}
            className="w-20 h-20 bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/20 rounded-3xl flex items-center justify-center mb-8 shadow-[0_0_40px_rgba(var(--primary),0.2)] relative"
          >
             <div className="absolute inset-0 bg-primary/20 animate-ping rounded-3xl opacity-20" style={{ animationDuration: '3s' }} />
             <Brain className="text-primary" size={40} />
          </motion.div>
          <motion.h2 
            initial={{ x: -30, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.8, ease: "backOut" }}
            className="text-[clamp(3rem,6vw,5.5rem)] font-serif italic mb-8 tracking-tighter text-foreground leading-[1.1] pb-2"
          >
            Artificial Intelligence
          </motion.h2>
          <motion.p 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.8 }}
            className="text-[clamp(1.1rem,2vw,1.4rem)] text-muted-foreground font-light italic mb-12 border-l-[3px] border-primary/50 pl-6 lg:pl-8 leading-relaxed rounded-r-2xl bg-gradient-to-r from-primary/5 via-primary/5 to-transparent py-5 lg:py-6 text-balance shadow-sm"
          >
            "Kemampuan logis komputasi untuk melakukan tugas prediktif dan analitik yang biasanya memerlukan kecerdasan sadar manusia."
          </motion.p>
          <ul className="space-y-4 lg:space-y-5 relative">
            {/* Connecting line for visual rhythm */}
            <div className="absolute left-[31px] top-6 bottom-6 w-px bg-foreground/10 pointer-events-none hidden md:block" />
            
            {[
              { label: 'Machine Learning', icon: Cpu, desc: 'Sistem komputasi inferensial yang belajar mandiri dari struktur data histori, tanpa pemrograman instruksional eksplisit.' },
              { label: 'Natural Language Processing', icon: Brain, desc: 'Model linguistik generatif untuk penalaran kontekstual, klasifikasi, dan sintesis bahasa manusia.' },
              { label: 'Computer Vision', icon: Layout, desc: 'Algoritma persepsi spasial yang mensimulasikan interpretasi dan reduksi dimensi dari matriks visual kompleks.' }
            ].map((pill, i) => {
              const isActive = activePill === i;
              return (
              <motion.li 
                key={pill.label}
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.5 + (i * 0.1), type: "spring", stiffness: 60, damping: 15 }}
                onClick={() => setActivePill(isActive ? null : i)}
                className={`group cursor-pointer relative z-10 transition-all duration-500 ease-out p-5 md:pl-5 border rounded-2xl md:rounded-[2rem] shadow-sm transform-gpu ${isActive ? 'bg-card/80 border-primary/40 shadow-xl shadow-primary/10' : 'border-border/10 hover:border-primary/20 hover:bg-card/40 bg-card/20 hover:scale-[1.02]'} backdrop-blur-md overflow-hidden`}
              >
                {/* Active glow background */}
                {isActive && <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent pointer-events-none" />}
                
                <div className="flex items-center gap-5 md:gap-6 relative z-10">
                  <div className={`w-14 h-14 md:w-16 md:h-16 shrink-0 border rounded-[1.25rem] flex items-center justify-center transition-all duration-500 ${isActive ? 'bg-primary border-primary text-primary-foreground shadow-lg shadow-primary/30 scale-110' : 'bg-background border-border/10 text-muted-foreground group-hover:bg-primary/10 group-hover:border-primary/30 group-hover:text-primary'} relative overflow-hidden`}
                  >
                    {!isActive && <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />}
                    <pill.icon size={24} className="relative z-10 transition-transform duration-500 group-hover:scale-110" />
                  </div>
                  <span className={`text-lg md:text-xl font-light tracking-wide transition-colors duration-300 ${isActive ? 'text-foreground font-medium' : 'text-foreground/70 group-hover:text-foreground'}`}>{pill.label}</span>
                </div>
                <AnimatePresence>
                  {isActive && (
                    <motion.div
                      initial={{ height: 0, opacity: 0, y: -10 }}
                      animate={{ height: "auto", opacity: 1, y: 0 }}
                      exit={{ height: 0, opacity: 0, y: -10 }}
                      transition={{ duration: 0.4, ease: [0.19, 1, 0.22, 1] }}
                      className="overflow-hidden relative z-10"
                    >
                      <p className="text-[13px] md:text-sm text-foreground/70 leading-relaxed md:leading-loose pt-4 ml-[4.75rem] md:ml-[5.5rem] mr-2 font-mono tracking-tight text-balance">
                         {pill.desc}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.li>
            )})}
          </ul>
        </div>
        
        {/* Timeline Column */}
        <div className="relative p-6 lg:p-12 lg:pr-0 border-t lg:border-t-0 lg:border-l border-border/10 mt-8 lg:mt-0 pt-16 lg:pt-12">
          {/* Subtle gradient for separation */}
          <div className="absolute -left-px top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-primary/20 to-transparent hidden lg:block" />
          
          <div className="absolute left-[34px] lg:left-[60px] top-12 bottom-12 w-px bg-gradient-to-b from-transparent via-foreground/10 to-transparent" />
          <div className="space-y-6 lg:space-y-8 relative flex flex-col justify-center h-full">
            {[
              { year: '1950', title: 'Turing Test', desc: 'Pemodelan awal tentang metrik kesadaran mesin, mendefinisikan batasan kecerdasan.', tag: 'Foundation' },
              { year: '1997', title: 'Deep Blue', desc: 'Algoritma komputasi brute-force mengalahkan juara dunia catur manusia, Garry Kasparov.', tag: 'Milestone' },
              { year: '2016', title: 'AlphaGo', desc: 'Reinforcement learning neural network menaklukkan kompleksitas eksponensial di permainan Go.', tag: 'Revolution' },
              { year: '2022+', title: 'Generative Era', desc: 'Arsitektur transformer memungkinkan sintesis multimodal dan penalaran near-human.', tag: 'Current' }
            ].map((item, i) => {
              const isActive = activeTimeline === i;
              return (
              <motion.div 
                key={item.year}
                initial={{ x: 20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.6 + (i * 0.15), type: "spring", stiffness: 80 }}
                onClick={() => setActiveTimeline(isActive ? null : i)}
                className={`group flex gap-8 md:gap-10 items-start relative ml-2 md:ml-0 cursor-pointer p-5 md:p-6 -m-4 md:-m-6 rounded-[2rem] transition-all duration-500 ease-out transform-gpu ${isActive ? 'bg-card/60 border border-primary/20 backdrop-blur-xl shadow-2xl scale-[1.02]' : 'hover:bg-card/30 border border-transparent hover:scale-[1.01]'}`}
              >
                <div className={`w-3.5 h-3.5 rounded-full border-2 z-10 mt-1.5 transition-all duration-500 shrink-0 ${isActive ? 'bg-primary border-primary shadow-[0_0_20px_theme(colors.primary/90%)] scale-150' : 'bg-background border-border/40 group-hover:bg-foreground group-hover:border-foreground group-hover:shadow-[0_0_15px_theme(colors.foreground/60%)] group-hover:scale-125'}`} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2">
                    <span className={`font-mono text-xs tracking-[0.25em] transition-colors duration-300 ${isActive ? 'text-primary font-bold' : 'text-foreground/40 group-hover:text-primary/70'}`}>{item.year}</span>
                    <span className={`px-2 py-0.5 rounded text-[9px] uppercase tracking-widest font-mono border transition-colors ${isActive ? 'border-primary/30 text-primary bg-primary/5' : 'border-border/20 text-muted-foreground/60 group-hover:border-primary/20 group-hover:text-primary/70'}`}>{item.tag}</span>
                  </div>
                  <h3 className={`text-2xl md:text-[1.75rem] font-medium tracking-tight mb-2 transition-colors duration-300 ${isActive ? 'text-foreground font-semibold' : 'text-foreground/80 group-hover:text-foreground'}`}>{item.title}</h3>
                  <div className={`overflow-hidden transition-all duration-500 ease-[0.19,1,0.22,1] ${isActive ? 'max-h-32 opacity-100 mt-3' : 'max-h-0 opacity-0 mt-0'}`}>
                    <p className="text-muted-foreground text-[15px] font-light leading-relaxed truncate-lines-3 whitespace-normal">{item.desc}</p>
                  </div>
                </div>
              </motion.div>
            )})}
          </div>
        </div>
      </div>
    </motion.section>
  );
}

function SlideHowWorks() {
  const [activeTooltip, setActiveTooltip] = useState<string | null>(null);

  return (
    <motion.section 
      variants={SLIDE_VARIANTS}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={SLIDE_TRANSITION}
      className="h-[100dvh] flex flex-col items-center justify-start p-6 md:p-8 bg-background relative overflow-y-auto overflow-x-hidden pt-24 md:pt-32 pb-12 md:pb-24"
    >
       <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,theme(colors.foreground/2%)_0%,transparent_70%)]" />
       <h2 className="text-[clamp(3.5rem,7vw,5.5rem)] font-display font-light mb-16 md:mb-24 tracking-tighter z-10 text-center leading-tight">Arsitektur Kecerdasan</h2>
       
       <div className="flex flex-col md:flex-row gap-8 lg:gap-16 items-center z-10 w-full justify-center max-w-7xl mx-auto mt-8">
          {/* Input Node */}
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="relative flex items-center shrink-0 cursor-pointer"
            onMouseEnter={() => setActiveTooltip('input')}
            onMouseLeave={() => setActiveTooltip(null)}
            onClick={() => setActiveTooltip(activeTooltip === 'input' ? null : 'input')}
          >
            <div className={`w-32 h-32 md:w-36 md:h-36 border rounded-3xl backdrop-blur-md flex flex-col items-center justify-center gap-4 z-20 transition-all duration-300 ${activeTooltip === 'input' ? 'border-primary/50 bg-primary/10 ring-4 ring-primary/20 scale-105' : 'border-border/10 bg-card/80 shadow-2xl'}`}>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${activeTooltip === 'input' ? 'bg-primary/20 text-primary' : 'bg-foreground/5 text-muted-foreground'}`}>
                <Layout size={20} />
              </div>
              <div className="font-mono text-[10px] uppercase tracking-widest text-foreground/50 text-center px-4">Raw<br/>Data Input</div>
            </div>

            <AnimatePresence>
              {activeTooltip === 'input' && (
                <motion.div 
                  initial={{ opacity: 0, y: 15, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 15, scale: 0.9 }}
                  className="absolute top-full mt-6 left-1/2 -translate-x-1/2 w-[280px] p-4 bg-popover text-popover-foreground text-sm rounded-xl border border-border shadow-2xl z-50 text-center font-light leading-relaxed pointer-events-none"
                >
                  <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-popover border-t border-l border-border transform rotate-45" />
                  <span className="font-medium text-foreground">Input Layer:</span> Menerima data mentah (gambar, teks, instruksi) lalu mengubahnya menjadi format angka agar dapat diproses oleh AI.
                </motion.div>
              )}
            </AnimatePresence>

            {/* Connection Line */}
            <div className="hidden md:block w-6 lg:w-12 h-px bg-gradient-to-r from-foreground/20 to-foreground/5 relative z-10 transition-opacity duration-300">
              <div className={`absolute top-1/2 left-0 w-full h-[1px] bg-primary origin-left animate-[flowRight_2s_ease-in-out_infinite] transition-all duration-300 ${activeTooltip === 'input' ? 'opacity-100 shadow-[0_0_10px_var(--color-primary)]' : 'opacity-50'}`} />
            </div>
          </motion.div>

          {/* Neural Network Iframe */}
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5 }}
            className={`w-full md:w-[400px] lg:w-[500px] h-[300px] md:h-[400px] border bg-card/60 backdrop-blur-xl rounded-[2rem] md:rounded-[2.5rem] overflow-hidden relative z-30 transition-all duration-500 ${activeTooltip === 'hidden' ? 'border-primary/50 shadow-[0_0_40px_rgba(255,255,255,0.1)] ring-4 ring-primary/20 scale-[1.02]' : 'border-border/10 ring-1 ring-primary/20 shadow-[0_0_50px_rgba(0,0,0,0.2)]'}`}
            onMouseLeave={() => setActiveTooltip(null)}
          >
            <div 
              className="absolute top-4 left-6 flex items-center gap-2 z-40 cursor-help px-3 py-1.5 rounded-full bg-foreground/5 hover:bg-foreground/10 transition-colors border border-border/10"
              onMouseEnter={() => setActiveTooltip('hidden')}
              onClick={() => setActiveTooltip(activeTooltip === 'hidden' ? null : 'hidden')}
            >
               <span className={`w-2 h-2 rounded-full transition-colors ${activeTooltip === 'hidden' ? 'bg-primary shadow-[0_0_10px_var(--color-primary)]' : 'bg-green-500 shadow-[0_0_10px_#22c55e]'}`} />
               <span className="text-[10px] font-mono tracking-widest text-foreground/70 uppercase select-none">Hidden Layers</span>
            </div>

            <AnimatePresence>
              {activeTooltip === 'hidden' && (
                <motion.div 
                  initial={{ opacity: 0, x: -10, scale: 0.95 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: -10, scale: 0.95 }}
                  className="absolute top-16 left-6 w-[280px] p-4 bg-popover/95 backdrop-blur-sm text-popover-foreground text-sm rounded-xl border border-border shadow-2xl z-50 text-left font-light leading-relaxed pointer-events-none"
                >
                  <span className="font-medium text-foreground">Hidden Layer:</span> Pusat "otak" AI. Jaringan ini mencari pola, relasi data, dan algoritma melalui jutaan probabilitas dan kalkulasi matematis canggih sebelum memberikan kesimpulan.
                </motion.div>
              )}
            </AnimatePresence>

            <iframe 
              src="assets/showcase/web-neural-network.html" 
              className={`w-full h-full border-0 pointer-events-auto transition-opacity duration-300 ${activeTooltip === 'hidden' ? 'opacity-50' : 'opacity-100'}`}
              title="Neural Network Visualization"
            />
          </motion.div>

           {/* Output Node */}
           <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.7 }}
            className="relative flex items-center shrink-0 cursor-pointer"
            onMouseEnter={() => setActiveTooltip('output')}
            onMouseLeave={() => setActiveTooltip(null)}
            onClick={() => setActiveTooltip(activeTooltip === 'output' ? null : 'output')}
          >
            {/* Connection Line */}
            <div className="hidden md:block w-6 lg:w-12 h-px bg-gradient-to-l from-foreground/20 to-foreground/5 relative z-10">
               <div className={`absolute top-1/2 left-0 w-full h-[1px] bg-foreground origin-left animate-[flowRight_2s_ease-in-out_infinite_animation-delay-1s] transition-all duration-300 ${activeTooltip === 'output' ? 'opacity-100 shadow-[0_0_10px_#fff]' : 'opacity-50'}`} />
            </div>
            <div className={`w-32 h-32 md:w-36 md:h-36 border rounded-3xl backdrop-blur-md flex flex-col items-center justify-center gap-4 z-20 transition-all duration-300 ${activeTooltip === 'output' ? 'border-primary/50 bg-primary/10 ring-4 ring-primary/20 scale-105' : 'border-border/10 bg-card/80 shadow-2xl'}`}>
               <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${activeTooltip === 'output' ? 'bg-primary/20 text-primary' : 'bg-foreground/5 text-foreground'}`}>
                <Brain size={20} />
              </div>
              <div className={`font-mono text-[10px] uppercase tracking-widest text-center px-4 font-bold transition-colors ${activeTooltip === 'output' ? 'text-primary' : 'text-foreground/80'}`}>Predictive<br/>Output</div>
            </div>

            <AnimatePresence>
              {activeTooltip === 'output' && (
                <motion.div 
                  initial={{ opacity: 0, y: 15, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 15, scale: 0.9 }}
                  className="absolute top-full mt-6 left-1/2 -translate-x-1/2 w-[280px] p-4 bg-popover text-popover-foreground text-sm rounded-xl border border-border shadow-2xl z-50 text-center font-light leading-relaxed pointer-events-none"
                >
                  <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-popover border-t border-l border-border transform rotate-45" />
                  <span className="font-medium text-foreground">Output Layer:</span> Kumpulan node terakhir yang menyajikan hasil akhir—baik itu prediksi, klasifikasi, probabilitas, maupun aksi responsif dari AI.
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
       </div>

       <motion.p 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1 }}
        className="mt-20 md:mt-24 text-muted-foreground max-w-2xl text-center text-lg md:text-xl font-light leading-relaxed px-8"
      >
         AI menempuh metode trial-and-error ribuan kali per detik, memperkuat koneksi <span className="text-foreground">neuron buatan</span> yang benar hingga mencapai tingkat akurasi super-human.
       </motion.p>
       
       <style>{`
          @keyframes flowRight {
             0% { transform: scaleX(0); transform-origin: left; opacity: 0; }
             50% { transform: scaleX(1); transform-origin: left; opacity: 1; }
             50.1% { transform: scaleX(1); transform-origin: right; opacity: 1; }
             100% { transform: scaleX(0); transform-origin: right; opacity: 0; }
          }
       `}</style>
    </motion.section>
  );
}

function SlidePros() {
  const [activeItem, setActiveItem] = useState<string | null>(null);
  
  const items = [
    { label: 'Efisiensi', desc: 'Otomatisasi tugas rutin & analisis cepat.', detail: 'Sistem komputasi mampu memproses jutaan data dalam satuan detik, mengenali anomali, dan mengeksekusi operasi logis tanpa henti, mengurangi margin of error secara drastis.', icon: Cpu },
    { label: 'Kesehatan', desc: 'Deteksi penyakit dini & riset obat baru.', detail: 'Implementasi neural network dalam pencitraan medis telah meningkatkan akurasi deteksi kanker stadium awal. AI juga mereduksi siklus riset molekuler untuk obat.', icon: Brain },
    { label: 'Edukasi', desc: 'Pembelajaran personal sesuai kecepatan.', detail: 'Lingkungan belajar adaptif menganalisis kelemahan komprehensif murid, memodifikasi kurikulum secara real-time, dan memberikan respons layaknya tutor manusia.', icon: User },
    { label: 'Sains', desc: 'Memecahkan masalah fisika & biologi kompleks.', detail: 'Dari pemodelan pelipatan protein (AlphaFold) hingga sintesis material baru, AI memangkas puluhan tahun riset ilmiah menjadi hitungan bulan atau minggu.', icon: Layout },
  ];
  return (
    <motion.section 
      variants={SLIDE_VARIANTS}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={SLIDE_TRANSITION}
      className="h-[100dvh] flex flex-col items-center justify-start p-6 md:p-8 bg-background relative overflow-y-auto overflow-x-hidden pt-24 md:pt-32 pb-12 md:pb-24"
    >
       <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-green-500/5 blur-[150px] rounded-full pointer-events-none" />
       
       <h2 className="text-[clamp(3rem,8vw,6rem)] font-display font-light mb-12 md:mb-20 tracking-tighter relative z-10 text-center leading-tight">Manfaat <span className="font-bold text-primary">Nyata</span></h2>
       
       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 max-w-7xl w-full relative z-10 px-4">
         {items.map((item, i) => {
           const isActive = activeItem === item.label;
           
           return (
             <motion.div 
               key={item.label} 
               onClick={() => setActiveItem(isActive ? null : item.label)}
               initial={{ rotateX: 45, y: 50, opacity: 0 }} 
               animate={{ rotateX: 0, y: 0, opacity: 1 }} 
               transition={{ delay: i * 0.15, duration: 1, ease: PRIMARY_EASE }}
               whileHover={{ y: -10, scale: 1.05 }}
               className={`group p-8 backdrop-blur-sm rounded-3xl border transition-all cursor-pointer overflow-hidden relative ${isActive ? 'bg-foreground/5 border-border/30 shadow-2xl h-80' : 'bg-card/80 border-border/5 hover:bg-accent hover:border-border/20 hover:shadow-[0_20px_40px_rgba(0,0,0,0.5)] h-64'}`}
              >
                <div className="flex justify-between items-start mb-8">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500 ${isActive ? 'bg-primary text-primary-foreground' : 'bg-foreground/5 group-hover:bg-foreground/10 group-hover:scale-110'}`}>
                    <item.icon size={20} className={isActive ? '' : 'text-muted-foreground group-hover:text-foreground transition-colors'} />
                  </div>
                  <div className={`font-mono text-xs transition-colors ${isActive ? 'text-primary' : 'text-foreground/20 group-hover:text-foreground/40'}`}>0{i+1}</div>
                </div>
                <div className={`text-2xl font-light mb-4 transition-colors ${isActive ? 'text-foreground' : 'text-foreground/90 group-hover:text-foreground'}`}>{item.label}</div>
                
                <AnimatePresence mode="wait">
                  {!isActive ? (
                    <motion.p 
                      key="desc"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="text-sm text-muted-foreground leading-relaxed transition-colors"
                    >
                      {item.desc}
                    </motion.p>
                  ) : (
                    <motion.p 
                      key="detail"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.3 }}
                      className="text-sm text-foreground/80 leading-relaxed font-medium"
                    >
                      {item.detail}
                    </motion.p>
                  )}
                </AnimatePresence>
              </motion.div>
           );
         })}
       </div>
    </motion.section>
  );
}

function SlideCons() {
  const [activeRisk, setActiveRisk] = useState<{ id: string; title: string; detail: string } | null>(null);

  const risks = [
    { id: 'privasi', title: 'Pelanggaran Privasi', detail: 'Sistem analisis data dalam skala masif sering kali tidak mematuhi batasan privasi personal, memanen data tanpa consent.' },
    { id: 'bias', title: 'Algorithmic Bias', detail: 'Model mewarisi prasangka dan bias dari dataset latihannya, berpotensi mendiskriminasi ras, gender, atau kelompok tertentu.' },
    { id: 'deepfake', title: 'Deepfake Misinformation', detail: 'Generasi media sintetis hiper-realistis mampu menciptakan disinformasi skala besar yang sulit dibedakan dari realitas.' },
    { id: 'disrupsi', title: 'Disrupsi Pekerjaan', detail: 'Otomatisasi akan memengaruhi sektor kerah putih, mengubah struktural ekonomi dan berpotensi meningkatkan kesenjangan.' },
    { id: 'otonomi', title: 'Kehilangan Otonomi', detail: 'Mendelegasikan keputusan krusial (medis, hukum, militer) kepada mesin berpotensi mengurangi kedaulatan manusia.' },
    { id: 'ketergantungan', title: 'Ketergantungan AI', detail: 'Rasa nyaman pada asisten kognitif dapat menyebabkan atrofi keterampilan analisis dan berpikir kritis pada generasi mendatang.' }
  ];

  return (
    <motion.section 
      variants={SLIDE_VARIANTS}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={SLIDE_TRANSITION}
      className="h-[100dvh] flex flex-col items-center justify-start p-6 md:p-8 bg-black/95 text-white relative overflow-y-auto overflow-x-hidden pt-24 md:pt-32 pb-12 md:pb-24 dark"
    >
       {/* High-speed glitch overlay */}
       <motion.div 
          animate={{ x: [0, -2, 2, 0], opacity: [0, 0.05, 0] }}
          transition={{ duration: 0.2, repeat: Infinity, repeatType: "mirror" }}
          className="absolute inset-0 bg-red-500/10 pointer-events-none"
       />
       <div className="absolute bottom-0 left-0 w-[800px] h-[800px] bg-red-900/10 blur-[150px] rounded-full pointer-events-none" />
       
       <h2 className="text-[25vw] font-black uppercase text-white/[0.015] absolute select-none pointer-events-none -rotate-6">DARK SIDE</h2>
       
       <div className="z-10 text-center max-w-4xl px-4 flex flex-col items-center">
        <motion.h2 
          initial={{ letterSpacing: '0.5em', opacity: 0 }}
          animate={{ letterSpacing: '0.05em', opacity: 1 }}
          whileHover={{ scale: 1.05, filter: "blur(2px)", color: "rgba(239, 68, 68, 0.8)" }}
          transition={{ duration: 0.5 }}
          className="text-[clamp(3rem,8vw,6rem)] font-display font-light mb-16 text-white tracking-tighter cursor-crosshair transition-colors text-balance"
        >
          Risiko & <span className="font-bold text-red-500/80">Efek Samping</span>
        </motion.h2>
         <div className="flex gap-4 md:gap-6 flex-wrap justify-center relative">
            {risks.map((risk, i) => (
              <motion.button 
                key={risk.id}
                onClick={() => setActiveRisk(risk)}
                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + (i * 0.1) }}
                whileHover={{ scale: 1.1, backgroundColor: "rgba(153, 27, 27, 0.4)", borderColor: "rgba(239, 68, 68, 0.6)", color: "#fff", boxShadow: "0 10px 20px rgba(0,0,0,0.5)" }}
                className="px-6 py-3 md:px-8 md:py-4 border border-red-900/30 rounded-full text-red-500/70 font-mono tracking-tight text-xs md:text-sm bg-red-950/10 backdrop-blur-sm cursor-pointer z-10 transition-colors"
              >
                {risk.title}
              </motion.button>
            ))}
         </div>
         <motion.div 
           initial={{ opacity: 0 }}
           animate={{ opacity: 1 }}
           transition={{ delay: 1.5 }}
           className="mt-20 inline-flex items-center gap-4 border border-white/5 bg-white/[0.02] px-6 py-3 rounded-full mx-auto"
         >
           <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
           <p className="text-white/40 text-xs uppercase tracking-[0.4em] font-light">Evolusi Membutuhkan Etika</p>
         </motion.div>
       </div>

       <AnimatePresence>
          {activeRisk && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveRisk(null)}
              className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4 cursor-pointer"
            >
              <motion.div
                initial={{ scale: 0.9, y: 20, rotateX: 20 }}
                animate={{ scale: 1, y: 0, rotateX: 0 }}
                exit={{ scale: 0.9, y: 20, rotateX: -20 }}
                className="bg-black border border-red-900/40 p-8 md:p-12 rounded-3xl max-w-2xl w-full shadow-[0_0_100px_rgba(220,38,38,0.2)] cursor-default text-left relative"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="absolute top-0 right-0 p-8">
                  <button onClick={() => setActiveRisk(null)} className="text-white/40 hover:text-white transition-colors">
                    <X size={24} />
                  </button>
                </div>
                <div className="w-12 h-12 bg-red-950/50 flex items-center justify-center rounded-2xl mb-8 border border-red-900/30">
                  <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                </div>
                <h3 className="text-3xl font-medium mb-4 text-white uppercase tracking-tight">{activeRisk.title}</h3>
                <p className="text-xl text-white/60 leading-relaxed font-light">{activeRisk.detail}</p>
              </motion.div>
            </motion.div>
          )}
       </AnimatePresence>
    </motion.section>
  );
}

function SlideFuture() {
  const [activeItem, setActiveItem] = useState<string | null>(null);

  const futures = [
    { label: 'NEAR', title: 'Multimodal AI', content: 'Kecerdasan yang mampu melihat, mendengar, dan merasakan emosi secara real-time.' },
    { label: 'MID', title: 'Edge Intelligence', content: 'Pembelajaran mesin yang berjalan mandiri tanpa internet di setiap sensor dan gadget.' },
    { label: 'FAR', title: 'Artificial General Intelligence', content: 'Mesin yang secara komprehensif melampaui kecerdasan manusia di segala bidang.' }
  ];

  return (
    <motion.section 
      variants={SLIDE_VARIANTS}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={SLIDE_TRANSITION}
      className="h-[100dvh] flex flex-col items-center justify-start p-6 md:p-8 bg-background relative overflow-y-auto overflow-x-hidden pt-24 md:pt-32 pb-12 md:pb-24"
    >
       <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-px h-[60%] bg-gradient-to-b from-transparent via-foreground/10 to-transparent pointer-events-none hidden md:block" />
       
       <h2 className="text-[clamp(3rem,8vw,6rem)] font-display font-light mb-16 md:mb-24 tracking-tighter relative z-10 text-center text-balance leading-tight">Timeline <span className="font-bold">Masa Depan</span></h2>
       
       <div className="space-y-8 md:space-y-12 max-w-4xl w-full px-8 relative z-10">
          {futures.map((item, i) => {
            const isActive = activeItem === item.label;
            
            return (
              <motion.div 
                key={item.label}
                onClick={() => setActiveItem(isActive ? null : item.label)}
                initial={{ x: 50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.3 + (i * 0.2), duration: 0.8, ease: PRIMARY_EASE }}
                whileHover={{ x: 20 }}
                className="group relative pl-16 md:pl-24 cursor-pointer"
              >
                 <motion.div 
                   className={`absolute left-0 top-1/2 -translate-y-1/2 font-mono text-xs rotate-[-90deg] origin-center tracking-[0.5em] transition-colors ${isActive ? 'text-primary font-bold' : 'text-foreground/30 group-hover:text-foreground'}`}
                 >
                   {item.label}
                 </motion.div>
                 
                 <div className={`border rounded-3xl p-8 backdrop-blur-sm transition-all duration-500 overflow-hidden relative ${isActive ? 'bg-primary/5 border-primary/30 shadow-2xl py-12' : 'bg-card/50 border-border/5 group-hover:bg-accent/80 group-hover:border-border/10'}`}>
                   {isActive && (
                     <motion.div 
                       layoutId="glow"
                       className="absolute -right-20 -top-20 w-64 h-64 bg-primary/10 blur-3xl rounded-full"
                     />
                   )}
                   <h3 className={`text-xl md:text-2xl font-medium mb-2 relative z-10 transition-colors ${isActive ? 'text-primary' : 'text-foreground/90 group-hover:text-foreground'}`}>{item.title}</h3>
                   <p className={`text-lg md:text-xl font-light leading-snug relative z-10 transition-colors ${isActive ? 'text-foreground/90' : 'text-muted-foreground group-hover:text-muted-foreground'}`}>{item.content}</p>
                 </div>
              </motion.div>
            );
          })}
       </div>
    </motion.section>
  );
}

function SlideShowcase({ onOpenPortal }: { onOpenPortal: (item: ShowcaseItem) => void }) {
  const [expandedItem, setExpandedItem] = useState<ShowcaseItem | null>(null);

  return (
    <motion.section 
      variants={SLIDE_VARIANTS}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={SLIDE_TRANSITION}
      className="h-[100dvh] flex flex-col items-center justify-start p-6 md:p-8 bg-background overflow-y-auto overflow-x-hidden pt-24 md:pt-32 pb-12 md:pb-24"
    >
       <motion.div 
        initial={{ y: -20, opacity: 0 }}
        whileInView={{ y: 0, opacity: 1 }}
        viewport={{ once: true, margin: "-50px" }}
        transition={{ duration: 0.8, ease: PRIMARY_EASE }}
        className="text-center mb-24"
       >
         <h2 className="text-[clamp(3rem,8vw,6rem)] font-serif italic tracking-tighter mb-4 leading-tight text-balance text-foreground">Showcase</h2>
         <p className="text-muted-foreground font-mono text-[9px] uppercase tracking-[0.6em]">Interaction Portal Showcase</p>
       </motion.div>
       
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 w-full max-w-7xl px-4 relative z-10">
         {SHOWCASE_ITEMS.map((item, i) => (
           <motion.div 
             key={item.id} 
             layoutId={`card-${item.id}`}
             initial={{ y: 50, opacity: 0, scale: 0.9 }}
             whileInView={{ y: 0, opacity: 1, scale: 1 }}
             viewport={{ once: true, margin: "-50px" }}
             transition={{ delay: i * 0.1, duration: 0.7, ease: PRIMARY_EASE }}
             whileHover={{ 
               y: -15, 
               scale: 1.05,
               rotateX: -4,
               rotateY: 4,
               boxShadow: "0 20px 40px rgba(0, 0, 0, 0.6), 0 0 25px rgba(255, 255, 255, 0.15)",
               borderColor: "rgba(255, 255, 255, 0.4)",
               zIndex: 20,
               transition: { type: "spring", stiffness: 400, damping: 25 }
             }}
             whileTap={{ 
               scale: 0.92, 
               transition: { type: "spring", stiffness: 500, damping: 20 }
             }}
             className="relative aspect-[4/3] bg-card border border-primary/10 rounded-2xl p-8 flex flex-col justify-between group transition-all hover:bg-accent hover:border-primary/30 z-10 perspective-1000"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-foreground/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl pointer-events-none" />
              
               <div className="flex justify-between items-start">
                <div className="p-2 md:p-3 bg-foreground/5 rounded-xl group-hover:bg-foreground/10 transition-colors">
                  <item.icon size={20} className="text-muted-foreground group-hover:text-foreground transition-colors" />
                </div>
                <div className="text-[9px] font-mono text-foreground/20 tracking-widest">{item.type}</div>
              </div>
              
              <div>
               <div className="font-medium text-base md:text-lg leading-tight group-hover:tracking-wide transition-all truncate">{item.name}</div>
               <button 
                 onClick={(e) => { e.stopPropagation(); setExpandedItem(item); }}
                 className="mt-4 px-4 py-2 bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground rounded-lg font-mono text-[10px] uppercase tracking-wider transition-colors inline-block cursor-pointer"
               >
                 Read More
               </button>
              </div>

              {/* Decorative detail */}
              <div className="absolute right-0 bottom-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                 <div className="w-6 h-px bg-foreground/40" />
              </div>
           </motion.div>
         ))}
       </div>

       {/* Expanded Details Modal */}
       <AnimatePresence>
         {expandedItem && (
           <motion.div
             initial={{ opacity: 0 }}
             animate={{ opacity: 1 }}
             exit={{ opacity: 0 }}
             className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm"
             onClick={() => setExpandedItem(null)}
           >
             <motion.div
               layoutId={`card-${expandedItem.id}`}
               className="bg-card border border-border/20 rounded-3xl p-8 max-w-2xl w-full flex flex-col relative shadow-2xl"
               onClick={(e) => e.stopPropagation()}
             >
               <button 
                 onClick={() => setExpandedItem(null)}
                 className="absolute top-6 right-6 p-2 rounded-full bg-foreground/5 hover:bg-foreground/10 transition-colors"
               >
                 <X size={20} />
               </button>
               
               <div className="flex items-center gap-4 mb-8">
                 <div className="p-4 bg-primary/10 rounded-2xl text-primary">
                   <expandedItem.icon size={32} />
                 </div>
                 <div>
                   <h3 className="text-2xl font-serif italic text-foreground tracking-tight">{expandedItem.name}</h3>
                   <div className="text-xs font-mono text-muted-foreground uppercase tracking-widest">{expandedItem.type}</div>
                 </div>
               </div>

               <div className="space-y-6 flex-1">
                 <div>
                   <div className="flex items-center gap-2 text-sm text-foreground mb-3 font-medium">
                     <GeminiSparkle className="w-5 h-5 text-blue-500" />
                     Generated with Gemini
                   </div>
                   <div className="bg-foreground/5 p-4 rounded-xl border border-border/10 font-mono text-xs leading-relaxed text-foreground/80 italic">
                     "{expandedItem.prompt}"
                   </div>
                 </div>
                 
                 <div>
                    <h4 className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2">Asset Source</h4>
                    <div className="text-xs font-mono bg-blue-500/10 text-blue-400 p-3 rounded-lg overflow-x-auto whitespace-nowrap">
                      {expandedItem.asset}
                    </div>
                 </div>
               </div>

               <div className="mt-10 flex justify-end">
                 <motion.button 
                   onClick={() => {
                     setExpandedItem(null);
                     // Allow closing modal first
                     setTimeout(() => {
                        onOpenPortal(expandedItem);
                     }, 200);
                   }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    exit={{ scale: 1, y: 0 }}
                    transition={{ type: "spring", stiffness: 400, damping: 25 }}
                   className="px-6 py-3 bg-foreground text-background font-mono text-xs uppercase tracking-widest rounded-lg hover:bg-primary hover:text-primary-foreground hover:shadow-primary/20 transition-all flex items-center gap-2 group shadow-xl"
                 >
                   Launch Project
                   <ExternalLink size={14} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                 </motion.button>
               </div>
             </motion.div>
           </motion.div>
         )}
       </AnimatePresence>
    </motion.section>
  );
}

function SlideOutro() {
  return (
    <motion.section 
      variants={SLIDE_VARIANTS}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={SLIDE_TRANSITION}
      className="h-[100dvh] flex flex-col items-center justify-start text-center p-6 md:p-8 bg-background relative overflow-y-auto overflow-x-hidden pt-24 md:pt-32 pb-12 md:pb-24"
    >
       <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,theme(colors.primary/5%)_0%,transparent_70%)] pointer-events-none" />

       <motion.div
         initial={{ scale: 0.9, opacity: 0, y: 20 }}
         animate={{ scale: 1, opacity: 1, y: 0 }}
         transition={{ delay: 0.3, duration: 1.2, ease: PRIMARY_EASE }}
         className="max-w-4xl relative z-10"
       >
         <h2 className="text-[clamp(2.5rem,6vw,5rem)] font-display font-medium text-foreground mb-12 tracking-tight drop-shadow-sm leading-tight text-balance">
           Kesimpulan & Penutup
         </h2>
         
         <div className="grid md:grid-cols-2 gap-8 text-left mb-20">
           <motion.div 
             initial={{ opacity: 0, x: -20 }}
             animate={{ opacity: 1, x: 0 }}
             transition={{ delay: 0.6, duration: 0.8 }}
             className="bg-card/40 backdrop-blur-md p-8 rounded-3xl border border-border/10 shadow-lg relative group"
           >
             <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-3xl" />
             <Lightbulb className="w-8 h-8 text-primary mb-4" />
             <h3 className="text-[clamp(1.25rem,2.5vw,1.5rem)] font-medium text-foreground mb-3 font-display">Masa Depan Bersama AI</h3>
             <p className="text-muted-foreground font-light leading-relaxed">
                AI bukan sekadar alat, namun mitra inovasi. Potensinya berpusat pada kolaborasi harmonis antara kecerdasan mesin dan kreativitas manusia.
             </p>
           </motion.div>

           <motion.div 
             initial={{ opacity: 0, x: 20 }}
             animate={{ opacity: 1, x: 0 }}
             transition={{ delay: 0.8, duration: 0.8 }}
             className="bg-card/40 backdrop-blur-md p-8 rounded-3xl border border-border/10 shadow-lg relative group"
           >
             <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-3xl" />
             <HeartHandshake className="w-8 h-8 text-primary mb-4" />
             <h3 className="text-[clamp(1.25rem,2.5vw,1.5rem)] font-medium text-foreground mb-3 font-display">Aksi & Kebijaksanaan</h3>
             <p className="text-muted-foreground font-light leading-relaxed">
                Adopsi teknologi ini harus dibarengi dengan etika, regulasi, dan tanggung jawab demi memastikan manfaatnya dirasakan oleh semua kalangan secara adil.
             </p>
           </motion.div>
         </div>

         <motion.div 
           initial={{ opacity: 0 }}
           animate={{ opacity: 1 }}
           transition={{ delay: 1.2, duration: 1.5 }}
           className="flex flex-col items-center border-t border-border/10 pt-16"
         >
            <h2 className="text-[clamp(3rem,8vw,6rem)] font-serif italic tracking-tighter text-foreground mb-8 leading-none">Terima Kasih</h2>
            <div className="flex flex-col gap-4 items-center mb-8">
               <div className="h-px w-32 bg-primary/30" />
               <div className="text-muted-foreground font-mono tracking-[0.8em] text-xs uppercase text-primary">Sesi Q & A</div>
            </div>
         </motion.div>
       </motion.div>

       <button 
        className="absolute bottom-10 flex items-center justify-center text-muted-foreground hover:text-primary cursor-pointer transition-colors px-4 py-2 relative z-50 group mt-auto"
        onClick={() => window.location.reload()}
        aria-label="Restart presentation"
       >
          <div className="text-[10px] uppercase tracking-[0.3em] font-medium group-hover:tracking-[0.4em] transition-all bg-foreground/5 px-6 py-3 rounded-full backdrop-blur-md border border-border/10">Kembali ke Awal</div>
       </button>
    </motion.section>
  );
}

function PortalView({ item, onClose }: { item: ShowcaseItem, onClose: () => void }) {
  // Portal prompt scattering effect simulation
  const [isReady, setIsReady] = useState(false);
  const isExternal = item.asset.startsWith('http');
  
  useEffect(() => {
    const timer = setTimeout(() => setIsReady(true), isExternal ? 10 : 600);
    return () => clearTimeout(timer);
  }, [isExternal]);

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 1.05, y: 20 }} 
      animate={{ opacity: 1, scale: 1, y: 0 }} 
      exit={{ opacity: 0, scale: 0.95, y: 20 }} 
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-[200] bg-background flex flex-col"
    >
       <motion.div
         initial={{ opacity: 0 }}
         animate={{ opacity: 1 }}
         transition={{ delay: 1 }}
         className="absolute top-6 right-6 md:top-8 md:right-8 flex items-center gap-4 z-[210]"
       >
         <a 
           href={item.asset} 
           target="_blank" 
           rel="noopener noreferrer"
           className="text-foreground p-4 bg-background/50 backdrop-blur-md rounded-full hover:bg-foreground/20 transition-all group cursor-pointer border border-border/10 shadow-2xl"
           title="Open in new tab"
         >
           <ExternalLink size={24} className="group-hover:scale-110 transition-transform" />
         </a>
         <button 
           onClick={onClose}
           className="text-foreground p-4 bg-background/50 backdrop-blur-md rounded-full hover:bg-foreground/20 transition-all group cursor-pointer border border-border/10 shadow-2xl"
           title="Close"
         >
           <X size={24} className="group-hover:rotate-90 transition-transform" />
         </button>
       </motion.div>

       {/* Prompt Overlay */}
       <motion.div 
         initial={{ y: 20, opacity: 0 }}
         animate={{ y: 0, opacity: 1 }}
         transition={{ delay: 1 }}
         className="absolute bottom-8 left-1/2 -translate-x-1/2 z-[210] w-full max-w-2xl px-4 pointer-events-none"
       >
          <div className="text-xs md:text-sm text-foreground/90 font-mono p-4 bg-background/60 backdrop-blur-lg border border-border/10 rounded-2xl shadow-2xl flex items-center gap-4">
             <div className="p-2 border border-border/10 rounded-lg shrink-0">
               <item.icon size={16} className="text-foreground/60"/>
             </div>
             <div className="flex-1 truncate">"{item.prompt}"</div>
          </div>
       </motion.div>

       <motion.div 
         initial={{ opacity: 0 }}
         animate={isReady ? { opacity: 1 } : { opacity: 0 }}
         transition={{ duration: 1, ease: PRIMARY_EASE }}
         className="flex-1 w-full h-full relative z-10 flex items-center justify-center bg-background"
       >
          {isExternal ? (
            <div className="text-center p-8 max-w-lg z-20 pointer-events-auto">
              <div className="w-20 h-20 bg-foreground/5 border border-border/10 flex items-center justify-center rounded-3xl mx-auto mb-8 shadow-2xl">
                <ExternalLink size={32} className="text-muted-foreground" />
              </div>
              <h3 className="text-3xl font-light mb-4">External Application</h3>
              <p className="text-muted-foreground mb-10 leading-relaxed font-light text-lg">
                Keamanan browser mencegah aplikasi ini ditampilkan secara langsung di sini.
              </p>
              <a 
                href={item.asset} 
                target="_blank" 
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 px-8 py-4 bg-primary text-primary-foreground font-medium rounded-full hover:scale-105 transition-all shadow-[0_0_40px_rgba(0,0,0,0.1)]"
              >
                Buka di Tab Baru <ExternalLink size={18} />
              </a>
            </div>
          ) : (
            <iframe 
              src={item.asset} 
              className="w-full h-full border-0 absolute inset-0" 
              title={item.name}
              onLoad={() => setIsReady(true)}
              onError={(e) => {
                const target = e.target as HTMLIFrameElement;
                target.srcdoc = `
                  <body style="background:var(--background, #faf9f5); color:var(--muted-foreground, #83827d); font-family:var(--font-sans), sans-serif; display:flex; align-items:center; justify-content:center; height:100vh; margin:0; padding:20px; text-align:center;">
                    <div>
                      <div style="font-size:40px; margin-bottom:20px; opacity:0.2;">⊡</div>
                      <div style="font-size:14px; text-transform:uppercase; letter-spacing:4px; margin-bottom:10px; color:var(--foreground, #3d3929);">File Not Found</div>
                      <div style="font-size:12px; font-family:monospace; opacity:0.5;">${item.asset}</div>
                    </div>
                  </body>
                `;
              }}
            />
          )}
       </motion.div>
       
       {/* Loading State */}
       {!isReady && (
         <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0">
            <div className="text-xs font-mono tracking-widest text-foreground/50 animate-pulse">LOADING ASSET...</div>
         </div>
       )}
    </motion.div>
  );
}

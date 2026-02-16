import React, { useRef, useState } from 'react';
import SpaceBackground from './components/SpaceBackground';
import ChatInterface from './components/ChatInterface';
import { LOGO_URL, WELCOME_MESSAGE, APP_NAME } from './constants';
import { FaChevronDown, FaUniversity } from 'react-icons/fa';

// -----------------------------------------------------------------------------
// 📝 تعليمات إضافة الشعار يدوياً (MANUAL LOGO INSTRUCTIONS):
// 1. ضع ملف الصورة (مثلاً logo.png) في نفس المجلد مع هذا الملف.
// 2. قم بإلغاء التعليق عن السطر التالي (احذف //):
// import localLogo from './logo.png';
// 3. في الأسفل عند الوسم <img>، استبدل src={LOGO_URL} بـ src={localLogo}
// -----------------------------------------------------------------------------

const App: React.FC = () => {
  const [imgError, setImgError] = useState(false);

  // We scroll the window to reveal the chat, so we target the document height
  const scrollToChat = () => {
    window.scrollTo({
      top: window.innerHeight,
      behavior: 'smooth'
    });
  };

  return (
    <div className="relative font-sans bg-black">
      
      {/* 
          =============================================================================
          LAYER 1: FIXED BACKGROUND (REVEALED CONTENT)
          This layer stays fixed at the bottom. The Hero section scrolls AWAY to reveal this.
          =============================================================================
      */}
      <div className="fixed inset-0 z-0 h-screen w-full overflow-hidden">
        {/* The Stars Canvas - Always visible in the background */}
        <SpaceBackground />
        
        {/* The Chat Interface - Fixed and waiting to be revealed */}
        <div className="absolute inset-0 flex items-center justify-center p-4 z-10 pt-20">
          <div className="w-full max-w-4xl h-full flex flex-col justify-center">
             <ChatInterface isVisible={true} />
             <footer className="w-full text-center py-4 text-white/30 text-xs">
              &copy; {new Date().getFullYear()} المؤسسة العامة للتدريب التقني والمهني - فرع نجران
            </footer>
          </div>
        </div>
      </div>

      {/* 
          =============================================================================
          LAYER 2: SCROLLABLE COVER (HERO SECTION)
          This section sits ON TOP (z-20) and slides UP as you scroll.
          mb-[100vh] creates the scrollable space ("track") equal to the screen height,
          allowing this section to scroll completely out of view.
          =============================================================================
      */}
      <div className="relative z-20 mb-[100vh] bg-space/90 backdrop-blur-3xl shadow-[0_0_100px_rgba(0,0,0,0.8)] border-b border-white/5">
        <section className="h-screen flex flex-col items-center justify-center text-center px-4 relative overflow-hidden">
          
          {/* Subtle gradient overlay to make the 'Cover' look premium */}
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary/10 to-black/40 pointer-events-none"></div>

          {/* Floating Elements */}
          <div className="z-10 flex flex-col items-center space-y-8 animate-float">
            
            {/* Logo Container */}
            <div className="w-48 h-48 bg-white/95 backdrop-blur-md rounded-full flex items-center justify-center border-4 border-white/50 shadow-[0_0_50px_rgba(255,255,255,0.3)] mb-6 p-6 hover:scale-105 transition-transform duration-500 overflow-hidden relative">
               {!imgError ? (
                 <img 
                   src={LOGO_URL} 
                   alt="TVTC Logo" 
                   className="w-full h-full object-contain filter drop-shadow-md z-10"
                   onError={() => setImgError(true)}
                 />
               ) : (
                 <div className="flex flex-col items-center justify-center text-primary space-y-2">
                   <FaUniversity size={40} />
                   <span className="text-xs font-bold">TVTC</span>
                 </div>
               )}
            </div>

            <h1 className="text-5xl md:text-7xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-white via-blue-100 to-blue-200 drop-shadow-lg tracking-wide mb-4">
              {APP_NAME}
            </h1>
            
            <p className="text-xl md:text-2xl text-blue-100 max-w-2xl leading-relaxed font-light">
              {WELCOME_MESSAGE}
            </p>

            <button
              onClick={scrollToChat}
              className="mt-12 px-8 py-4 bg-secondary hover:bg-primary text-white rounded-full font-bold text-lg transition-all duration-300 transform hover:scale-105 shadow-[0_0_20px_rgba(63,143,204,0.6)] flex items-center gap-3 group"
            >
              ابدأ المحادثة
              <FaChevronDown className="group-hover:translate-y-1 transition-transform" />
            </button>
          </div>

          {/* Scroll Indicator */}
          <div className="absolute bottom-10 animate-bounce cursor-pointer opacity-70 hover:opacity-100 transition-opacity z-20" onClick={scrollToChat}>
            <div className="w-6 h-10 border-2 border-white rounded-full flex justify-center pt-2">
              <div className="w-1 h-2 bg-white rounded-full animate-pulse"></div>
            </div>
            <p className="text-[10px] text-white mt-2 text-center">اسحب للأعلى</p>
          </div>
        </section>
      </div>

    </div>
  );
};

export default App;
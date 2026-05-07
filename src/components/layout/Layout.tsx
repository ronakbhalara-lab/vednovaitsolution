import { ReactNode, useEffect, useState } from 'react';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { ArrowUp } from 'lucide-react';
//import TawkChat from '../TawkChat';
import MyCustomChat from '../MyCustomChat';
//import ChatDebugger from '../ChatDebugger';

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 100);
    };

    const handleWheel = (e: WheelEvent) => {
      const isScrollingUp = e.deltaY < 0;
      const isScrollingDown = e.deltaY > 0;
      
      const scrollTop = window.scrollY;
      const scrollHeight = document.documentElement.scrollHeight;
      const clientHeight = document.documentElement.clientHeight;
      
      const isAtTop = scrollTop <= 0;
      const isAtBottom = scrollTop + clientHeight >= scrollHeight - 5;
      
      // Prevent further scrolling if at limits
      if ((isScrollingUp && isAtTop) || (isScrollingDown && isAtBottom)) {
        e.preventDefault();
      }
    };

    window.addEventListener('scroll', handleScroll);
    window.addEventListener('wheel', handleWheel, { passive: false });
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('wheel', handleWheel);
    };
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 pt-16 md:pt-20">
        {children}
      </main>
      <Footer />

      {/* Scroll to Top Button */}
      <button
        onClick={scrollToTop}
        className={`fixed bottom-6 left-6 z-50 bg-[#654321] text-[#FFFBF0] p-3 rounded-full shadow-lg transition-all duration-300 ${showScrollTop ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10 pointer-events-none'
          }`}
        aria-label="Scroll to top"
      >
        <ArrowUp className="w-5 h-5" />
      </button>

      {/* 
        Let's Chat Section - Tawk.to Live Chat Integration
        ---------------------------------------------------
        This section integrates the Tawk.to live chat widget into the website.
        
        The TawkChat component:
        - Renders the "Let's Chat" button visible in the bottom-right corner
        - Loads the Tawk.to chat script asynchronously
        - Provides real-time customer support functionality
        - Allows visitors to communicate with support agents
        - Works across all pages since it's in the main layout
        
        Features included:
        - Custom branded chat widget matching site colors
        - Mobile and desktop responsive design
        - Offline message collection when agents are unavailable
        - File sharing and emoji support
        - Visitor tracking and analytics
        
        Note: WhatsApp chat is currently disabled (commented out) in favor of Tawk.to
      */}
      {/* WhatsApp Chat Button - Currently Disabled */}
      {/* <WhatsAppChat /> */}
      
      {/* Tawk.to Live Chat Widget - Currently Disabled */}
      {/* <TawkChat /> */}
      
      {/* Custom Chat Widget - Active VedNova Chatbot */}
      <MyCustomChat />
      
      {/* Chat Debugger - For debugging message flow */}
      {/* <ChatDebugger /> */}
    </div>
  );
}
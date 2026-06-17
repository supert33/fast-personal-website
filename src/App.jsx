import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

// Register GSAP ScrollTrigger
gsap.registerPlugin(ScrollTrigger);

function App() {
  const heroRef = useRef(null);
  const aboutRef = useRef(null);
  const projectsRef = useRef(null);
  const hobbiesRef = useRef(null);
  const connectRef = useRef(null);
  
  // Custom Card Refs for 3D relative mouse tracking
  const strategyCardRef = useRef(null);
  const novelCardRef = useRef(null);

  // Store Lenis instance in a ref to allow safe navigation scrollTo triggers
  const lenisRef = useRef(null);

  useEffect(() => {
    // --- 1. Initialize Lenis Smooth Scroll ---
    const lenis = new Lenis({
      duration: 1.4,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
    });

    lenisRef.current = lenis;

    // Sync Lenis with GSAP ScrollTrigger
    lenis.on('scroll', ScrollTrigger.update);
    
    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    // --- 2. Parallax Scrolling Layer Animations ---
    // Background layer moves slower in the opposite direction (-15%)
    gsap.to('.parallax-bg-layer', {
      yPercent: -15,
      ease: 'none',
      scrollTrigger: {
        trigger: 'body',
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
      }
    });

    // Midground floating layer moves down slightly (+10%) to create true 3D separation
    gsap.to('.parallax-mid-layer', {
      yPercent: 10,
      ease: 'none',
      scrollTrigger: {
        trigger: 'body',
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
      }
    });

    // --- 3. Hero Entrance Animation (Title letters reveal only) ---
    const heroTl = gsap.timeline();
    heroTl.fromTo('.hero-title-char', 
      { y: 100, opacity: 0, rotate: 3 },
      { y: 0, opacity: 1, rotate: 0, duration: 1.6, ease: 'power4.out', stagger: 0.08 }
    );

    // --- 3b. Hero Title 3D Mouse Tracking Tilt & Drift ---
    const heroSection = heroRef.current;
    let onHeroMouseMove;
    let onHeroMouseLeave;
    
    if (heroSection) {
      onHeroMouseMove = (e) => {
        const rect = heroSection.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = e.clientX - cx;
        const dy = e.clientY - cy;
        
        const nx = dx / (rect.width / 2);
        const ny = dy / (rect.height / 2);
        
        gsap.to('.hero-title-container', {
          rotateY: nx * 18, // tilt up to 18 deg horizontally
          rotateX: -ny * 18, // tilt up to 18 deg vertically
          x: nx * 25, // drift up to 25px
          y: ny * 25, // drift up to 25px
          duration: 0.7,
          ease: 'power3.out',
        });
      };
      
      onHeroMouseLeave = () => {
        gsap.to('.hero-title-container', {
          rotateY: 0,
          rotateX: 0,
          x: 0,
          y: 0,
          duration: 1.4,
          ease: 'elastic.out(1, 0.4)',
        });
      };
      heroSection.addEventListener('mousemove', onHeroMouseMove);
      heroSection.addEventListener('mouseleave', onHeroMouseLeave);
    }

    // --- 3c. Scroll-triggered 3D fade-away for Hero Title ---
    gsap.to('.hero-title-scroll-wrapper', {
      scrollTrigger: {
        trigger: heroRef.current,
        start: 'top top',
        end: 'bottom 10%',
        scrub: true,
      },
      z: -900,       // sink deep into screen Z-axis
      rotateX: 55,   // tilt backward like a falling monument
      opacity: 0,    // fade out completely
      yPercent: -15, // float upwards slightly
      ease: 'none'
    });

    // --- 4. Scroll Reveal Animations for Sections ---
    const sections = [aboutRef, projectsRef, hobbiesRef, connectRef];
    sections.forEach((ref) => {
      if (!ref.current) return;

      const reveals = ref.current.querySelectorAll('.reveal-item');
      if (reveals.length > 0) {
        gsap.fromTo(reveals,
          { opacity: 0, y: 40 },
          {
            scrollTrigger: {
              trigger: ref.current,
              start: 'top 75%',
              toggleActions: 'play none none reverse',
            },
            opacity: 1,
            y: 0,
            duration: 1.2,
            stagger: 0.15,
            ease: 'power3.out',
          }
        );
      }
    });

    // --- 4b. 3D Collectible Cards Mouse Move Handler ---
    const setupCard3D = (cardEl) => {
      if (!cardEl) return;
      
      const onCardMouseMove = (e) => {
        const rect = cardEl.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const px = x / rect.width;
        const py = y / rect.height;
        
        const rotateX = (py - 0.5) * -16; // up to -8 to 8 deg
        const rotateY = (px - 0.5) * 16;  // up to -8 to 8 deg
        
        gsap.to(cardEl, {
          rotateX: rotateX,
          rotateY: rotateY,
          transformPerspective: 1000,
          duration: 0.5,
          ease: 'power3.out',
          overwrite: 'auto'
        });
        
        cardEl.style.setProperty('--x', `${px * 100}%`);
        cardEl.style.setProperty('--y', `${py * 100}%`);
        cardEl.style.setProperty('--x-offset', `${(px - 0.5) * 100}px`);
        cardEl.style.setProperty('--y-offset', `${(py - 0.5) * 100}px`);
      };
      
      const onCardMouseLeave = () => {
        gsap.to(cardEl, {
          rotateX: 0,
          rotateY: 0,
          duration: 0.8,
          ease: 'power3.out',
          overwrite: 'auto'
        });
        cardEl.style.setProperty('--x', '50%');
        cardEl.style.setProperty('--y', '50%');
        cardEl.style.setProperty('--x-offset', '0px');
        cardEl.style.setProperty('--y-offset', '0px');
      };
      
      cardEl.addEventListener('mousemove', onCardMouseMove);
      cardEl.addEventListener('mouseleave', onCardMouseLeave);
      
      return () => {
        cardEl.removeEventListener('mousemove', onCardMouseMove);
        cardEl.removeEventListener('mouseleave', onCardMouseLeave);
      };
    };

    const cleanupStrategy = setupCard3D(strategyCardRef.current);
    const cleanupNovel = setupCard3D(novelCardRef.current);

    // --- 5. Kinetic Mouse Parallax Hover Effects ---
    const kineticElements = document.querySelectorAll('.kinetic-hover');
    kineticElements.forEach(el => {
      const onMouseMove = (e) => {
        const rect = el.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        
        gsap.to(el, {
          x: x * 0.08,
          y: y * 0.08,
          rotation: x * 0.015,
          color: '#ffffff',
          duration: 0.6,
          ease: 'power3.out'
        });
      };

      const onMouseLeave = () => {
        gsap.to(el, {
          x: 0,
          y: 0,
          rotation: 0,
          color: '',
          duration: 1,
          ease: 'elastic.out(1, 0.3)'
        });
      };

      el.addEventListener('mousemove', onMouseMove);
      el.addEventListener('mouseleave', onMouseLeave);

      return () => {
        el.removeEventListener('mousemove', onMouseMove);
        el.removeEventListener('mouseleave', onMouseLeave);
      };
    });

    // Cleanup Lenis on unmount
    return () => {
      lenis.destroy();
      ScrollTrigger.getAll().forEach(trigger => trigger.kill());
      if (heroSection) {
        heroSection.removeEventListener('mousemove', onHeroMouseMove);
        heroSection.removeEventListener('mouseleave', onHeroMouseLeave);
      }
      if (cleanupStrategy) cleanupStrategy();
      if (cleanupNovel) cleanupNovel();
    };
  }, []);

  const scrollToSection = (ref) => {
    if (ref.current && lenisRef.current) {
      lenisRef.current.scrollTo(ref.current, { 
        duration: 1.2, 
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) 
      });
    } else if (ref.current) {
      ref.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="relative w-full min-h-screen bg-[#080809] text-[#f2eae4] selection:bg-[#f2eae4] selection:text-[#080809] overflow-hidden">
      
      {/* ================= BACKGROUND PARALLAX LAYERS ================= */}
      {/* Layer 1: Deep Abstract vector mesh (scrolling slower) */}
      <div 
        className="parallax-bg-layer parallax-bg-container animate-fade-in"
        style={{
          background: 'radial-gradient(circle at 15% 20%, #110e1a 0%, #080809 60%, #0d1510 100%)'
        }}
      />

      {/* Layer 2: Midground floating blurred glass shapes (scrolling faster to create depth) */}
      <div className="parallax-mid-layer parallax-shape-layer">
        <div 
          className="absolute rounded-full filter blur-[120px] opacity-[0.06]"
          style={{
            top: '25%',
            left: '70%',
            width: '450px',
            height: '450px',
            background: '#8b73a5',
          }}
        />
        <div 
          className="absolute rounded-full filter blur-[150px] opacity-[0.05]"
          style={{
            top: '65%',
            left: '5%',
            width: '500px',
            height: '500px',
            background: '#608f6c',
          }}
        />
      </div>

      {/* ================= FIXED HEADER / NAVIGATION ================= */}
      <nav className="fixed top-0 left-0 w-full py-6 px-12 z-50 flex justify-center items-center text-xs uppercase tracking-widest font-medium sticky-header">
        <div className="flex gap-8 md:gap-12 justify-center items-center">
          <button onClick={() => scrollToSection(aboutRef)} className="hover-text kinetic-hover uppercase tracking-widest font-semibold text-xs text-[#f2eae4]">About</button>
          <button onClick={() => scrollToSection(projectsRef)} className="hover-text kinetic-hover uppercase tracking-widest font-semibold text-xs text-[#f2eae4]">Projects</button>
          <button onClick={() => scrollToSection(hobbiesRef)} className="hover-text kinetic-hover uppercase tracking-widest font-semibold text-xs text-[#f2eae4]">Hobbies</button>
          <button onClick={() => scrollToSection(connectRef)} className="hover-text kinetic-hover uppercase tracking-widest font-semibold text-xs text-[#f2eae4]">Connect</button>
        </div>
      </nav>

      {/* ================= MAIN CONTENT SCROLL PANELS ================= */}
      <main className="relative z-10 w-full">
        
        {/* SECTION 1: HERO CONTAINER */}
        <section 
          ref={heroRef} 
          className="panel min-h-screen flex flex-col justify-center items-center text-center px-4 hero-perspective"
        >
          <div className="hero-title-scroll-wrapper transform-style-3d w-full flex justify-center items-center">
            <div className="hero-title-container overflow-hidden flex flex-wrap justify-center max-w-5xl gap-y-4">
              <h1 className="font-outfit text-6xl md:text-[8rem] font-black uppercase tracking-tighter leading-none select-none flex overflow-hidden">
                <span className="hero-title-char inline-block">S</span>
                <span className="hero-title-char inline-block">H</span>
                <span className="hero-title-char inline-block">U</span>
                <span className="hero-title-char inline-block">B</span>
                <span className="hero-title-char inline-block">H</span>
                <span className="hero-title-char inline-block">A</span>
                <span className="hero-title-char inline-block">N</span>
                <span className="hero-title-char inline-block">G</span>
              </h1>
              <h1 className="font-outfit text-6xl md:text-[8rem] font-black uppercase tracking-tighter leading-none select-none flex overflow-hidden">
                <span className="hero-title-char inline-block">T</span>
                <span className="hero-title-char inline-block">H</span>
                <span className="hero-title-char inline-block">A</span>
                <span className="hero-title-char inline-block">K</span>
                <span className="hero-title-char inline-block">U</span>
                <span className="hero-title-char inline-block">R</span>
              </h1>
            </div>
          </div>
        </section>

        {/* SECTION 2: ABOUT ME */}
        <section 
          ref={aboutRef} 
          id="about" 
          className="panel min-h-screen w-full flex items-center px-6 md:px-16 lg:px-24 border-b border-gray-950/40"
        >
          <div className="w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
            {/* Left: Profile Photo (reveal item) */}
            <div className="lg:col-span-4 flex justify-center reveal-item">
              <div className="w-full max-w-[320px] aspect-[4/5] rounded-[2rem] bg-[#121214] overflow-hidden relative group border border-gray-900 shadow-2xl hover-float">
                <img 
                  src="/profile.png" 
                  alt="Shubhang Thakur Profile Photo" 
                  className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700 ease-out" 
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#080809]/60 via-transparent to-transparent opacity-60 group-hover:opacity-100 transition-opacity duration-500" />
              </div>
            </div>
            
            {/* Right: Copy */}
            <div className="lg:col-span-8 flex flex-col justify-center">
              <div className="overflow-hidden mb-6 reveal-item">
                <span className="font-display text-xs text-[#8b73a5] tracking-[0.2em] uppercase font-semibold">Who Am I</span>
                <h2 className="font-display text-4xl md:text-6xl font-bold uppercase tracking-tighter interactive-heading mt-2">
                  Analytical Rigor. Disciplined Creativity.
                </h2>
              </div>
              
              <div className="text-gray-400 text-base md:text-lg leading-relaxed space-y-6 font-light reveal-item max-w-3xl">
                <p className="body-paragraph">
                  I am a high school student and developer at <strong>Earl Haig Secondary School</strong> in Toronto, having transitioned from India in May 2025. I actively strike a rare, focused balance between rigorous computational thinking and highly structured creative pursuits.
                </p>
                <p className="body-paragraph">
                  Whether exploring complex algorithmic parameters in software engineering, analyzing financial market conditions, or refining physical mechanics in strength training, I treat every project with extreme design discipline.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: FEATURED PROJECTS */}
        <section 
          ref={projectsRef} 
          id="projects" 
          className="panel min-h-screen w-full py-24 px-6 md:px-16 lg:px-24 bg-[#0a0a0c]/40 border-b border-gray-950/40"
        >
          <div className="w-full max-w-7xl mx-auto">
            <div className="mb-20 border-b border-gray-950 pb-8 reveal-item">
              <span className="font-display text-xs text-[#608f6c] tracking-[0.2em] uppercase font-semibold">Works</span>
              <h2 className="font-display text-4xl md:text-6xl font-bold uppercase tracking-tighter interactive-heading mt-2">
                Featured Engineering
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
              {/* Left Column: Retineir Feature Card (reveal item) */}
              <div className="lg:col-span-7 reveal-item">
                <div className="glass-card hover-float p-8 md:p-12 h-full flex flex-col justify-between group border border-[#8b73a5]/10 relative overflow-hidden bg-[#0c0a12]/60">
                  <div className="absolute top-0 right-0 w-48 h-48 bg-[#8b73a5]/5 rounded-full filter blur-3xl group-hover:bg-[#8b73a5]/10 transition-colors" />
                  
                  <div>
                    <div className="flex justify-between items-center mb-8">
                      <span className="font-display text-xs text-[#8b73a5] tracking-[0.15em] uppercase font-medium">Next.js + Supabase Platform</span>
                      <span className="font-display text-xs px-3 py-1 bg-[#1a1622]/80 border border-[#8b73a5]/30 rounded-full text-purple-200 font-semibold">retenir.app</span>
                    </div>
                    
                    <h3 className="font-display text-3xl md:text-4xl font-bold uppercase tracking-tighter mb-4 text-light group-hover:text-[#8b73a5] transition-colors">
                      Retineir Study System
                    </h3>
                    
                    <p className="text-gray-400 font-light text-base md:text-lg leading-relaxed mb-8">
                      A highly advanced personal spaced-repetition study platform. Features automated audio lecture captures with real-time transcription API streams, deep note linking via interactive Knowledge Graphs, automatic customizable mock exam generators, and intuitive essay drafting helpers designed to ease rigorous secondary coursework.
                    </p>
                  </div>
                  
                  <div className="flex gap-4 items-center">
                    <span className="text-xs uppercase font-semibold tracking-wider text-light">Built with:</span>
                    <span className="text-xs text-gray-500 font-medium font-display">React / Next.js / Supabase / Framer Motion / Web Speech API</span>
                  </div>
                </div>
              </div>

              {/* Right Column: Mini Cards Stack (reveal item) */}
              <div className="lg:col-span-5 flex flex-col gap-12 reveal-item">
                {/* Obsidian NPU card */}
                <div className="glass-card hover-float p-8 flex-1 flex flex-col justify-between group border border-[#608f6c]/10 relative overflow-hidden bg-[#0a100d]/50">
                  <div>
                    <div className="flex justify-between items-center mb-6">
                      <span className="font-display text-xs text-[#608f6c] tracking-[0.15em] uppercase font-medium">Local Study Plugin</span>
                      <span className="font-display text-xs px-3 py-0.5 bg-[#121a14]/80 border border-[#608f6c]/30 rounded-full text-[#608f6c] font-semibold">Local NPU</span>
                    </div>
                    
                    <h3 className="font-display text-2xl font-bold uppercase tracking-tighter mb-3 text-light group-hover:text-[#608f6c] transition-colors">
                      Obsidian NPU Assistant
                    </h3>
                    
                    <p className="text-gray-400 font-light text-sm md:text-base leading-relaxed mb-6">
                      A local Obsidian plugin tapping directly into hardware NPU acceleration. Allows offline speech-to-text dictation, intelligent note summarization, automatic exam-mode quiz creation, handwriting image OCR extraction, and local RAG chats over your personal note vault with zero cloud dependency.
                    </p>
                  </div>
                  
                  <div className="text-[11px] text-gray-500 font-medium font-display">
                    Python / Obsidian API / Local LLM / Node.js
                  </div>
                </div>

                {/* Trading Bot card */}
                <div className="glass-card hover-float p-8 flex-1 flex flex-col justify-between group border border-amber-900/10 relative overflow-hidden bg-[#100e0a]/50">
                  <div>
                    <div className="flex justify-between items-center mb-6">
                      <span className="font-display text-xs text-amber-500/80 tracking-[0.15em] uppercase font-medium">Algorithmic Trading</span>
                      <span className="font-display text-xs px-3 py-0.5 bg-[#1a1612]/80 border border-amber-800/30 rounded-full text-amber-200 font-semibold">Trading v4</span>
                    </div>
                    
                    <h3 className="font-display text-2xl font-bold uppercase tracking-tighter mb-3 text-light group-hover:text-amber-400 transition-colors">
                      Trading Engine Bot v4
                    </h3>
                    
                    <p className="text-gray-400 font-light text-sm md:text-base leading-relaxed mb-6">
                      A custom Python trading bot automating complex technical analysis. Features custom indicators tracking financial indexes, interactive real-time charting interfaces, and integrated risk management models to safe-guard capital allocations dynamically.
                    </p>
                  </div>
                  
                  <div className="text-[11px] text-gray-500 font-medium font-display">
                    Python / Pandas / APIs / Custom Risk Models
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 4: HOBBIES */}
        <section 
          ref={hobbiesRef} 
          id="hobbies" 
          className="panel min-h-screen w-full py-24 px-6 md:px-16 lg:px-24"
        >
          <div className="w-full max-w-7xl mx-auto">
            <div className="mb-20 border-b border-gray-950 pb-8 reveal-item">
              <span className="font-display text-xs text-[#8b73a5] tracking-[0.2em] uppercase font-semibold">Interests</span>
              <h2 className="font-display text-4xl md:text-6xl font-bold uppercase tracking-tighter interactive-heading mt-2">
                Hobbies &amp; Pursuits
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 max-w-5xl mx-auto">
              
              {/* Card 1: Strategy Games */}
              <div 
                ref={strategyCardRef}
                className="glass-card-3d reveal-item relative group rounded-[2rem] overflow-hidden bg-[#0a0f0b]/80 border border-[#608f6c]/20 p-8 flex flex-col justify-between transition-shadow duration-500 hover:shadow-[0_20px_50px_rgba(96,143,108,0.15)]"
                style={{ transformStyle: 'preserve-3d' }}
              >
                {/* Holographic overlay */}
                <div className="holographic-shine" />
                
                {/* Accent glow block */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-[#608f6c]/5 rounded-full filter blur-3xl pointer-events-none" />
                
                {/* Inner double border collectible style frame */}
                <div className="absolute inset-4 border border-[#608f6c]/10 rounded-[1.5rem] pointer-events-none" />
                <div className="absolute inset-5 border border-[#608f6c]/5 rounded-[1.25rem] pointer-events-none" />
                
                <div className="relative z-20">
                  {/* Upper bar */}
                  <div className="flex justify-between items-center mb-6 text-[10px] tracking-[0.25em] font-mono text-[#608f6c]/70 font-semibold">
                    <span></span>
                    <span></span>
                  </div>
                  
                  {/* Image wrapper with collectible frame */}
                  <div className="aspect-[16/10] rounded-xl overflow-hidden bg-black/40 relative border border-[#608f6c]/15 p-1.5 mb-6 shadow-inner group-hover:border-[#608f6c]/30 transition-colors duration-500" style={{ transform: 'translateZ(15px)' }}>
                    <div className="w-full h-full rounded-lg overflow-hidden relative">
                      <img 
                        src="/hearts-of-iron-4.jpg" 
                        alt="Hearts of Iron 4 visual representation" 
                        className="w-full h-full object-cover grayscale opacity-70 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-700 ease-out scale-[1.2] group-hover:scale-110" 
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0a0f0b]/80 via-transparent to-transparent" />
                    </div>
                  </div>
                  
                  {/* Heading */}
                  <h3 className="font-display text-2xl font-bold uppercase tracking-tight text-light mb-4 group-hover:text-[#608f6c] transition-colors duration-300" style={{ transform: 'translateZ(25px)' }}>
                    Strategy Games
                  </h3>
                  
                  {/* Description */}
                  <p className="text-gray-400 font-light text-sm leading-relaxed mb-6" style={{ transform: 'translateZ(10px)' }}>
                    Analyzing macro tactical movements and complex systemic layers in simulation models. From plotting logistical configurations in deep historical setups to high-concentration Chess match-ups, emphasizing foresight and strategic adaptability.
                  </p>
                </div>
                
                {/* Lower bar */}
                <div className="relative z-20 text-[10px] tracking-[0.2em] font-mono text-[#608f6c]/50 font-bold border-t border-[#608f6c]/10 pt-4 mt-4 uppercase">
                  Cognitive Architecture
                </div>
              </div>

              {/* Card 2: Light Novels */}
              <div 
                ref={novelCardRef}
                className="glass-card-3d reveal-item relative group rounded-[2rem] overflow-hidden bg-[#0d0a13]/80 border border-[#8b73a5]/20 p-8 flex flex-col justify-between transition-shadow duration-500 hover:shadow-[0_20px_50px_rgba(139,115,165,0.15)]"
                style={{ transformStyle: 'preserve-3d' }}
              >
                {/* Holographic overlay */}
                <div className="holographic-shine" />
                
                {/* Accent glow block */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-[#8b73a5]/5 rounded-full filter blur-3xl pointer-events-none" />
                
                {/* Inner double border collectible style frame */}
                <div className="absolute inset-4 border border-[#8b73a5]/10 rounded-[1.5rem] pointer-events-none" />
                <div className="absolute inset-5 border border-[#8b73a5]/5 rounded-[1.25rem] pointer-events-none" />
                
                <div className="relative z-20">
                  {/* Upper bar */}
                  <div className="flex justify-between items-center mb-6 text-[10px] tracking-[0.25em] font-mono text-[#8b73a5]/70 font-semibold">
                    <span></span>
                    <span></span>
                  </div>
                  
                  {/* Image wrapper with collectible frame */}
                  <div className="aspect-[16/10] rounded-xl overflow-hidden bg-black/40 relative border border-[#8b73a5]/15 p-1.5 mb-6 shadow-inner group-hover:border-[#8b73a5]/30 transition-colors duration-500" style={{ transform: 'translateZ(15px)' }}>
                    <div className="w-full h-full rounded-lg overflow-hidden relative">
                      <img 
                        src="/reverend_insanity.jpg" 
                        alt="Reverend Insanity Visual cover" 
                        className="w-full h-full object-cover grayscale opacity-70 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-700 ease-out group-hover:scale-105" 
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0d0a13]/80 via-transparent to-transparent" />
                    </div>
                  </div>
                  
                  {/* Heading */}
                  <h3 className="font-display text-2xl font-bold uppercase tracking-tight text-light mb-4 group-hover:text-[#8b73a5] transition-colors duration-300" style={{ transform: 'translateZ(25px)' }}>
                    Light Novels
                  </h3>
                  
                  {/* Description */}
                  <p className="text-gray-400 font-light text-sm leading-relaxed mb-6" style={{ transform: 'translateZ(10px)' }}>
                    Exploring intricate fantasy landscapes and highly structured progression mechanisms. Deeply appreciative of complex narrative logic, vast magical setups, and psychological depth found within contemporary modern-fantasy literature.
                  </p>
                </div>
                
                {/* Lower bar */}
                <div className="relative z-20 text-[10px] tracking-[0.2em] font-mono text-[#8b73a5]/50 font-bold border-t border-[#8b73a5]/10 pt-4 mt-4 uppercase">
                  Narrative Architecture
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* SECTION 5: WORKS CITED & CONTACT */}
        <section 
          ref={connectRef} 
          id="contact" 
          className="panel min-h-screen w-full flex flex-col justify-between pt-32 pb-16 px-6 md:px-16 lg:px-24 bg-[#050506] border-t border-gray-950"
        >
          <div className="w-full max-w-5xl mx-auto">
            <div className="overflow-hidden mb-16 reveal-item">
              <span className="font-display text-xs text-gray-500 tracking-[0.2em] uppercase font-semibold">Get In Touch</span>
              <h2 className="font-display text-4xl md:text-6xl font-bold uppercase tracking-tighter interactive-heading mt-2">
                Let's Connect
              </h2>
            </div>
            
            <ul className="space-y-6 reveal-item">
              <li className="group cursor-pointer border-b border-gray-950 pb-6 hover:border-gray-800 transition-colors duration-500 flex flex-col md:flex-row md:items-baseline gap-4">
                <span className="font-display text-xs text-gray-600 uppercase tracking-widest group-hover:text-gray-400 transition-colors">01</span>
                <a href="mailto:shubhangnaththakur@gmail.com" className="block w-full">
                  <p className="text-lg md:text-2xl font-light text-gray-400 group-hover:text-light transition-all duration-300 transform group-hover:translate-x-2">
                    Email: <span className="font-normal text-gray-300 group-hover:text-white transition-colors">shubhangnaththakur@gmail.com</span>
                  </p>
                </a>
              </li>
              
              <li className="group cursor-pointer border-b border-gray-950 pb-6 hover:border-gray-800 transition-colors duration-500 flex flex-col md:flex-row md:items-baseline gap-4">
                <span className="font-display text-xs text-gray-600 uppercase tracking-widest group-hover:text-gray-400 transition-colors">02</span>
                <a href="https://github.com/supert33" target="_blank" rel="noopener noreferrer" className="block w-full">
                  <p className="text-lg md:text-2xl font-light text-gray-400 group-hover:text-light transition-all duration-300 transform group-hover:translate-x-2">
                    GitHub: <span className="font-normal text-gray-300 group-hover:text-white transition-colors">github.com/supert33</span>
                  </p>
                </a>
              </li>
            </ul>
          </div>

          <div className="w-full flex justify-between items-center mt-32 text-xs font-display uppercase tracking-widest text-gray-600 reveal-item">
            <span>&copy; 2026 S.N.T</span>
            <span>Toronto, CA</span>
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;

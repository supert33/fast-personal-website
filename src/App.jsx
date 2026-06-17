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

  useEffect(() => {
    // --- 1. Initialize Lenis Smooth Scroll ---
    const lenis = new Lenis({
      duration: 1.4,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
    });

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

    // --- 3. Hero Entrance Animation ---
    const heroTl = gsap.timeline();
    heroTl.fromTo('.hero-title-char', 
      { y: 80, opacity: 0, rotate: 2 },
      { y: 0, opacity: 1, rotate: 0, duration: 1.5, ease: 'power4.out', stagger: 0.1 }
    ).fromTo('.hero-subtitle',
      { y: 30, opacity: 0 },
      { y: 0, opacity: 1, duration: 1.2, ease: 'power3.out' },
      '-=1.0'
    ).fromTo('.scroll-indicator',
      { opacity: 0, y: -10 },
      { opacity: 0.5, y: 0, duration: 0.8, repeat: -1, yoyo: true, ease: 'power1.inOut' },
      '-=0.5'
    );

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
    };
  }, []);

  const scrollToSection = (ref) => {
    if (ref.current) {
      ref.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="relative w-full min-h-screen bg-[#050505] text-[#f5f5f5] selection:bg-[#f5f5f5] selection:text-[#050505] overflow-hidden">
      
      {/* ================= BACKGROUND PARALLAX LAYERS ================= */}
      {/* Layer 1: Deep Abstract vector mesh (scrolling slower) */}
      <div 
        className="parallax-bg-layer parallax-bg-container"
        style={{
          background: 'radial-gradient(circle at 15% 20%, #150a21 0%, #050505 55%, #050b18 100%)'
        }}
      />

      {/* Layer 2: Midground floating blurred glass shapes (scrolling faster to create depth) */}
      <div className="parallax-mid-layer parallax-shape-layer">
        <div 
          className="absolute rounded-full filter blur-[120px] opacity-[0.08]"
          style={{
            top: '25%',
            left: '70%',
            width: '450px',
            height: '450px',
            background: '#8b5cf6',
          }}
        />
        <div 
          className="absolute rounded-full filter blur-[150px] opacity-[0.06]"
          style={{
            top: '65%',
            left: '5%',
            width: '500px',
            height: '500px',
            background: '#3b82f6',
          }}
        />
      </div>

      {/* ================= FIXED HEADER / NAVIGATION ================= */}
      <nav className="fixed top-0 left-0 w-full p-6 z-50 mix-blend-difference flex justify-between items-center text-xs uppercase tracking-widest font-medium">
        <div 
          className="logo font-display font-bold text-lg cursor-pointer"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          S.N.T
        </div>
        <div className="flex gap-6 md:gap-10">
          <button onClick={() => scrollToSection(aboutRef)} className="hover-text kinetic-hover uppercase tracking-widest font-semibold text-xs">About</button>
          <button onClick={() => scrollToSection(projectsRef)} className="hover-text kinetic-hover uppercase tracking-widest font-semibold text-xs">Projects</button>
          <button onClick={() => scrollToSection(hobbiesRef)} className="hover-text kinetic-hover uppercase tracking-widest font-semibold text-xs">Hobbies</button>
          <button onClick={() => scrollToSection(connectRef)} className="hover-text kinetic-hover uppercase tracking-widest font-semibold text-xs">Connect</button>
        </div>
      </nav>

      {/* ================= MAIN CONTENT SCROLL PANELS ================= */}
      <main className="relative z-10 w-full">
        
        {/* SECTION 1: HERO CONTAINER */}
        <section 
          ref={heroRef} 
          className="panel min-h-screen flex flex-col justify-center items-center text-center px-4"
        >
          <div className="overflow-hidden flex flex-wrap justify-center max-w-5xl gap-x-4">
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
          
          <p className="hero-subtitle font-display text-sm md:text-xl text-gray-400 tracking-[0.3em] uppercase mt-6 font-medium">
            Software Developer &amp; Tech Enthusiast
          </p>
          
          <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 flex flex-col items-center gap-2">
            <span className="text-[10px] tracking-widest uppercase text-gray-500 font-semibold">Scroll Down</span>
            <div className="scroll-indicator w-1 h-3 bg-white/60 rounded-full" />
          </div>
        </section>

        {/* SECTION 2: ABOUT ME */}
        <section 
          ref={aboutRef} 
          id="about" 
          className="panel min-h-screen w-full flex items-center px-6 md:px-16 lg:px-24 border-b border-gray-900/40"
        >
          <div className="w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
            {/* Left: Profile Photo (reveal item) */}
            <div className="lg:col-span-4 flex justify-center reveal-item">
              <div className="w-full max-w-[320px] aspect-[4/5] rounded-[2rem] bg-accent/30 overflow-hidden relative group border border-gray-800/80 shadow-2xl hover-float">
                <img 
                  src="/profile.png" 
                  alt="Shubhang Thakur Profile Photo" 
                  className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700 ease-out" 
                />
                <div className="absolute inset-0 bg-gradient-to-t from-dark/60 via-transparent to-transparent opacity-60 group-hover:opacity-100 transition-opacity duration-500" />
              </div>
            </div>
            
            {/* Right: Copy */}
            <div className="lg:col-span-8 flex flex-col justify-center">
              <div className="overflow-hidden mb-6 reveal-item">
                <span className="font-display text-xs text-purple-400 tracking-[0.2em] uppercase font-semibold">Who Am I</span>
                <h2 className="font-display text-4xl md:text-6xl font-bold uppercase tracking-tighter interactive-heading mt-2">
                  Analytical Rigor. Disciplined Creativity.
                </h2>
              </div>
              
              <div className="text-gray-400 text-base md:text-lg leading-relaxed space-y-6 font-light reveal-item max-w-3xl">
                <p className="body-paragraph">
                  I am a high school student and developer at <strong>Earl Haig Secondary School</strong> in Toronto, having transitioned from India in May 2025. I actively strike a rare, focused balance between rigorous computational thinking and highly structured creative pursuits.
                </p>
                <p className="body-paragraph">
                  Whether exploring complex algorithmic parameters in software engineering, analyzing market conditions, or getting deeply immersed in the biochemical kinetics of pastry baking and molecular gastronomy, I treat every project with extreme design discipline.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: FEATURED PROJECTS */}
        <section 
          ref={projectsRef} 
          id="projects" 
          className="panel min-h-screen w-full py-24 px-6 md:px-16 lg:px-24 bg-[#080808]/80 border-b border-gray-900/40"
        >
          <div className="w-full max-w-7xl mx-auto">
            <div className="mb-20 border-b border-gray-900 pb-8 reveal-item">
              <span className="font-display text-xs text-blue-400 tracking-[0.2em] uppercase font-semibold">Works</span>
              <h2 className="font-display text-4xl md:text-6xl font-bold uppercase tracking-tighter interactive-heading mt-2">
                Featured Engineering
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
              {/* Left Column: Retineir Feature Card (reveal item) */}
              <div className="lg:col-span-7 reveal-item">
                <div className="glass-card hover-float p-8 md:p-12 h-full flex flex-col justify-between group border border-purple-900/20 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-48 h-48 bg-purple-500/5 rounded-full filter blur-3xl group-hover:bg-purple-500/10 transition-colors" />
                  
                  <div>
                    <div className="flex justify-between items-center mb-8">
                      <span className="font-display text-xs text-purple-400 tracking-[0.15em] uppercase font-medium">Next.js + Supabase Platform</span>
                      <span className="font-display text-xs px-3 py-1 bg-purple-950/40 border border-purple-800/30 rounded-full text-purple-300 font-semibold">retenir.app</span>
                    </div>
                    
                    <h3 className="font-display text-3xl md:text-4xl font-bold uppercase tracking-tighter mb-4 text-light group-hover:text-purple-300 transition-colors">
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
                <div className="glass-card hover-float p-8 flex-1 flex flex-col justify-between group border border-blue-900/10 relative overflow-hidden">
                  <div>
                    <div className="flex justify-between items-center mb-6">
                      <span className="font-display text-xs text-blue-400 tracking-[0.15em] uppercase font-medium">Local Study Plugin</span>
                      <span className="font-display text-xs px-3 py-0.5 bg-blue-950/40 border border-blue-800/30 rounded-full text-blue-300 font-semibold">Local NPU</span>
                    </div>
                    
                    <h3 className="font-display text-2xl font-bold uppercase tracking-tighter mb-3 text-light group-hover:text-blue-300 transition-colors">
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
                <div className="glass-card hover-float p-8 flex-1 flex flex-col justify-between group border border-green-900/10 relative overflow-hidden">
                  <div>
                    <div className="flex justify-between items-center mb-6">
                      <span className="font-display text-xs text-green-400 tracking-[0.15em] uppercase font-medium">Algorithmic Trading</span>
                      <span className="font-display text-xs px-3 py-0.5 bg-green-950/40 border border-green-800/30 rounded-full text-green-300 font-semibold">Trading v4</span>
                    </div>
                    
                    <h3 className="font-display text-2xl font-bold uppercase tracking-tighter mb-3 text-light group-hover:text-green-300 transition-colors">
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
            <div className="mb-20 border-b border-gray-900 pb-8 reveal-item">
              <span className="font-display text-xs text-red-400 tracking-[0.2em] uppercase font-semibold">Interests</span>
              <h2 className="font-display text-4xl md:text-6xl font-bold uppercase tracking-tighter interactive-heading mt-2">
                Hobbies &amp; Pursuits
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {/* Card 1: Pastry Chemistry */}
              <div className="glass-card hover-float p-6 flex flex-col justify-between reveal-item relative group overflow-hidden border border-red-950/10 md:col-span-2 lg:col-span-2">
                <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/5 rounded-full filter blur-2xl" />
                <div>
                  <div className="flex justify-between items-center mb-6">
                    <span className="text-red-400 text-xs font-semibold uppercase tracking-wider font-display">Pastry Chemistry</span>
                    <span className="text-gray-600 text-xs font-bold font-display">01</span>
                  </div>
                  <h3 className="font-display text-xl font-bold uppercase tracking-tighter text-light mb-4">
                    Baking Science
                  </h3>
                  <p className="text-gray-400 font-light text-sm leading-relaxed mb-6">
                    Deeply fascinated by pastry chemistry and molecular gastronomy. I deconstruct structural physics (chocolate tempering, egg white foam denaturations, and soufflé thermodynamics) to perfect pastry textures.
                  </p>
                </div>
                
                {/* Tiny image carousel thumbnails preview to make it extremely premium */}
                <div className="grid grid-cols-4 gap-2 mt-4 pt-4 border-t border-gray-900">
                  <div className="aspect-square rounded-md overflow-hidden bg-accent">
                    <img src="/assets/caramel_cheesecake.jpg" alt="Baking Cheesecake" className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500" />
                  </div>
                  <div className="aspect-square rounded-md overflow-hidden bg-accent">
                    <img src="/assets/mango_mousse.jpg" alt="Baking Mango Mousse" className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500" />
                  </div>
                  <div className="aspect-square rounded-md overflow-hidden bg-accent">
                    <img src="/assets/pizza.jpg" alt="Baking Pizza" className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500" />
                  </div>
                  <div className="aspect-square rounded-md overflow-hidden bg-accent">
                    <img src="/assets/chilli_chicken.jpg" alt="Cooking" className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500" />
                  </div>
                </div>
              </div>

              {/* Card 2: Gym Progress */}
              <div className="glass-card hover-float p-6 flex flex-col justify-between reveal-item relative group overflow-hidden border border-yellow-950/10 md:col-span-1 lg:col-span-1">
                <div className="absolute top-0 right-0 w-32 h-32 bg-yellow-500/5 rounded-full filter blur-2xl" />
                <div>
                  <div className="flex justify-between items-center mb-6">
                    <span className="text-yellow-400 text-xs font-semibold uppercase tracking-wider font-display">Physical</span>
                    <span className="text-gray-600 text-xs font-bold font-display">02</span>
                  </div>
                  <h3 className="font-display text-xl font-bold uppercase tracking-tighter text-light mb-4">
                    Gym Discipline
                  </h3>
                  <p className="text-gray-400 font-light text-sm leading-relaxed">
                    Committed to analytical weight training. I apply the same strict parameters of mechanical overload, hypertrophy planning, and strategic progression in the gym to optimize athletic strength and raw lifting metrics.
                  </p>
                </div>
                <div className="text-[11px] text-gray-600 font-semibold font-display uppercase tracking-widest mt-6 border-t border-gray-900 pt-4">
                  Consistency &amp; Hypertrophy
                </div>
              </div>

              {/* Card 3: Strategy Games */}
              <div className="glass-card hover-float p-6 flex flex-col justify-between reveal-item relative group overflow-hidden border border-green-950/10 md:col-span-1 lg:col-span-1">
                <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/5 rounded-full filter blur-2xl" />
                <div>
                  <div className="flex justify-between items-center mb-6">
                    <span className="text-green-400 text-xs font-semibold uppercase tracking-wider font-display">Strategic</span>
                    <span className="text-gray-600 text-xs font-bold font-display">03</span>
                  </div>
                  <h3 className="font-display text-xl font-bold uppercase tracking-tighter text-light mb-4">
                    Strategy Games
                  </h3>
                  <p className="text-gray-400 font-light text-sm leading-relaxed mb-6">
                    Analyzing macro tactical movements in complex simulation systems. Whether managing logistical lines in <em>Hearts of Iron IV</em>, deploying base builds in <em>Age of Empires</em>, or playing high-concentration Chess.
                  </p>
                </div>
                <div className="aspect-[16/9] rounded-lg overflow-hidden bg-accent relative border border-gray-900">
                  <img src="/slime.png" alt="Slime visual representation" className="w-full h-full object-cover scale-[1.3]" />
                  <div className="absolute inset-0 bg-dark/40 flex items-center justify-center">
                    <span className="text-[10px] text-white/80 font-bold uppercase tracking-widest font-display">Macro Planning</span>
                  </div>
                </div>
              </div>

              {/* Card 4: Light Novels */}
              <div className="glass-card hover-float p-6 flex flex-col justify-between reveal-item relative group overflow-hidden border border-purple-950/10 md:col-span-2 lg:col-span-2">
                <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full filter blur-2xl" />
                <div>
                  <div className="flex justify-between items-center mb-6">
                    <span className="text-purple-400 text-xs font-semibold uppercase tracking-wider font-display">Literature</span>
                    <span className="text-gray-600 text-xs font-bold font-display">04</span>
                  </div>
                  <h3 className="font-display text-xl font-bold uppercase tracking-tighter text-light mb-4">
                    Light Novels
                  </h3>
                  <p className="text-gray-400 font-light text-sm leading-relaxed mb-6">
                    Immersing myself in detailed literary worldbuilding. Deeply appreciative of expansive, highly-structured fantasy systems and creative lore (such as <em>Reverend Insanity</em> and <em>Lord of the Mysteries</em>).
                  </p>
                </div>
                <div className="aspect-[16/9] rounded-lg overflow-hidden bg-accent relative border border-gray-900">
                  <img src="/reverend_insanity.jpg" alt="Reverend Insanity Visual cover" className="w-full h-full object-cover" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 5: WORKS CITED & CONTACT */}
        <section 
          ref={connectRef} 
          id="contact" 
          className="panel min-h-screen w-full flex flex-col justify-between pt-32 pb-16 px-6 md:px-16 lg:px-24 bg-[#020202] border-t border-gray-900"
        >
          <div className="w-full max-w-5xl mx-auto">
            <div className="overflow-hidden mb-16 reveal-item">
              <span className="font-display text-xs text-gray-500 tracking-[0.2em] uppercase font-semibold">Get In Touch</span>
              <h2 className="font-display text-4xl md:text-6xl font-bold uppercase tracking-tighter interactive-heading mt-2">
                Let's Connect
              </h2>
            </div>
            
            <ul className="space-y-6 reveal-item">
              <li className="group cursor-pointer border-b border-gray-900 pb-6 hover:border-gray-700 transition-colors duration-500 flex flex-col md:flex-row md:items-baseline gap-4">
                <span className="font-display text-xs text-gray-600 uppercase tracking-widest group-hover:text-gray-400 transition-colors">01</span>
                <a href="mailto:shubhangnaththakur@gmail.com" className="block w-full">
                  <p className="text-lg md:text-2xl font-light text-gray-400 group-hover:text-light transition-all duration-300 transform group-hover:translate-x-2">
                    Email: <span className="font-normal text-gray-300 group-hover:text-white transition-colors">shubhangnaththakur@gmail.com</span>
                  </p>
                </a>
              </li>
              
              <li className="group cursor-pointer border-b border-gray-900 pb-6 hover:border-gray-700 transition-colors duration-500 flex flex-col md:flex-row md:items-baseline gap-4">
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

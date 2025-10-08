import { useNavigate } from 'react-router-dom';
import { useEffect, useRef } from 'react';
import { ArrowRight, Sun, TrendingUp, DollarSign } from 'lucide-react';

export default function Dashboard() {
  const navigate = useNavigate();
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll cards in infinite loop
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    let scrollPosition = 0;
    const scrollSpeed = 0.5; // pixels per frame

    const animate = () => {
      scrollPosition += scrollSpeed;

      // Reset scroll when reaching the end
      if (scrollPosition >= container.scrollHeight / 2) {
        scrollPosition = 0;
      }

      container.scrollTop = scrollPosition;
      requestAnimationFrame(animate);
    };

    const animationId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationId);
  }, []);

  return (
    <div className="bg-dark-bg">
      {/* Animated Gradient Background - Full Page */}
      <div className="fixed inset-0 w-full h-full -z-10">
        <div className="absolute inset-0 bg-gradient-to-br from-accent-blue/20 via-accent-purple/20 to-accent-cyan/20 opacity-50"></div>
        <div className="absolute inset-0 bg-gradient-to-tl from-yellow-500/10 via-orange-500/10 to-red-500/10 opacity-40 animate-pulse-slow"></div>
        <div className="absolute top-0 left-0 w-96 h-96 bg-accent-blue/20 rounded-full filter blur-3xl animate-blob"></div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-accent-purple/20 rounded-full filter blur-3xl animate-blob animation-delay-2000"></div>
        <div className="absolute bottom-0 left-1/2 w-96 h-96 bg-accent-cyan/20 rounded-full filter blur-3xl animate-blob animation-delay-4000"></div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-transparent via-dark-bg/50 to-dark-bg"></div>
      </div>

      {/* First Section - Hero */}
      <section className="relative min-h-screen flex items-center justify-center">
        <div className="relative max-w-7xl mx-auto px-6 py-20 text-center">
          <div className="mb-12">
            <h1 className="text-9xl md:text-[12rem] font-black mb-8 bg-gradient-to-r from-accent-blue via-accent-purple to-accent-cyan bg-clip-text text-transparent tracking-tight drop-shadow-2xl leading-tight">
              SolarX
            </h1>
            <p className="text-3xl md:text-4xl text-dark-text max-w-4xl mx-auto leading-relaxed font-semibold drop-shadow-lg mb-4">
              Harness the power of AI to analyze and optimize solar potential
            </p>
            <p className="text-xl text-dark-textMuted max-w-3xl mx-auto mb-12">
              Advanced solar energy analysis for any location on Earth
            </p>
          </div>

          <div className="mb-12">
            <button
              onClick={() => navigate('/analyze')}
              className="group inline-flex items-center gap-4 px-12 py-6 bg-gradient-to-r from-accent-blue to-accent-purple text-white text-2xl font-bold rounded-2xl hover:shadow-2xl hover:shadow-accent-blue/50 transition-all duration-300 transform hover:scale-110 shadow-xl"
            >
              Start Analyzing
              <ArrowRight size={28} className="group-hover:translate-x-2 transition-transform" />
            </button>
          </div>

          {/* Scroll Indicator */}
          <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
            <div className="flex flex-col items-center gap-2 text-dark-textMuted">
              <span className="text-sm">Scroll to explore</span>
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* Second Section - Video + Auto-scrolling Cards */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <div className="w-full h-screen flex">
          {/* Left Side - Video (showing right half) */}
          <div className="w-1/2 h-screen relative overflow-hidden">
            <div className="absolute inset-0" style={{ transform: 'translateX(-50%)' }}>
              <iframe
                className="w-[200%] h-full"
                style={{
                  border: 'none',
                  pointerEvents: 'none',
                }}
                src="https://www.youtube.com/embed/aiQdLP2mBJE?autoplay=1&mute=1&loop=1&playlist=aiQdLP2mBJE&controls=0&showinfo=0&modestbranding=1&rel=0&fs=0&iv_load_policy=3&disablekb=1&playsinline=1"
                title="Solar Energy Video"
                allow="autoplay; encrypted-media"
              ></iframe>
            </div>
            {/* Gradient overlay on video */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent to-dark-bg/80"></div>
          </div>

          {/* Right Side - Auto-scrolling Cards with Fog */}
          <div className="w-1/2 h-screen relative flex items-center justify-center px-12">
            {/* Top Fog Effect */}
            <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-dark-bg via-dark-bg/80 to-transparent z-10 pointer-events-none"></div>

            {/* Scrolling Container */}
            <div
              ref={scrollContainerRef}
              className="h-full overflow-hidden relative"
              style={{ scrollBehavior: 'auto' }}
            >
              <div className="flex flex-col gap-8 py-20">
                {/* Original Cards */}
                <div className="bg-dark-card/90 backdrop-blur-xl border border-dark-border rounded-2xl p-8 hover:border-accent-blue/50 transition-all duration-300 hover:shadow-2xl hover:shadow-accent-blue/20 hover:bg-dark-card hover:-translate-y-2 group min-h-[300px]">
                  <div className="bg-gradient-to-br from-accent-blue/30 to-accent-blue/10 w-16 h-16 rounded-xl flex items-center justify-center mb-6 mx-auto group-hover:scale-110 transition-transform">
                    <Sun className="text-accent-blue" size={32} />
                  </div>
                  <h3 className="text-2xl font-bold text-dark-text mb-3 text-center">
                    Solar Potential Analysis
                  </h3>
                  <p className="text-dark-textMuted text-lg leading-relaxed text-center">
                    Draw any area on the map and get instant analysis of its solar energy potential using advanced algorithms
                  </p>
                </div>

                <div className="bg-dark-card/90 backdrop-blur-xl border border-dark-border rounded-2xl p-8 hover:border-accent-purple/50 transition-all duration-300 hover:shadow-2xl hover:shadow-accent-purple/20 hover:bg-dark-card hover:-translate-y-2 group min-h-[300px]">
                  <div className="bg-gradient-to-br from-accent-purple/30 to-accent-purple/10 w-16 h-16 rounded-xl flex items-center justify-center mb-6 mx-auto group-hover:scale-110 transition-transform">
                    <TrendingUp className="text-accent-purple" size={32} />
                  </div>
                  <h3 className="text-2xl font-bold text-dark-text mb-3 text-center">
                    Financial Projections
                  </h3>
                  <p className="text-dark-textMuted text-lg leading-relaxed text-center">
                    Get detailed ROI calculations, payback periods, and long-term savings projections for your solar installation
                  </p>
                </div>

                <div className="bg-dark-card/90 backdrop-blur-xl border border-dark-border rounded-2xl p-8 hover:border-accent-cyan/50 transition-all duration-300 hover:shadow-2xl hover:shadow-accent-cyan/20 hover:bg-dark-card hover:-translate-y-2 group min-h-[300px]">
                  <div className="bg-gradient-to-br from-accent-cyan/30 to-accent-cyan/10 w-16 h-16 rounded-xl flex items-center justify-center mb-6 mx-auto group-hover:scale-110 transition-transform">
                    <DollarSign className="text-accent-cyan" size={32} />
                  </div>
                  <h3 className="text-2xl font-bold text-dark-text mb-3 text-center">
                    Cost Optimization
                  </h3>
                  <p className="text-dark-textMuted text-lg leading-relaxed text-center">
                    Optimize panel efficiency, installation costs, and energy savings with our intelligent calculator
                  </p>
                </div>

                {/* Duplicate Cards for Infinite Loop */}
                <div className="bg-dark-card/90 backdrop-blur-xl border border-dark-border rounded-2xl p-8 hover:border-accent-blue/50 transition-all duration-300 hover:shadow-2xl hover:shadow-accent-blue/20 hover:bg-dark-card hover:-translate-y-2 group min-h-[300px]">
                  <div className="bg-gradient-to-br from-accent-blue/30 to-accent-blue/10 w-16 h-16 rounded-xl flex items-center justify-center mb-6 mx-auto group-hover:scale-110 transition-transform">
                    <Sun className="text-accent-blue" size={32} />
                  </div>
                  <h3 className="text-2xl font-bold text-dark-text mb-3 text-center">
                    Solar Potential Analysis
                  </h3>
                  <p className="text-dark-textMuted text-lg leading-relaxed text-center">
                    Draw any area on the map and get instant analysis of its solar energy potential using advanced algorithms
                  </p>
                </div>

                <div className="bg-dark-card/90 backdrop-blur-xl border border-dark-border rounded-2xl p-8 hover:border-accent-purple/50 transition-all duration-300 hover:shadow-2xl hover:shadow-accent-purple/20 hover:bg-dark-card hover:-translate-y-2 group min-h-[300px]">
                  <div className="bg-gradient-to-br from-accent-purple/30 to-accent-purple/10 w-16 h-16 rounded-xl flex items-center justify-center mb-6 mx-auto group-hover:scale-110 transition-transform">
                    <TrendingUp className="text-accent-purple" size={32} />
                  </div>
                  <h3 className="text-2xl font-bold text-dark-text mb-3 text-center">
                    Financial Projections
                  </h3>
                  <p className="text-dark-textMuted text-lg leading-relaxed text-center">
                    Get detailed ROI calculations, payback periods, and long-term savings projections for your solar installation
                  </p>
                </div>

                <div className="bg-dark-card/90 backdrop-blur-xl border border-dark-border rounded-2xl p-8 hover:border-accent-cyan/50 transition-all duration-300 hover:shadow-2xl hover:shadow-accent-cyan/20 hover:bg-dark-card hover:-translate-y-2 group min-h-[300px]">
                  <div className="bg-gradient-to-br from-accent-cyan/30 to-accent-cyan/10 w-16 h-16 rounded-xl flex items-center justify-center mb-6 mx-auto group-hover:scale-110 transition-transform">
                    <DollarSign className="text-accent-cyan" size={32} />
                  </div>
                  <h3 className="text-2xl font-bold text-dark-text mb-3 text-center">
                    Cost Optimization
                  </h3>
                  <p className="text-dark-textMuted text-lg leading-relaxed text-center">
                    Optimize panel efficiency, installation costs, and energy savings with our intelligent calculator
                  </p>
                </div>
              </div>
            </div>

            {/* Bottom Fog Effect */}
            <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-dark-bg via-dark-bg/80 to-transparent z-10 pointer-events-none"></div>
          </div>
        </div>
      </section>
    </div>
  );
}

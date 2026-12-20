import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useStoreData } from '../../context/StoreDataContext';
import { computeScrollChapterState } from '../../utils/storeLogic';
import { ScrollStoryCanvas3D } from '../three/ScrollStoryCanvas3D';
import { WebGLErrorBoundary } from '../three/WebGLErrorBoundary';

gsap.registerPlugin(ScrollTrigger);

export function CraftStory() {
  const { brand } = useStoreData();
  const sectionRef = useRef<HTMLElement | null>(null);
  const scrollProgressRef = useRef<number>(0);
  const [activeChapter, setActiveChapter] = useState<0 | 1 | 2>(0);
  const [storyMounted, setStoryMounted] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const mountObserver = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setStoryMounted(true);
          mountObserver.disconnect();
        }
      },
      { rootMargin: '550px 0px' },
    );
    mountObserver.observe(el);

    const trigger = ScrollTrigger.create({
      trigger: el,
      start: 'top center',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        scrollProgressRef.current = self.progress;
        const { chapterIndex } = computeScrollChapterState(self.progress);
        setActiveChapter((prev) => (prev === chapterIndex ? prev : chapterIndex));
      },
    });

    return () => {
      mountObserver.disconnect();
      trigger.kill();
    };
  }, []);

  const handleSelectChapter = (idx: 0 | 1 | 2) => {
    setActiveChapter(idx);
    scrollProgressRef.current = idx === 0 ? 0.14 : idx === 1 ? 0.5 : 0.92;
  };

  const currentChapter = brand.craftChapters[activeChapter];

  return (
    <section
      id="craft"
      ref={sectionRef}
      data-testid="craft-story-section"
      className="relative py-20 md:py-28 px-6 md:px-10 bg-[#ECE6F5]/38 text-[#14121B] border-t border-[#14121B]/10"
    >
      <div className="max-w-7xl mx-auto">
        <div className="max-w-2xl mb-14">
          <p className="text-[11px] font-medium tracking-[0.22em] uppercase text-[#5B566B] mb-2">
            How It’s Made
          </p>
          <h2 className="font-display text-4xl md:text-5xl font-normal tracking-[-0.015em] leading-[1.06] text-balance">
            Real metals and clear crystal, made to last.
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left 3 Interactive Craftsmanship Chapters */}
          <div className="lg:col-span-5 space-y-6">
            {brand.craftChapters.map((chapter, idx) => {
              const chapterIdx = idx as 0 | 1 | 2;
              const isActive = activeChapter === chapterIdx;
              return (
                <button
                  key={chapter.index}
                  type="button"
                  onClick={() => handleSelectChapter(chapterIdx)}
                  className={`w-full text-left p-6 md:p-8 rounded-2xl transition-all duration-500 cursor-pointer ${
                    isActive
                      ? 'liquid-glass-dark liquid-glass-dark-interactive text-[#F8F6FC] scale-[1.01]'
                      : 'liquid-glass-surface liquid-glass-interactive text-[#14121B]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-4 mb-3">
                    <span
                      className={`text-[11px] tracking-[0.18em] uppercase ${
                        isActive ? 'text-[#C7B8EA]' : 'text-[#5B566B]'
                      }`}
                    >
                      {chapter.index}. {chapter.subtitle}
                    </span>
                  </div>

                  <h3 className="font-display text-2xl md:text-3xl font-normal mb-2">
                    {chapter.title}
                  </h3>

                  <p
                    className={`text-sm leading-[1.65] mb-3 ${
                      isActive ? 'text-[#D7D5E2]/85' : 'text-[#5B566B]'
                    }`}
                  >
                    {chapter.detail}
                  </p>

                  <p
                    className={`text-[11px] tracking-[0.14em] uppercase ${
                      isActive ? 'text-[#C7B8EA]' : 'text-[#5B566B]/80'
                    }`}
                  >
                    {chapter.materialNote}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Right Sticky 3D Choreographed Canvas */}
          <div className="lg:col-span-7 lg:sticky lg:top-24 h-[420px] md:h-[520px] rounded-3xl overflow-hidden bg-[radial-gradient(circle_at_50%_42%,#2A243B_0%,#15121D_62%,#0B0910_100%)] border border-[#C7B8EA]/18 relative shadow-2xl">
            {storyMounted ? (
              <WebGLErrorBoundary>
                <ScrollStoryCanvas3D scrollProgressRef={scrollProgressRef} />
              </WebGLErrorBoundary>
            ) : (
              <div className="w-full h-full flex items-center justify-center text-[#C7B8EA] text-xs tracking-[0.2em] uppercase">
                Preparing Atelier Scene...
              </div>
            )}

            <div className="pointer-events-none absolute inset-x-5 bottom-5 flex items-center justify-between gap-4 px-5 py-3 rounded-2xl hud-surface-dark text-[#F8F6FC]">
              <div className="text-xs">
                <span className="text-[#C7B8EA] tracking-[0.18em] uppercase mr-2">
                  {currentChapter.index}
                </span>
                <span className="font-display text-lg">
                  {currentChapter.title}
                </span>
              </div>
              <span className="hidden sm:inline text-[10px] tracking-[0.18em] uppercase text-[#D7D5E2]/75">
                {currentChapter.materialNote}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

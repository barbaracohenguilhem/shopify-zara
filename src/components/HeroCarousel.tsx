import { ChevronLeft, ChevronRight } from 'lucide-react';
import { CAMPAIGN_SLIDES, type Department } from '../data/catalog';
import { SafeImage } from './SafeImage';

interface HeroCarouselProps {
  activeSlideIndex: number;
  onChangeSlide: (nextIndex: number) => void;
  onExploreDepartment: (dept: Exclude<Department, 'all'>) => void;
}

export function HeroCarousel({
  activeSlideIndex,
  onChangeSlide,
  onExploreDepartment,
}: HeroCarouselProps) {
  const slide = CAMPAIGN_SLIDES[activeSlideIndex] ?? CAMPAIGN_SLIDES[0];
  const total = CAMPAIGN_SLIDES.length;

  const handlePrev = () => {
    onChangeSlide((activeSlideIndex - 1 + total) % total);
  };

  const handleNext = () => {
    onChangeSlide((activeSlideIndex + 1) % total);
  };

  return (
    <section
      aria-label="Featured seasonal campaign"
      className="relative w-full h-[74vh] min-h-[520px] max-h-[820px] overflow-hidden bg-[#141414]"
    >
      <SafeImage
        key={slide.id}
        src={slide.image}
        alt={slide.imageAlt}
        loading="eager"
        fallbackTitle={slide.title}
        className={`w-full h-full object-cover ${slide.objectPosition} transition-opacity duration-300`}
      />

      {/* Measured contrast scrim for 4.5:1+ legibility over campaign photography */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/10"
      />

      {/* Campaign editorial overlay */}
      <div className="absolute inset-x-0 bottom-0 max-w-[1440px] mx-auto px-5 md:px-8 pb-10 md:pb-14 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="max-w-xl text-white">
          <p className="text-xs tracking-[0.06em] text-neutral-200 mb-3">
            {slide.kicker}
          </p>
          <h1
            className="text-[2rem] sm:text-5xl md:text-6xl font-normal tracking-[-0.02em] leading-[1.06] text-white"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {slide.title}
          </h1>
          <p className="mt-3 text-sm md:text-base text-neutral-200 max-w-md leading-relaxed">
            {slide.subtitle}
          </p>
          <div className="mt-6">
            <button
              type="button"
              onClick={() => onExploreDepartment(slide.department)}
              className="px-6 py-3 text-xs font-medium tracking-[0.06em] bg-white text-neutral-950 hover:bg-neutral-100 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              {slide.ctaLabel}
            </button>
          </div>
        </div>

        {/* Minimal architectural slide controls */}
        <div className="flex items-center gap-4 text-white self-start md:self-end">
          <span className="text-xs tabular-nums tracking-[0.08em] text-neutral-200">
            {slide.indexLabel}
          </span>
          <div className="flex items-center border border-white/40 divide-x divide-white/40 bg-black/25 backdrop-blur-[2px]">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous campaign slide"
              className="w-10 h-10 inline-flex items-center justify-center text-white hover:bg-white hover:text-neutral-950 transition-colors focus-visible:outline-2 focus-visible:outline-white"
            >
              <ChevronLeft className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next campaign slide"
              className="w-10 h-10 inline-flex items-center justify-center text-white hover:bg-white hover:text-neutral-950 transition-colors focus-visible:outline-2 focus-visible:outline-white"
            >
              <ChevronRight className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

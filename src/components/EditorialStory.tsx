import type { Department } from '../data/catalog';
import { SafeImage } from './SafeImage';

interface EditorialStoryProps {
  onExploreStudio: (dept: Exclude<Department, 'all'>) => void;
}

export function EditorialStory({ onExploreStudio }: EditorialStoryProps) {
  return (
    <section
      aria-label="Join Life craftsmanship story"
      className="border-t border-neutral-200 bg-[#F8F7F5]"
    >
      <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-16 md:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-7 overflow-hidden bg-[#EBE9E4]">
            <SafeImage
              src="/src/assets/images/hero_home_campaign_1795650425053.jpg"
              alt="Sunlit minimalist gallery interior with travertine table and natural linen"
              fallbackTitle="Zara Studio Atelier"
              className="w-full h-full min-h-[340px] lg:h-full object-cover"
            />
          </div>

          <div className="lg:col-span-5 flex flex-col justify-between py-2">
            <div>
              <p className="text-xs tracking-[0.06em] text-neutral-500">
                Atelier · Join Life Standard
              </p>
              <h2
                className="mt-3 text-3xl md:text-4xl font-normal tracking-[-0.02em] text-neutral-950 leading-[1.12]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Material clarity and architectural proportion.
              </h2>
              <p className="mt-5 text-sm md:text-base text-neutral-600 leading-relaxed">
                Every Studio garment is drafted in our Arteixo pattern room using traceable Italian
                recycled wools, GCS-certified grade-A cashmere, and heavyweight European flax linen.
                Reduced seam bulk and clean unlined constructions let natural fibers drape with
                quiet permanence.
              </p>
            </div>

            <div className="mt-8 pt-6 border-t border-neutral-300 space-y-6">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <p className="text-xl font-medium text-neutral-950 tabular-nums">78%</p>
                  <p className="mt-0.5 text-xs text-neutral-500">Recycled wool in tailoring</p>
                </div>
                <div>
                  <p className="text-xl font-medium text-neutral-950 tabular-nums">100%</p>
                  <p className="mt-0.5 text-xs text-neutral-500">Traceable European flax</p>
                </div>
                <div>
                  <p className="text-xl font-medium text-neutral-950 tabular-nums">30 days</p>
                  <p className="mt-0.5 text-xs text-neutral-500">Complimentary store returns</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onExploreStudio('woman')}
                  className="px-6 py-3 text-xs font-medium tracking-[0.06em] bg-neutral-950 text-white hover:bg-neutral-800 transition-colors whitespace-nowrap"
                >
                  Shop Woman Studio
                </button>
                <button
                  type="button"
                  onClick={() => onExploreStudio('home')}
                  className="px-6 py-3 text-xs font-medium tracking-[0.06em] border border-neutral-950 text-neutral-950 hover:bg-neutral-950 hover:text-white transition-colors whitespace-nowrap"
                >
                  Shop Zara Home
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

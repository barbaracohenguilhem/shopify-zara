import { Menu, Search } from 'lucide-react';
import type { Department } from '../data/catalog';

interface HeaderProps {
  activeDepartment: Department;
  cartCount: number;
  onSelectDepartment: (dept: Department) => void;
  onOpenMenu: () => void;
  onOpenSearch: () => void;
  onOpenCart: () => void;
}

const NAV_DEPARTMENTS: { id: Exclude<Department, 'all'>; label: string }[] = [
  { id: 'woman', label: 'Woman' },
  { id: 'man', label: 'Man' },
  { id: 'kids', label: 'Kids' },
  { id: 'home', label: 'Home' },
];

export function Header({
  activeDepartment,
  cartCount,
  onSelectDepartment,
  onOpenMenu,
  onOpenSearch,
  onOpenCart,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 h-14 md:h-16 bg-white/95 backdrop-blur-sm border-b border-neutral-200">
      <div className="max-w-[1440px] mx-auto h-full px-4 md:px-8 flex items-center justify-between gap-8">
        {/* Zone 1: Menu toggle + ZARA wordmark */}
        <div className="flex items-center gap-4 shrink-0">
          <button
            type="button"
            onClick={onOpenMenu}
            aria-label="Open department menu"
            className="inline-flex items-center justify-center w-10 h-10 -ml-2 text-neutral-950 hover:text-neutral-600 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-950"
          >
            <Menu className="w-5 h-5 stroke-[1.5]" aria-hidden="true" />
          </button>
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              onSelectDepartment('all');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            aria-label="ZARA Home"
            className="zara-wordmark text-[28px] md:text-[34px] text-neutral-950 whitespace-nowrap shrink-0 select-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neutral-950"
          >
            ZARA
          </a>
        </div>

        {/* Zone 2: Clean single-line department links + Search */}
        <nav
          aria-label="Primary departments"
          className="hidden md:flex items-center gap-7 text-sm text-neutral-700"
        >
          {NAV_DEPARTMENTS.map((dept) => {
            const isActive = activeDepartment === dept.id;
            return (
              <button
                key={dept.id}
                type="button"
                onClick={() => onSelectDepartment(dept.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`py-1.5 whitespace-nowrap shrink-0 transition-colors border-b focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neutral-950 ${
                  isActive
                    ? 'text-neutral-950 font-medium border-neutral-950'
                    : 'border-transparent hover:text-neutral-950 hover:border-neutral-400'
                }`}
              >
                {dept.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={onOpenSearch}
            className="inline-flex items-center gap-1.5 py-1.5 whitespace-nowrap shrink-0 text-neutral-700 hover:text-neutral-950 border-b border-transparent hover:border-neutral-400 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neutral-950"
          >
            <Search className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
            <span>Search</span>
          </button>
        </nav>

        {/* Zone 3: Primary action (Shopping Bag) + compact mobile Search trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Open search"
            className="md:hidden inline-flex items-center justify-center w-10 h-10 text-neutral-950 hover:text-neutral-600 transition-colors"
          >
            <Search className="w-5 h-5 stroke-[1.5]" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onOpenCart}
            data-testid="header-bag-button"
            className="px-4 py-2 text-xs font-medium tracking-[0.04em] bg-neutral-950 text-white hover:bg-neutral-800 transition-colors whitespace-nowrap shrink-0 tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-950"
          >
            Shopping Bag ({cartCount})
          </button>
        </div>
      </div>
    </header>
  );
}

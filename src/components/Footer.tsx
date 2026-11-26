import { useState, type FormEvent } from 'react';
import type { Department } from '../data/catalog';

interface FooterProps {
  onSelectDepartment: (dept: Department) => void;
  onOpenThemeExporter: () => void;
  storeDomain: string;
  shopUrl: string;
}

export function Footer({
  onSelectDepartment,
  onOpenThemeExporter,
  storeDomain,
  shopUrl,
}: FooterProps) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<{ type: 'error' | 'success'; message: string } | null>(null);

  const handleSubscribe = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setStatus({ type: 'error', message: 'Please enter a valid email address.' });
      return;
    }
    setStatus({
      type: 'success',
      message: `Subscribed ${trimmed} to ZARA editorial dispatches.`,
    });
    setEmail('');
  };

  return (
    <footer className="border-t border-neutral-200 bg-white">
      <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-14 md:py-20">
        {/* Newsletter row */}
        <div className="max-w-lg pb-12 border-b border-neutral-200">
          <h3 className="text-sm font-medium text-neutral-950">Join our newsletter</h3>
          <p className="mt-1.5 text-xs text-neutral-500 leading-relaxed">
            Receive private previews of seasonal Studio drops, lookbooks, and atelier releases.
          </p>
          <form onSubmit={handleSubscribe} noValidate className="mt-4 flex flex-col sm:flex-row gap-2">
            <label htmlFor="newsletter-email" className="sr-only">
              Email address for newsletter
            </label>
            <input
              id="newsletter-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              className="flex-1 h-10 px-3 text-xs border border-neutral-300 focus:outline-none focus:border-neutral-950"
            />
            <button
              type="submit"
              className="h-10 px-6 text-xs font-medium bg-neutral-950 text-white hover:bg-neutral-800 transition-colors whitespace-nowrap shrink-0"
            >
              Subscribe
            </button>
          </form>
          {status && (
            <p
              role={status.type === 'error' ? 'alert' : 'status'}
              className={`mt-2 text-xs ${status.type === 'error' ? 'text-red-700' : 'text-neutral-800'}`}
            >
              {status.message}
            </p>
          )}
        </div>

        {/* Minimalist Directory */}
        <div className="py-12 grid grid-cols-2 md:grid-cols-4 gap-8 text-xs">
          <div>
            <h4 className="font-medium text-neutral-950 mb-3">Departments</h4>
            <ul className="space-y-2.5 text-neutral-600">
              {(['woman', 'man', 'kids', 'home'] as const).map((dept) => (
                <li key={dept}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectDepartment(dept);
                      document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="capitalize hover:text-neutral-950 hover:underline underline-offset-4"
                  >
                    {dept}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-medium text-neutral-950 mb-3">Client Care</h4>
            <ul className="space-y-2.5 text-neutral-600">
              <li>Free Standard Shipping over $150</li>
              <li>Complimentary 30-Day Returns</li>
              <li>In-Store Pickup Available</li>
              <li>Promo Code: ZARA10 (10% Off)</li>
            </ul>
          </div>

          <div>
            <h4 className="font-medium text-neutral-950 mb-3">Storefront</h4>
            <ul className="space-y-2.5 text-neutral-600">
              <li>
                <a
                  href={shopUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-neutral-950 underline underline-offset-4"
                >
                  {storeDomain}
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenThemeExporter}
                  className="hover:text-neutral-950 underline underline-offset-4 text-left"
                >
                  Download Shopify Liquid Theme (.zip)
                </button>
              </li>
              <li>Join Life Sustainability</li>
              <li>Flagship Boutiques</li>
              <li>Press & Lookbooks</li>
            </ul>
          </div>

          <div>
            <h4 className="font-medium text-neutral-950 mb-3">Region & Currency</h4>
            <ul className="space-y-2.5 text-neutral-600">
              <li>United States · English</li>
              <li>Currency: USD ($)</li>
              <li>Privacy & Cookies Policy</li>
              <li>Accessibility Statement</li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-neutral-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-neutral-500">
          <span className="zara-wordmark text-xl text-neutral-950">ZARA</span>
          <p>© 2026 ZARA · Connected to {storeDomain}</p>
        </div>
      </div>
    </footer>
  );
}

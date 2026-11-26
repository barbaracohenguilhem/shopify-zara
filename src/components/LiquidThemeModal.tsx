import { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, FileCode2, X } from 'lucide-react';
import {
  generateShopifyLiquidThemeFiles,
  type ThemeFile,
} from '../utils/shopifyThemeGenerator';
import { createZipBlob } from '../utils/zipBuilder';

interface LiquidThemeModalProps {
  isOpen: boolean;
  storeDomain: string;
  onClose: () => void;
}

const CATEGORY_ORDER: ThemeFile['category'][] = [
  'layout',
  'sections',
  'snippets',
  'templates',
  'config',
  'assets',
  'locales',
];

const THEME_ZIP_FILENAME = 'bdibody-editorial-shopify-theme.zip';

export function LiquidThemeModal({ isOpen, storeDomain, onClose }: LiquidThemeModalProps) {
  const files = useMemo(() => generateShopifyLiquidThemeFiles(), []);
  const [selectedPath, setSelectedPath] = useState<string>('layout/theme.liquid');
  const [copiedPath, setCopiedPath] = useState<string | null>(null);
  const [isDownloading, setIsDownloading] = useState<boolean>(false);
  const [downloaded, setDownloaded] = useState<boolean>(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const activeFile = files.find((f) => f.path === selectedPath) ?? files[0];
  const storeSlug = storeDomain.replace('.myshopify.com', '');
  const adminThemesUrl = `https://admin.shopify.com/store/${encodeURIComponent(storeSlug)}/themes`;

  const handleCopy = async () => {
    if (!activeFile) return;
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopiedPath(activeFile.path);
      window.setTimeout(() => setCopiedPath(null), 1800);
    } catch {
      // Clipboard blocked in some embedded contexts
    }
  };

  const handleDownloadZip = async () => {
    if (isDownloading) return;
    setIsDownloading(true);
    try {
      const blob = await createZipBlob(
        files.map((file) => ({ path: file.path, content: file.content })),
      );
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = THEME_ZIP_FILENAME;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 4000);
      setDownloaded(true);
      window.setTimeout(() => setDownloaded(false), 3000);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="liquid-exporter-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 md:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[1240px] h-[90vh] bg-white border border-neutral-200 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <div className="px-6 py-4 border-b border-neutral-200 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs text-neutral-500">
              Shopify Online Store 2.0 · {files.length} files · Ready for {storeDomain}
            </p>
            <h2
              id="liquid-exporter-title"
              className="mt-0.5 text-xl md:text-2xl font-normal text-neutral-950"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Shopify Liquid Theme Package
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleDownloadZip}
              disabled={isDownloading}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium tracking-[0.05em] bg-neutral-950 text-white hover:bg-neutral-800 disabled:opacity-60 transition-colors whitespace-nowrap"
            >
              {downloaded ? (
                <>
                  <Check className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                  <span>Downloaded {THEME_ZIP_FILENAME}</span>
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                  <span>{isDownloading ? 'Packaging ZIP...' : 'Download Theme (.zip)'}</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Shopify theme exporter"
              className="w-9 h-9 inline-flex items-center justify-center border border-neutral-200 text-neutral-800 hover:bg-neutral-950 hover:text-white transition-colors"
            >
              <X className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* 3-Step Shopify Upload Guide */}
        <div className="px-6 py-3.5 bg-[#F8F7F5] border-b border-neutral-200 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-neutral-700">
          <div>
            <span className="font-medium text-neutral-950">01. Download Theme ZIP</span> — Click{' '}
            <span className="font-medium text-neutral-950">Download Theme (.zip)</span> above to save{' '}
            <span className="font-mono text-[11px] text-neutral-950">{THEME_ZIP_FILENAME}</span>{' '}
            with <span className="font-mono text-[11px]">layout/theme.liquid</span> at the root.
          </div>
          <div>
            <span className="font-medium text-neutral-950">02. Upload As-Is</span> — Open{' '}
            <a
              href={adminThemesUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-4 text-neutral-950 font-medium"
            >
              Shopify Admin → Themes
            </a>
            , click <span className="font-medium text-neutral-950">Import theme → Upload zip file</span>{' '}
            and select <span className="font-mono text-[11px] text-neutral-950">{THEME_ZIP_FILENAME}</span>{' '}
            directly without unzipping or re-zipping it.
          </div>
          <div>
            <span className="font-medium text-neutral-950">03. Customize & Publish</span> — Click{' '}
            <span className="font-medium text-neutral-950">Customize</span> to add your campaign photos
            and publish directly on {storeDomain}.
          </div>
        </div>

        {/* File Browser + Code Viewer */}
        <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-12">
          {/* Left File Tree */}
          <aside
            aria-label="Theme files"
            className="md:col-span-4 lg:col-span-3 border-b md:border-b-0 md:border-r border-neutral-200 overflow-y-auto p-4 space-y-5 max-h-[30vh] md:max-h-none"
          >
            {CATEGORY_ORDER.map((category) => {
              const group = files.filter((f) => f.category === category);
              if (group.length === 0) return null;
              return (
                <div key={category}>
                  <h3 className="text-[11px] font-medium text-neutral-400 mb-2 capitalize">
                    {category}/
                  </h3>
                  <ul className="space-y-1">
                    {group.map((file) => {
                      const isSelected = activeFile?.path === file.path;
                      const fileName = file.path.split('/').slice(1).join('/');
                      return (
                        <li key={file.path}>
                          <button
                            type="button"
                            onClick={() => setSelectedPath(file.path)}
                            className={`w-full text-left px-2.5 py-1.5 text-xs flex items-center gap-2 transition-colors ${
                              isSelected
                                ? 'bg-neutral-950 text-white font-medium'
                                : 'text-neutral-700 hover:bg-neutral-100 hover:text-neutral-950'
                            }`}
                          >
                            <FileCode2 className="w-3.5 h-3.5 shrink-0 stroke-[1.5]" aria-hidden="true" />
                            <span className="truncate">{fileName}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </aside>

          {/* Right Code Preview */}
          <div className="md:col-span-8 lg:col-span-9 flex flex-col min-h-0 bg-[#FCFCFB]">
            {activeFile && (
              <>
                <div className="px-5 py-3 border-b border-neutral-200 bg-white flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-neutral-950 font-mono truncate">
                      {activeFile.path}
                    </p>
                    <p className="text-xs text-neutral-500 truncate">{activeFile.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border border-neutral-300 text-neutral-900 hover:border-neutral-950 transition-colors whitespace-nowrap shrink-0"
                  >
                    {copiedPath === activeFile.path ? (
                      <>
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Copy File</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="flex-1 overflow-auto p-5">
                  <pre className="text-xs leading-relaxed font-mono text-neutral-800 whitespace-pre">
                    <code>{activeFile.content}</code>
                  </pre>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

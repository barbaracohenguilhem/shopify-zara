import { useEffect, useMemo, useState } from 'react';
import { Check, Ruler, X } from 'lucide-react';
import type { Product } from '../data/catalog';
import {
  findMatchingProductSize,
  formatMeasurementRange,
  getSizeGuideForProduct,
  recommendSizeFromMeasurements,
  type MeasurementUnit,
} from '../utils/sizeGuide';

interface SizeGuideModalProps {
  isOpen: boolean;
  product: Product;
  selectedSize: string;
  onSelectSize: (sizeLabel: string) => void;
  onClose: () => void;
}

type GuideTab = 'chart' | 'measure';

export function SizeGuideModal({
  isOpen,
  product,
  selectedSize,
  onSelectSize,
  onClose,
}: SizeGuideModalProps) {
  const [unit, setUnit] = useState<MeasurementUnit>('cm');
  const [activeTab, setActiveTab] = useState<GuideTab>('chart');
  const [primaryInput, setPrimaryInput] = useState<string>('');
  const [secondaryInput, setSecondaryInput] = useState<string>('');
  const [tertiaryInput, setTertiaryInput] = useState<string>('');

  const chart = useMemo(() => getSizeGuideForProduct(product), [product]);

  useEffect(() => {
    if (!isOpen) return;
    setActiveTab('chart');
    setPrimaryInput('');
    setSecondaryInput('');
    setTertiaryInput('');
  }, [isOpen, product.id]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [isOpen, onClose]);

  const recommendedRow = useMemo(() => {
    const parse = (raw: string) => {
      const n = Number(raw.replace(',', '.'));
      return Number.isFinite(n) && n > 0 ? n : undefined;
    };
    return recommendSizeFromMeasurements(
      chart,
      {
        primary: parse(primaryInput),
        secondary: parse(secondaryInput),
        tertiary: parse(tertiaryInput),
      },
      unit,
    );
  }, [chart, primaryInput, secondaryInput, tertiaryInput, unit]);

  if (!isOpen) return null;

  const fitLabels = ['Fitted', 'True to Size', 'Relaxed'] as const;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="size-guide-title"
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-3 md:p-6 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[820px] max-h-[90vh] bg-white border border-neutral-200 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-5 border-b border-neutral-200 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs text-neutral-500 flex items-center gap-1.5">
              <Ruler className="w-3.5 h-3.5 stroke-[1.5]" aria-hidden="true" />
              <span className="truncate">{product.name}</span>
            </p>
            <h2
              id="size-guide-title"
              className="mt-1 text-2xl font-normal tracking-[-0.02em] text-neutral-950"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {chart.title}
            </h2>
            <p className="mt-1 text-xs text-neutral-500">{chart.subtitle}</p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {/* Unit Toggle (cm / in) */}
            <div
              role="group"
              aria-label="Measurement units"
              className="inline-flex border border-neutral-300"
            >
              {(['cm', 'in'] as const).map((u) => {
                const active = unit === u;
                return (
                  <button
                    key={u}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setUnit(u);
                      setPrimaryInput('');
                      setSecondaryInput('');
                      setTertiaryInput('');
                    }}
                    className={`px-3 py-1.5 text-xs font-medium uppercase tracking-[0.06em] transition-colors ${
                      active
                        ? 'bg-neutral-950 text-white'
                        : 'bg-white text-neutral-700 hover:text-neutral-950'
                    }`}
                  >
                    {u}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close size guide"
              className="w-9 h-9 inline-flex items-center justify-center border border-neutral-200 text-neutral-900 hover:bg-neutral-950 hover:text-white transition-colors"
            >
              <X className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div
          role="tablist"
          aria-label="Size guide sections"
          className="px-6 border-b border-neutral-200 flex items-center gap-6 bg-white"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'chart'}
            onClick={() => setActiveTab('chart')}
            className={`py-3 text-xs font-medium border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'chart'
                ? 'border-neutral-950 text-neutral-950'
                : 'border-transparent text-neutral-500 hover:text-neutral-950'
            }`}
          >
            Size Chart & Conversions
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'measure'}
            onClick={() => setActiveTab('measure')}
            className={`py-3 text-xs font-medium border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'measure'
                ? 'border-neutral-950 text-neutral-950'
                : 'border-transparent text-neutral-500 hover:text-neutral-950'
            }`}
          >
            {chart.key === 'objects' ? 'Measuring Specifications' : 'Fit Finder & How to Measure'}
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Garment Fit Profile Strip */}
          <div className="p-4 bg-[#F8F7F5] border border-neutral-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="max-w-md">
              <p className="text-xs font-medium text-neutral-950">
                Garment Fit · {chart.fitScaleLabel}
              </p>
              <p className="mt-1 text-xs text-neutral-600 leading-relaxed">{chart.fitNote}</p>
            </div>
            <div className="w-full sm:w-52 shrink-0" aria-label={`Fit profile: ${chart.fitScaleLabel}`}>
              <div className="grid grid-cols-3 gap-1">
                {fitLabels.map((label, idx) => (
                  <div key={label} className="space-y-1.5">
                    <div
                      className={`h-1 ${
                        idx === chart.fitScaleIndex ? 'bg-neutral-950' : 'bg-neutral-300'
                      }`}
                    />
                    <p
                      className={`text-[11px] ${
                        idx === chart.fitScaleIndex
                          ? 'text-neutral-950 font-medium'
                          : 'text-neutral-400'
                      } ${idx === 1 ? 'text-center' : idx === 2 ? 'text-right' : 'text-left'}`}
                    >
                      {label}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {activeTab === 'chart' ? (
            <>
              <div className="overflow-x-auto border border-neutral-200">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#F8F7F5] border-b border-neutral-200 text-neutral-500">
                      <th scope="col" className="py-3 px-4 font-medium whitespace-nowrap">
                        Size
                      </th>
                      {chart.showConversions && (
                        <>
                          <th scope="col" className="py-3 px-3 font-medium whitespace-nowrap">
                            BR
                          </th>
                          <th scope="col" className="py-3 px-3 font-medium whitespace-nowrap">
                            US
                          </th>
                          <th scope="col" className="py-3 px-3 font-medium whitespace-nowrap">
                            EU
                          </th>
                          <th scope="col" className="py-3 px-3 font-medium whitespace-nowrap">
                            UK
                          </th>
                        </>
                      )}
                      {chart.key === 'kids' && (
                        <th scope="col" className="py-3 px-3 font-medium whitespace-nowrap">
                          EU
                        </th>
                      )}
                      <th scope="col" className="py-3 px-3 font-medium whitespace-nowrap">
                        {chart.columns.primary} ({unit})
                      </th>
                      <th scope="col" className="py-3 px-3 font-medium whitespace-nowrap">
                        {chart.columns.secondary} ({unit})
                      </th>
                      <th scope="col" className="py-3 px-3 font-medium whitespace-nowrap">
                        {chart.columns.tertiary} ({unit})
                      </th>
                      {chart.columns.fourth && (
                        <th scope="col" className="py-3 px-3 font-medium whitespace-nowrap">
                          {chart.columns.fourth} ({unit})
                        </th>
                      )}
                      <th scope="col" className="py-3 px-4 font-medium text-right whitespace-nowrap">
                        Availability
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-200 tabular-nums">
                    {chart.rows.map((row) => {
                      const matchedSize = findMatchingProductSize(row, product.sizes);
                      const isCurrentSelected =
                        matchedSize !== null && selectedSize === matchedSize.label;
                      const isRecommended = recommendedRow?.label === row.label;
                      const isOut = matchedSize?.stock === 'out_of_stock';

                      return (
                        <tr
                          key={row.label}
                          className={`transition-colors ${
                            isCurrentSelected
                              ? 'bg-neutral-950 text-white'
                              : isRecommended
                                ? 'bg-[#F5F4F2]'
                                : 'bg-white hover:bg-neutral-50'
                          }`}
                        >
                          <th scope="row" className="py-3 px-4 font-medium whitespace-nowrap">
                            <span className="inline-flex items-center gap-2">
                              <span>{row.label}</span>
                              {isRecommended && !isCurrentSelected && (
                                <span className="px-1.5 py-0.5 text-[10px] bg-neutral-950 text-white">
                                  Best Fit
                                </span>
                              )}
                            </span>
                          </th>
                          {chart.showConversions && (
                            <>
                              <td className="py-3 px-3 whitespace-nowrap opacity-85">
                                {row.br ?? '—'}
                              </td>
                              <td className="py-3 px-3 whitespace-nowrap opacity-85">
                                {row.us ?? '—'}
                              </td>
                              <td className="py-3 px-3 whitespace-nowrap opacity-85">
                                {row.eu ?? '—'}
                              </td>
                              <td className="py-3 px-3 whitespace-nowrap opacity-85">
                                {row.uk ?? '—'}
                              </td>
                            </>
                          )}
                          {chart.key === 'kids' && (
                            <td className="py-3 px-3 whitespace-nowrap opacity-85">
                              {row.eu ?? '—'}
                            </td>
                          )}
                          <td className="py-3 px-3 whitespace-nowrap">
                            {formatMeasurementRange(row.primary, unit)}
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap">
                            {formatMeasurementRange(row.secondary, unit)}
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap">
                            {formatMeasurementRange(row.tertiary, unit)}
                          </td>
                          {chart.columns.fourth && (
                            <td className="py-3 px-3 whitespace-nowrap">
                              {row.fourth ? formatMeasurementRange(row.fourth, unit) : '—'}
                            </td>
                          )}
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            {matchedSize ? (
                              isOut ? (
                                <span className="text-neutral-400 line-through">Sold Out</span>
                              ) : isCurrentSelected ? (
                                <span className="inline-flex items-center gap-1 font-medium text-white">
                                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span>Selected ({matchedSize.label})</span>
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => {
                                    onSelectSize(matchedSize.label);
                                    onClose();
                                  }}
                                  className="px-2.5 py-1 border border-neutral-950 text-neutral-950 hover:bg-neutral-950 hover:text-white transition-colors font-medium"
                                >
                                  Select {matchedSize.label}
                                </button>
                              )
                            ) : (
                              <span className="text-neutral-400">—</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {product.modelInfo && (
                <p className="text-xs text-neutral-500">
                  Reference: <span className="text-neutral-800">{product.modelInfo}</span>
                </p>
              )}
            </>
          ) : (
            <div className="space-y-6">
              {chart.key !== 'objects' && (
                <div className="p-5 border border-neutral-200 bg-white space-y-4">
                  <div>
                    <h3 className="text-xs font-medium text-neutral-950">
                      Quick Fit Estimator ({unit})
                    </h3>
                    <p className="mt-1 text-xs text-neutral-500">
                      Enter one or more of your body measurements to see the closest studio size.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label
                        htmlFor="fit-primary"
                        className="block text-xs text-neutral-600 mb-1.5"
                      >
                        {chart.columns.primary} ({unit})
                      </label>
                      <input
                        id="fit-primary"
                        type="number"
                        inputMode="decimal"
                        min="1"
                        step="0.5"
                        value={primaryInput}
                        onChange={(e) => setPrimaryInput(e.target.value)}
                        placeholder={unit === 'cm' ? 'e.g. 88' : 'e.g. 34.5'}
                        className="w-full h-10 px-3 text-xs border border-neutral-300 tabular-nums focus:outline-none focus:border-neutral-950"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="fit-secondary"
                        className="block text-xs text-neutral-600 mb-1.5"
                      >
                        {chart.columns.secondary} ({unit})
                      </label>
                      <input
                        id="fit-secondary"
                        type="number"
                        inputMode="decimal"
                        min="1"
                        step="0.5"
                        value={secondaryInput}
                        onChange={(e) => setSecondaryInput(e.target.value)}
                        placeholder={unit === 'cm' ? 'e.g. 70' : 'e.g. 27.5'}
                        className="w-full h-10 px-3 text-xs border border-neutral-300 tabular-nums focus:outline-none focus:border-neutral-950"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="fit-tertiary"
                        className="block text-xs text-neutral-600 mb-1.5"
                      >
                        {chart.columns.tertiary} ({unit})
                      </label>
                      <input
                        id="fit-tertiary"
                        type="number"
                        inputMode="decimal"
                        min="1"
                        step="0.5"
                        value={tertiaryInput}
                        onChange={(e) => setTertiaryInput(e.target.value)}
                        placeholder={unit === 'cm' ? 'e.g. 96' : 'e.g. 38.0'}
                        className="w-full h-10 px-3 text-xs border border-neutral-300 tabular-nums focus:outline-none focus:border-neutral-950"
                      />
                    </div>
                  </div>

                  {recommendedRow && (
                    <div
                      role="status"
                      aria-live="polite"
                      className="p-3.5 bg-[#F8F7F5] border border-neutral-950 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="text-xs">
                        <span className="text-neutral-500">Recommended size: </span>
                        <span className="font-medium text-neutral-950">{recommendedRow.label}</span>
                        {recommendedRow.br && (
                          <span className="text-neutral-500"> · BR {recommendedRow.br}</span>
                        )}
                      </div>
                      {(() => {
                        const match = findMatchingProductSize(recommendedRow, product.sizes);
                        if (!match || match.stock === 'out_of_stock') {
                          return (
                            <button
                              type="button"
                              onClick={() => setActiveTab('chart')}
                              className="text-xs underline underline-offset-4 text-neutral-950"
                            >
                              View in Size Chart
                            </button>
                          );
                        }
                        return (
                          <button
                            type="button"
                            onClick={() => {
                              onSelectSize(match.label);
                              onClose();
                            }}
                            className="px-4 py-2 text-xs font-medium bg-neutral-950 text-white hover:bg-neutral-800 transition-colors"
                          >
                            Apply Size {match.label}
                          </button>
                        );
                      })()}
                    </div>
                  )}
                </div>
              )}

              {/* How to Measure Guide */}
              <div>
                <h3 className="text-xs font-medium text-neutral-950 mb-3">How to Measure</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {chart.howToMeasure.map((step, index) => (
                    <div key={step.area} className="p-4 border border-neutral-200 bg-[#FCFCFB]">
                      <p className="text-[11px] text-neutral-400 tabular-nums">
                        0{index + 1}
                      </p>
                      <h4 className="mt-1 text-xs font-medium text-neutral-950">{step.area}</h4>
                      <p className="mt-1.5 text-xs text-neutral-600 leading-relaxed">
                        {step.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

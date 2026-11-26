import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  DEPARTMENT_CATEGORIES,
  type Department,
  type ProductCategory,
} from '../data/catalog';

interface DepartmentDrawerProps {
  isOpen: boolean;
  activeDepartment: Department;
  onClose: () => void;
  onNavigate: (dept: Department, category?: ProductCategory) => void;
}

const DEPARTMENTS: { id: Exclude<Department, 'all'>; label: string }[] = [
  { id: 'woman', label: 'Woman' },
  { id: 'man', label: 'Man' },
  { id: 'kids', label: 'Kids' },
  { id: 'home', label: 'Home' },
];

export function DepartmentDrawer({
  isOpen,
  activeDepartment,
  onClose,
  onNavigate,
}: DepartmentDrawerProps) {
  const [selectedDept, setSelectedDept] = useState<Exclude<Department, 'all'>>(
    activeDepartment === 'all' ? 'woman' : activeDepartment,
  );

  useEffect(() => {
    if (activeDepartment !== 'all') {
      setSelectedDept(activeDepartment);
    }
  }, [activeDepartment]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const categories = DEPARTMENT_CATEGORIES[selectedDept];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Department navigation menu"
      className="fixed inset-0 z-50 flex bg-black/45"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[400px] h-full bg-white flex flex-col border-r border-neutral-200">
        <div className="px-6 py-4 border-b border-neutral-200 flex items-center justify-between">
          <span className="zara-wordmark text-2xl text-neutral-950">ZARA</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close department menu"
            className="w-9 h-9 inline-flex items-center justify-center text-neutral-700 hover:text-neutral-950"
          >
            <X className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
          </button>
        </div>

        {/* Department Tabs */}
        <div className="px-6 pt-5 pb-3 flex items-center gap-5 border-b border-neutral-100">
          {DEPARTMENTS.map((dept) => (
            <button
              key={dept.id}
              type="button"
              onClick={() => setSelectedDept(dept.id)}
              className={`pb-2 text-xs tracking-[0.04em] border-b transition-colors whitespace-nowrap ${
                selectedDept === dept.id
                  ? 'border-neutral-950 text-neutral-950 font-medium'
                  : 'border-transparent text-neutral-500 hover:text-neutral-950'
              }`}
            >
              {dept.label}
            </button>
          ))}
        </div>

        {/* Category Links */}
        <nav aria-label={`${selectedDept} categories`} className="flex-1 overflow-y-auto px-6 py-6">
          <ul className="space-y-4">
            <li>
              <button
                type="button"
                onClick={() => {
                  onNavigate(selectedDept, 'All');
                  onClose();
                }}
                className="text-base font-medium text-neutral-950 hover:underline underline-offset-4"
              >
                New Collection
              </button>
            </li>
            {categories
              .filter((c) => c !== 'All')
              .map((cat) => (
                <li key={cat}>
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate(selectedDept, cat);
                      onClose();
                    }}
                    className="text-sm text-neutral-700 hover:text-neutral-950 hover:underline underline-offset-4"
                  >
                    {cat}
                  </button>
                </li>
              ))}
          </ul>

          <div className="mt-10 pt-6 border-t border-neutral-200 space-y-3">
            <button
              type="button"
              onClick={() => {
                onNavigate('all', 'All');
                onClose();
              }}
              className="block text-xs text-neutral-600 hover:text-neutral-950"
            >
              View All Departments
            </button>
            <p className="text-xs text-neutral-400">
              Join Life · Traceable Italian Wool & Certified Cashmere
            </p>
          </div>
        </nav>
      </div>
    </div>
  );
}

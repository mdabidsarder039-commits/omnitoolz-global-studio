import React from 'react';
import { Calculator, FileText, Image as ImageIcon, LayoutGrid, QrCode } from 'lucide-react';
import { ToolCategory, ToolId } from '../../types/studio';

interface BottomDockProps {
  activeTool: ToolId | null;
  activeToolCategory: ToolCategory | null;
  categoryFilter: ToolCategory | 'all';
  onGoAllTools: () => void;
  onSelectCategoryTool: (category: ToolCategory, defaultTool: ToolId) => void;
}

export const BottomDock: React.FC<BottomDockProps> = ({
  activeTool,
  activeToolCategory,
  categoryFilter,
  onGoAllTools,
  onSelectCategoryTool,
}) => {
  const isAllActive = activeTool === null && categoryFilter === 'all';
  const currentCat = activeTool ? activeToolCategory : categoryFilter !== 'all' ? categoryFilter : null;

  const items = [
    {
      id: 'all',
      label: 'All',
      Icon: LayoutGrid,
      isActive: isAllActive,
      onClick: onGoAllTools,
    },
    {
      id: 'image',
      label: 'Image',
      Icon: ImageIcon,
      isActive: currentCat === 'image',
      onClick: () => onSelectCategoryTool('image', 'image-compressor'),
    },
    {
      id: 'pdf',
      label: 'PDF',
      Icon: FileText,
      isActive: currentCat === 'pdf',
      onClick: () => onSelectCategoryTool('pdf', 'images-to-pdf'),
    },
    {
      id: 'creator',
      label: 'QR',
      Icon: QrCode,
      isActive: currentCat === 'creator',
      onClick: () => onSelectCategoryTool('creator', 'qr-studio'),
    },
    {
      id: 'calculator',
      label: 'Calc',
      Icon: Calculator,
      isActive: currentCat === 'calculator',
      onClick: () => onSelectCategoryTool('calculator', 'age-calculator'),
    },
  ];

  return (
    <nav
      aria-label="Quick Studio Shortcuts"
      className="no-print fixed bottom-0 left-0 right-0 z-50 border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 py-2 backdrop-blur-xl shadow-[0_-8px_30px_rgba(15,23,42,0.06)] dark:shadow-[0_-8px_30px_rgba(0,0,0,0.4)]"
    >
      <div className="mx-auto grid max-w-2xl grid-cols-5 items-center px-1 sm:px-4">
        {items.map(({ id, label, Icon, isActive, onClick }) => (
          <button
            key={id}
            type="button"
            onClick={onClick}
            className={`group flex flex-col items-center justify-center gap-0.5 rounded-xl py-1 transition ${
              isActive
                ? 'text-indigo-600 dark:text-indigo-400'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            <div
              className={`flex h-7 w-10 items-center justify-center rounded-full transition ${
                isActive
                  ? 'bg-indigo-50 dark:bg-indigo-950/70'
                  : 'group-hover:bg-slate-100 dark:group-hover:bg-slate-800/60'
              }`}
            >
              <Icon className="h-4 w-4" />
            </div>
            <span className="text-[11px] font-semibold tracking-tight whitespace-nowrap shrink-0">
              {label}
            </span>
          </button>
        ))}
      </div>
    </nav>
  );
};

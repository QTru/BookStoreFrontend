import { useRef, type KeyboardEvent, type ReactNode } from 'react';

export interface TabItem {
  id: string;
  label: string;
  content: ReactNode;
}

interface DetailTabsProps {
  tabs: TabItem[];
  activeId: string;
  onChange: (id: string) => void;
}

/** Accessible tabs: Left/Right/Home/End move between tabs (WAI-ARIA tabs pattern). */
export default function DetailTabs({ tabs, activeId, onChange }: DetailTabsProps) {
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleKeyDown = (event: KeyboardEvent, index: number) => {
    const last = tabs.length - 1;
    const next =
      event.key === 'ArrowRight' ? (index === last ? 0 : index + 1)
        : event.key === 'ArrowLeft' ? (index === 0 ? last : index - 1)
          : event.key === 'Home' ? 0
            : event.key === 'End' ? last
              : null;
    if (next === null) return;
    event.preventDefault();
    onChange(tabs[next].id);
    tabRefs.current[next]?.focus();
  };

  return (
    <div>
      {/* Divider is an inset shadow, not a border: with overflow-x:auto the browser also clips
          vertically, so tabs pulled 1px over a bottom border (-mb-px) caused a vertical scrollbar. */}
      <div role="tablist" className="flex gap-6 overflow-x-auto shadow-[inset_0_-1px_0_rgb(31_41_55/0.1)]">
        {tabs.map((tab, index) => {
          const active = tab.id === activeId;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              type="button"
              role="tab"
              id={`tab-${tab.id}`}
              aria-selected={active}
              aria-controls={`panel-${tab.id}`}
              tabIndex={active ? 0 : -1}
              onClick={() => onChange(tab.id)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className={`shrink-0 border-b-2 py-3 font-semibold transition-colors ${
                active ? 'border-accent text-charcoal' : 'border-transparent text-charcoal/50 hover:text-charcoal'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
      {tabs.map((tab) => (
        <div
          key={tab.id}
          role="tabpanel"
          id={`panel-${tab.id}`}
          aria-labelledby={`tab-${tab.id}`}
          hidden={tab.id !== activeId}
          tabIndex={0}
          className="py-6 focus:outline-none"
        >
          {tab.content}
        </div>
      ))}
    </div>
  );
}

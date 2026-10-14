import { useMemo, useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import Checkbox from '@/components/common/Checkbox/Checkbox';
import type { Category } from '@/types/catalogue.types';

interface CategoryTreeProps {
  categories: Category[];
  /**
   * Selected ids, kept normalized: a selected parent stands for all its children,
   * so its children are never listed alongside it.
   */
  selectedIds: number[];
  onChange: (ids: number[]) => void;
}

export default function CategoryTree({ categories, selectedIds, onChange }: CategoryTreeProps) {
  // Branches the user opened/closed by hand; others open only when partially selected.
  const [expandedOverride, setExpandedOverride] = useState<Map<number, boolean>>(new Map());

  const { childrenOf, parentOf } = useMemo(() => {
    const childrenMap = new Map<number | null, Category[]>();
    const parentMap = new Map<number, number | null>();
    categories.forEach((category) => {
      childrenMap.set(category.parentId, [...(childrenMap.get(category.parentId) ?? []), category]);
      parentMap.set(category.id, category.parentId);
    });
    return { childrenOf: (id: number | null) => childrenMap.get(id) ?? [], parentOf: parentMap };
  }, [categories]);

  const selected = new Set(selectedIds);

  const ancestors = (id: number) => {
    const result: number[] = [];
    for (let p = parentOf.get(id) ?? null; p !== null; p = parentOf.get(p) ?? null) result.push(p);
    return result;
  };
  const descendants = (id: number): number[] =>
    childrenOf(id).flatMap((child) => [child.id, ...descendants(child.id)]);

  const isChecked = (id: number) => selected.has(id) || ancestors(id).some((a) => selected.has(a));
  const isPartial = (id: number) => !isChecked(id) && descendants(id).some((d) => selected.has(d));

  const check = (id: number) => {
    const next = new Set(selected);
    descendants(id).forEach((d) => next.delete(d));
    next.add(id);
    // Every sibling now checked -> select the parent instead.
    for (let parent = parentOf.get(id) ?? null; parent !== null; parent = parentOf.get(parent) ?? null) {
      if (!childrenOf(parent).every((c) => next.has(c.id))) break;
      childrenOf(parent).forEach((c) => next.delete(c.id));
      next.add(parent);
    }
    onChange([...next]);
  };

  const uncheck = (id: number) => {
    const next = new Set(selected);
    if (next.has(id)) {
      next.delete(id);
    } else {
      // Checked through an ancestor: replace that ancestor with the siblings along the path.
      const path = [id, ...ancestors(id)];
      const ancestorIndex = path.findIndex((p) => next.has(p));
      next.delete(path[ancestorIndex]);
      for (let i = ancestorIndex; i > 0; i--) {
        childrenOf(path[i]).forEach((c) => c.id !== path[i - 1] && next.add(c.id));
      }
    }
    onChange([...next]);
  };

  const renderNodes = (parentId: number | null, depth: number) =>
    childrenOf(parentId).map((category) => {
      const hasChildren = childrenOf(category.id).length > 0;
      const expanded = expandedOverride.get(category.id) ?? isPartial(category.id);

      return (
        <li key={category.id}>
          <div className="flex items-center" style={{ paddingLeft: depth * 20 }}>
            <Checkbox
              checked={isChecked(category.id)}
              indeterminate={isPartial(category.id)}
              onChange={(checked) => (checked ? check(category.id) : uncheck(category.id))}
            >
              {category.name}
            </Checkbox>
            {hasChildren && (
              <button
                type="button"
                onClick={() => setExpandedOverride((prev) => new Map(prev).set(category.id, !expanded))}
                aria-label={`${expanded ? 'Collapse' : 'Expand'} ${category.name}`}
                aria-expanded={expanded}
                className="rounded p-1 text-charcoal/50 hover:bg-forest/10 hover:text-forest"
              >
                {expanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
              </button>
            )}
          </div>
          {hasChildren && expanded && <ul>{renderNodes(category.id, depth + 1)}</ul>}
        </li>
      );
    });

  if (categories.length === 0) {
    return <div className="h-40 animate-pulse rounded-md bg-charcoal/5" />;
  }

  return <ul>{renderNodes(null, 0)}</ul>;
}

import type { Category, CategoryStatusFilter } from "../api/types";

export type CategoryTreeNode = Category & {
  children: CategoryTreeNode[];
};

export type CategoryRow = Category & {
  depth: number;
  parentName: string;
};

export type CategoryParentOption = {
  value: string;
  title: string;
  disabled: boolean;
};

function sortCategories(left: Category, right: Category): number {
  if (left.sort_order !== right.sort_order) {
    return left.sort_order - right.sort_order;
  }
  return left.name.localeCompare(right.name, "zh-CN");
}

export function buildCategoryTree(items: Category[]): CategoryTreeNode[] {
  const ids = new Set(items.map((item) => item.id));
  const byParent = new Map<string, Category[]>();
  const roots: Category[] = [];

  for (const item of items) {
    if (item.parent_id && ids.has(item.parent_id)) {
      const siblings = byParent.get(item.parent_id) ?? [];
      siblings.push(item);
      byParent.set(item.parent_id, siblings);
    } else {
      roots.push(item);
    }
  }

  function make(item: Category): CategoryTreeNode {
    const children = (byParent.get(item.id) ?? [])
      .slice()
      .sort(sortCategories)
      .map(make);
    return { ...item, children };
  }

  return roots.slice().sort(sortCategories).map(make);
}

export function filterCategoryTree(
  nodes: CategoryTreeNode[],
  status: CategoryStatusFilter,
): CategoryTreeNode[] {
  if (status === "") {
    return nodes;
  }

  return nodes.flatMap((node) => {
    const children = filterCategoryTree(node.children, status);
    if (node.status === status || children.length > 0) {
      return [{ ...node, children }];
    }
    return [];
  });
}

export function flattenCategoryTree(
  nodes: CategoryTreeNode[],
  depth = 0,
  parentName = "根类目",
): CategoryRow[] {
  return nodes.flatMap((node) => [
    { ...node, depth, parentName },
    ...flattenCategoryTree(node.children, depth + 1, node.name),
  ]);
}

export function collectCategorySubtreeIds(
  items: Category[],
  rootId: string,
): Set<string> {
  const ids = new Set([rootId]);
  let changed = true;

  while (changed) {
    changed = false;
    for (const item of items) {
      if (
        item.parent_id &&
        ids.has(item.parent_id) &&
        !ids.has(item.id)
      ) {
        ids.add(item.id);
        changed = true;
      }
    }
  }

  return ids;
}

export function categoryParentOptions(
  items: Category[],
  mode: "create" | "move",
  excludeId: string | null,
): CategoryParentOption[] {
  const rows = flattenCategoryTree(buildCategoryTree(items));
  const excluded =
    mode === "move" && excludeId !== null
      ? collectCategorySubtreeIds(items, excludeId)
      : new Set<string>();

  return [
    { value: "", title: "根类目", disabled: false },
    ...rows.map((row) => ({
      value: row.id,
      title: `${"— ".repeat(row.depth)}${row.name}`,
      disabled:
        row.status !== "active" ||
        excluded.has(row.id) ||
        (mode === "create" && row.depth >= 2),
    })),
  ];
}

export interface CategoryNode {
  id: string;
  name: string;
  children: CategoryNode[];
  // isExpanded?: boolean; // Can be managed locally in component state or globally
}

export type ExportFormat = 'json' | 'txt';

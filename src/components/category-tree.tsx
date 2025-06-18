import React from 'react';
import type { CategoryNode } from '@/lib/types';
import CategoryTreeNode from './category-tree-node';

interface CategoryTreeProps {
  nodes: CategoryNode[];
  selectedNodeId: string | null;
  onSelectNode: (nodeId: string) => void;
  onUpdateNodeName: (nodeId: string, newName: string) => void;
  onDeleteNode: (nodeId: string) => void;
}

const CategoryTree: React.FC<CategoryTreeProps> = ({
  nodes,
  selectedNodeId,
  onSelectNode,
  onUpdateNodeName,
  onDeleteNode,
}) => {
  const renderTreeNodes = (nodesToRender: CategoryNode[], level: number): React.ReactNode => {
    return nodesToRender.map((node) => (
      <CategoryTreeNode
        key={node.id}
        node={node}
        level={level}
        onSelectNode={onSelectNode}
        onUpdateNodeName={onUpdateNodeName}
        onDeleteNode={onDeleteNode}
        isSelected={selectedNodeId === node.id}
        renderChildren={renderTreeNodes}
      />
    ));
  };

  if (nodes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-muted-foreground p-8 rounded-lg border border-dashed">
        <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="opacity-50 mb-4">
          <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"></path>
          <circle cx="12" cy="10" r="3"></circle>
        </svg>
        <p className="text-lg font-medium">No categories yet.</p>
        <p className="text-sm">Start by adding a root category using the panel on the left.</p>
      </div>
    );
  }

  return (
    <ul className="space-y-1" role="tree" aria-label="Category Structure">
      {renderTreeNodes(nodes, 0)}
    </ul>
  );
};

export default CategoryTree;

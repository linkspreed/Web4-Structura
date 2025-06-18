import React, { useState } from 'react';
import type { CategoryNode } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Folder, FolderOpen, FileText, ChevronRight, ChevronDown, Edit2, Trash2, Check, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CategoryTreeNodeProps {
  node: CategoryNode;
  level: number;
  onSelectNode: (nodeId: string) => void;
  onUpdateNodeName: (nodeId: string, newName: string) => void;
  onDeleteNode: (nodeId: string) => void;
  isSelected: boolean;
  renderChildren: (children: CategoryNode[], level: number) => React.ReactNode;
}

const CategoryTreeNode: React.FC<CategoryTreeNodeProps> = ({
  node,
  level,
  onSelectNode,
  onUpdateNodeName,
  onDeleteNode,
  isSelected,
  renderChildren,
}) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(node.name);

  const hasChildren = node.children && node.children.length > 0;

  const handleToggleExpand = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent node selection when toggling expand
    if (hasChildren) {
      setIsExpanded(!isExpanded);
    }
  };

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsEditing(true);
    setEditName(node.name);
  };

  const handleSaveEdit = (e: React.MouseEvent | React.FormEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (editName.trim() !== '') {
      onUpdateNodeName(node.id, editName.trim());
    }
    setIsEditing(false);
  };

  const handleCancelEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsEditing(false);
    setEditName(node.name);
  };
  
  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDeleteNode(node.id);
  };

  const Icon = hasChildren ? (isExpanded ? FolderOpen : Folder) : FileText;

  return (
    <li className="my-1 list-none animate-fadeIn" style={{ animationDelay: `${level * 50}ms` }}>
      <div
        className={cn(
          "flex items-center justify-between p-2 rounded-md cursor-pointer transition-all duration-200 ease-in-out group",
          isSelected ? 'bg-primary/20 shadow-inner' : 'hover:bg-muted',
          "focus-within:ring-2 focus-within:ring-primary/50 focus-within:outline-none" 
        )}
        onClick={() => onSelectNode(node.id)}
        onKeyDown={(e) => { if(e.key === 'Enter' || e.key === ' ') onSelectNode(node.id)}}
        tabIndex={0}
        role="treeitem"
        aria-selected={isSelected}
        aria-expanded={hasChildren ? isExpanded : undefined}
      >
        <div className="flex items-center flex-grow">
          {hasChildren ? (
            <Button variant="ghost" size="icon" onClick={handleToggleExpand} className="mr-1 h-6 w-6 p-0 hover:bg-transparent">
              {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            </Button>
          ) : (
            <span className="mr-1 h-6 w-6 inline-block"></span> // Placeholder for alignment
          )}
          <Icon className={cn("mr-2 h-5 w-5 shrink-0", isSelected ? 'text-primary' : 'text-foreground/70')} />
          {isEditing ? (
            <form onSubmit={handleSaveEdit} className="flex-grow flex items-center gap-1">
              <Input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="h-7 text-sm flex-grow bg-background/80 focus:ring-primary"
                autoFocus
                onClick={(e) => e.stopPropagation()}
              />
              <Button type="submit" variant="ghost" size="icon" className="h-6 w-6 p-0 text-green-500 hover:text-green-600">
                <Check className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" onClick={handleCancelEdit} className="h-6 w-6 p-0 text-red-500 hover:text-red-600">
                <X className="h-4 w-4" />
              </Button>
            </form>
          ) : (
            <span className={cn("text-sm truncate", isSelected && "font-semibold")}>{node.name}</span>
          )}
        </div>

        {!isEditing && (
          <div className="flex items-center opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-200">
            <Button variant="ghost" size="icon" onClick={handleEdit} className="mr-1 h-6 w-6 p-0 hover:text-primary">
              <Edit2 className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" onClick={handleDelete} className="h-6 w-6 p-0 hover:text-destructive">
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>
      {hasChildren && isExpanded && (
        <ul className="pl-6 border-l border-border ml-[11px] animate-accordion-down" role="group">
          {renderChildren(node.children, level + 1)}
        </ul>
      )}
    </li>
  );
};

export default CategoryTreeNode;

'use client';
import React, { useState, useEffect, useCallback } from 'react';
import Head from 'next/head';
import CategoryInputPanel from '@/components/category-input-panel';
import CategoryTree from '@/components/category-tree';
import FileControls from '@/components/file-controls';
import type { CategoryNode } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Trash2, Eye, EyeOff } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Separator } from '@/components/ui/separator';

// Helper function to find and update/delete a node
const findNodeAndUpdate = (
  nodes: CategoryNode[],
  nodeId: string,
  updateFn: (node: CategoryNode, parentArr: CategoryNode[], index: number) => boolean | void // Return true to stop searching further
): CategoryNode[] => {
  const newNodes = JSON.parse(JSON.stringify(nodes)) as CategoryNode[]; // Deep clone

  function recurse(currentNodes: CategoryNode[], parentArr?: CategoryNode[], parentIndex?: number): boolean {
    for (let i = 0; i < currentNodes.length; i++) {
      const node = currentNodes[i];
      if (node.id === nodeId) {
        const stop = updateFn(node, parentArr || newNodes, parentIndex !== undefined ? parentIndex : i);
        if (stop) return true; // Stop if updateFn signals to
      }
      if (node.children && node.children.length > 0) {
        if (recurse(node.children, currentNodes, i)) return true;
      }
    }
    return false;
  }
  
  // Special handling for root node deletion/update if parentArr is not provided by updateFn
  // This is now handled by how updateFn is called in handlers.
  // For deletion, we need to filter the array node is in.
  // For updates, we modify the node in place.

  // For root level updates:
  const rootNodeIndex = newNodes.findIndex(n => n.id === nodeId);
  if (rootNodeIndex !== -1) {
     const stop = updateFn(newNodes[rootNodeIndex], newNodes, rootNodeIndex);
     if (stop) return newNodes; // If handled at root, return
  }

  recurse(newNodes);
  return newNodes;
};

const deleteNodeRecursive = (nodes: CategoryNode[], nodeId: string): CategoryNode[] => {
  return nodes.filter(node => {
    if (node.id === nodeId) {
      return false; // Remove this node
    }
    if (node.children && node.children.length > 0) {
      node.children = deleteNodeRecursive(node.children, nodeId);
    }
    return true;
  });
};


export default function StructuraPage() {
  const [categories, setCategories] = useState<CategoryNode[]>([]);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [isClient, setIsClient] = useState(false);
  const { toast } = useToast();
  const [showTree, setShowTree] = useState(true);

  useEffect(() => {
    setIsClient(true);
    // Load from localStorage if available
    const savedCategories = localStorage.getItem('web4StructuraCategories');
    if (savedCategories) {
      try {
        setCategories(JSON.parse(savedCategories));
      } catch (e) {
        console.error("Failed to parse categories from localStorage", e);
        localStorage.removeItem('web4StructuraCategories'); // Clear corrupted data
      }
    }
  }, []);

  useEffect(() => {
    if (isClient) {
      localStorage.setItem('web4StructuraCategories', JSON.stringify(categories));
    }
  }, [categories, isClient]);

  const getSelectedNode = (): CategoryNode | null => {
    if (!selectedNodeId) return null;
    let foundNode: CategoryNode | null = null;
    const findNode = (nodesToSearch: CategoryNode[]) => {
      for (const node of nodesToSearch) {
        if (node.id === selectedNodeId) {
          foundNode = node;
          return;
        }
        if (node.children) findNode(node.children);
        if (foundNode) return;
      }
    };
    findNode(categories);
    return foundNode;
  };
  
  const selectedNode = getSelectedNode();

  const handleAddRootCategory = (name: string) => {
    const newNode: CategoryNode = { id: crypto.randomUUID(), name, children: [] };
    setCategories([...categories, newNode]);
  };

  const handleAddSubCategory = (parentId: string, name: string) => {
    const newNode: CategoryNode = { id: crypto.randomUUID(), name, children: [] };
    const updatedCategories = findNodeAndUpdate(categories, parentId, (node) => {
      node.children.push(newNode);
      return true; // Stop searching
    });
    setCategories(updatedCategories);
  };
  
  const handleUpdateNodeName = (nodeId: string, newName: string) => {
    const updatedCategories = findNodeAndUpdate(categories, nodeId, (node) => {
      node.name = newName;
      return true; // Stop searching
    });
    setCategories(updatedCategories);
    toast({ title: "Category Updated", description: `Renamed to "${newName}".` });
  };

  const handleDeleteNode = (nodeId: string) => {
    const nodeToDeleteName = findNodeAndUpdate(categories, nodeId, (node) => node.name)[0]?.name || "Category"; // Get name before delete
    const updatedCategories = deleteNodeRecursive(categories, nodeId);
    setCategories(updatedCategories);
    if (selectedNodeId === nodeId) {
      setSelectedNodeId(null); // Deselect if deleted
    }
    toast({ title: "Category Deleted", description: `"${nodeToDeleteName}" and its subcategories were deleted.`, variant: "destructive" });
  };
  
  const handleSelectNode = (nodeId: string) => {
    setSelectedNodeId(nodeId);
  };

  const handleLoadCategories = (loadedCategories: CategoryNode[]) => {
    setCategories(loadedCategories);
    setSelectedNodeId(null);
  };

  const handleClearAll = () => {
    if (window.confirm("Are you sure you want to delete all categories? This action cannot be undone.")) {
      setCategories([]);
      setSelectedNodeId(null);
      toast({ title: "All Cleared", description: "Category structure has been cleared.", variant: "destructive" });
    }
  };

  if (!isClient) {
    // Render loading state or null during SSR/SSG to avoid hydration mismatch with localStorage
    return (
        <div className="flex items-center justify-center h-screen bg-background">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
    );
  }

  return (
    <>
      <Head>
        <title>Web4 Structura - Category Management</title>
      </Head>
      <div className="flex flex-col h-screen bg-background font-body antialiased">
        <header className="p-4 border-b border-border shadow-sm bg-card sticky top-0 z-10">
          <div className="container mx-auto flex items-center justify-between">
            <h1 className="text-3xl font-headline font-bold text-gradient-primary">
              Web4 Structura
            </h1>
            <FileControls categories={categories} onLoadCategories={handleLoadCategories} />
          </div>
        </header>

        <div className="flex flex-1 overflow-hidden container mx-auto py-4 gap-6">
          <aside className="w-1/3 min-w-[350px] max-w-[450px] p-1 pr-3">
            <div className="h-full bg-card p-6 rounded-xl shadow-xl border-border overflow-y-auto">
              <CategoryInputPanel
                selectedNode={selectedNode}
                onAddRootCategory={handleAddRootCategory}
                onAddSubCategory={handleAddSubCategory}
              />
            </div>
          </aside>

          <main className="flex-1 p-1 pl-3">
            <div className="h-full bg-card p-6 rounded-xl shadow-xl border-border overflow-y-auto">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-headline font-semibold text-foreground/90">Category Hierarchy</h2>
                <div className="flex items-center gap-2">
                  <Button onClick={() => setShowTree(!showTree)} variant="outline" size="sm">
                    {showTree ? <EyeOff className="mr-2 h-4 w-4" /> : <Eye className="mr-2 h-4 w-4" />}
                    {showTree ? 'Hide Tree' : 'Show Tree'}
                  </Button>
                  {categories.length > 0 && (
                    <Button onClick={handleClearAll} variant="destructive" size="sm">
                      <Trash2 className="mr-2 h-4 w-4" /> Clear All
                    </Button>
                  )}
                </div>
              </div>
              <Separator className="mb-6" />
              {showTree ? (
                <CategoryTree
                  nodes={categories}
                  selectedNodeId={selectedNodeId}
                  onSelectNode={handleSelectNode}
                  onUpdateNodeName={handleUpdateNodeName}
                  onDeleteNode={handleDeleteNode}
                />
              ) : (
                 <div className="flex flex-col items-center justify-center h-64 text-muted-foreground p-8 rounded-lg border border-dashed">
                    <Eye className="opacity-50 mb-4 h-12 w-12"/>
                    <p className="text-lg font-medium">Tree is hidden.</p>
                    <p className="text-sm">Click "Show Tree" to display the hierarchy.</p>
                </div>
              )}
            </div>
          </main>
        </div>
      </div>
    </>
  );
}

// Minimal loader component
const Loader2: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
  </svg>
);

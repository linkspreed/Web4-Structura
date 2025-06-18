'use client';
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Sparkles, PlusCircle, Loader2, Tag } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';
import type { CategoryNode } from '@/lib/types';
import { suggestSubcategories as suggestSubcategoriesFlow } from '@/ai/flows/suggest-subcategories';

interface CategoryInputPanelProps {
  selectedNode: CategoryNode | null;
  onAddRootCategory: (name: string) => void;
  onAddSubCategory: (parentId: string, name: string) => void;
}

const CategoryInputPanel: React.FC<CategoryInputPanelProps> = ({
  selectedNode,
  onAddRootCategory,
  onAddSubCategory,
}) => {
  const [rootCategoryName, setRootCategoryName] = useState('');
  const [subCategoryName, setSubCategoryName] = useState('');
  const [suggestionInput, setSuggestionInput] = useState('');
  const [suggestedSubcategories, setSuggestedSubcategories] = useState<string[]>([]);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (selectedNode) {
      setSuggestionInput(selectedNode.name);
    } else {
      setSuggestionInput(''); // Clear if no node selected
    }
    setSuggestedSubcategories([]); // Clear suggestions when selection changes
  }, [selectedNode]);

  const handleAddRoot = (e: React.FormEvent) => {
    e.preventDefault();
    if (rootCategoryName.trim()) {
      onAddRootCategory(rootCategoryName.trim());
      setRootCategoryName('');
      toast({ title: "Root Category Added", description: `"${rootCategoryName.trim()}" added.`});
    }
  };

  const handleAddSub = (e: React.FormEvent) => {
    e.preventDefault();
    if (subCategoryName.trim() && selectedNode) {
      onAddSubCategory(selectedNode.id, subCategoryName.trim());
      setSubCategoryName('');
      toast({ title: "Subcategory Added", description: `"${subCategoryName.trim()}" added to "${selectedNode.name}".`});
    } else if (!selectedNode) {
      toast({ title: "No Parent Selected", description: "Please select a parent category from the tree to add a subcategory.", variant: "destructive" });
    }
  };

  const handleSuggestSubcategories = async () => {
    const categoryToSuggestFor = selectedNode ? selectedNode.name : suggestionInput;
    if (!categoryToSuggestFor.trim()) {
      toast({ title: "Input Required", description: "Please enter a category name or select one from the tree to get suggestions.", variant: "destructive" });
      return;
    }
    setIsSuggesting(true);
    setSuggestedSubcategories([]);
    try {
      const result = await suggestSubcategoriesFlow({ mainCategory: categoryToSuggestFor.trim() });
      setSuggestedSubcategories(result.subcategories);
      if (result.subcategories.length === 0) {
        toast({ title: "No Suggestions", description: `AI couldn't find subcategories for "${categoryToSuggestFor.trim()}". Try a broader term.` });
      } else {
        toast({ title: "Suggestions Ready", description: `Found ${result.subcategories.length} suggestions for "${categoryToSuggestFor.trim()}".` });
      }
    } catch (error) {
      console.error('Error suggesting subcategories:', error);
      toast({ title: "Suggestion Error", description: "Could not fetch suggestions. Please try again.", variant: "destructive" });
    } finally {
      setIsSuggesting(false);
    }
  };

  const handleAddSuggested = (suggestedName: string) => {
    if (selectedNode) {
      onAddSubCategory(selectedNode.id, suggestedName);
      toast({ title: "Subcategory Added", description: `"${suggestedName}" added to "${selectedNode.name}".`});
    } else if (suggestionInput.trim()) {
      // If suggestions were for a non-existent root, first add root, then sub.
      // For simplicity, we'll prompt user to add the main category first.
      toast({ title: "Action Required", description: `Add "${suggestionInput.trim()}" as a root category first, then add "${suggestedName}" as its subcategory.`, variant: "default"});
    } else {
       toast({ title: "No Parent Selected", description: "Please select or create a parent category first.", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-6">
      <Card className="shadow-lg border-border rounded-xl">
        <CardHeader>
          <CardTitle className="text-xl font-headline text-gradient-primary">Add New Category</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleAddRoot} className="space-y-2">
            <Label htmlFor="rootCategoryName" className="font-semibold">Root Category Name</Label>
            <div className="flex gap-2">
              <Input
                id="rootCategoryName"
                type="text"
                value={rootCategoryName}
                onChange={(e) => setRootCategoryName(e.target.value)}
                placeholder="e.g., Fruits"
                className="focus:ring-primary"
              />
              <Button type="submit" className="bg-gradient-to-r from-purple-500 to-orange-500 text-white hover:from-purple-600 hover:to-orange-600 transition-all duration-300 shadow-md hover:shadow-lg">
                <PlusCircle className="mr-2 h-4 w-4" /> Add Root
              </Button>
            </div>
          </form>

          <form onSubmit={handleAddSub} className="space-y-2">
            <Label htmlFor="subCategoryName" className="font-semibold">
              Subcategory Name (for {selectedNode ? `"${selectedNode.name}"` : 'selected parent'})
            </Label>
            <div className="flex gap-2">
              <Input
                id="subCategoryName"
                type="text"
                value={subCategoryName}
                onChange={(e) => setSubCategoryName(e.target.value)}
                placeholder={selectedNode ? "e.g., Apple" : "Select parent first"}
                disabled={!selectedNode}
                className="focus:ring-primary"
              />
              <Button type="submit" disabled={!selectedNode} className="bg-accent text-accent-foreground hover:bg-accent/90 transition-all duration-300 shadow-md hover:shadow-lg">
                <PlusCircle className="mr-2 h-4 w-4" /> Add Sub
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card className="shadow-lg border-border rounded-xl">
        <CardHeader>
          <CardTitle className="text-xl font-headline text-gradient-primary">AI Subcategory Suggestions</CardTitle>
          <CardDescription>
            {selectedNode ? `Get suggestions for "${selectedNode.name}".` : "Enter a category name below to get suggestions for it as a new root category."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!selectedNode && (
             <div className="space-y-2">
                <Label htmlFor="suggestionInput" className="font-semibold">Category for Suggestions</Label>
                <Input
                    id="suggestionInput"
                    type="text"
                    value={suggestionInput}
                    onChange={(e) => setSuggestionInput(e.target.value)}
                    placeholder="e.g., Electronics"
                    className="focus:ring-primary"
                />
             </div>
          )}
          <Button onClick={handleSuggestSubcategories} disabled={isSuggesting || (!selectedNode && !suggestionInput.trim())} className="w-full bg-gradient-to-r from-purple-500 to-orange-500 text-white hover:from-purple-600 hover:to-orange-600 transition-all duration-300 shadow-md hover:shadow-lg">
            {isSuggesting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
            Get Suggestions
          </Button>

          {suggestedSubcategories.length > 0 && (
            <div className="mt-4 space-y-2">
              <h4 className="font-semibold">Suggested:</h4>
              <ScrollArea className="h-40 rounded-md border p-2 bg-background/50">
                <ul className="space-y-1">
                  {suggestedSubcategories.map((name, index) => (
                    <li key={index} className="flex items-center justify-between p-1.5 rounded hover:bg-muted animate-slideInUp" style={{ animationDelay: `${index * 75}ms`}}>
                      <span className="text-sm flex items-center"> <Tag size={14} className="mr-2 text-primary/70" /> {name}</span>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleAddSuggested(name)}
                        disabled={!selectedNode && !suggestionInput.trim()}
                        className="h-7 px-2 text-xs text-accent-foreground hover:bg-accent/80"
                        title={selectedNode ? `Add to ${selectedNode.name}` : (suggestionInput.trim() ? `Add (after creating '${suggestionInput.trim()}')` : 'Select parent first')}
                      >
                        <PlusCircle className="mr-1 h-3 w-3" /> Add
                      </Button>
                    </li>
                  ))}
                </ul>
              </ScrollArea>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default CategoryInputPanel;

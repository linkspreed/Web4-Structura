import React, { useRef } from 'react';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Download, Upload, ChevronDown, FileJson, FileText } from 'lucide-react';
import type { CategoryNode, ExportFormat } from '@/lib/types';
import { saveToFile, exportCategories } from '@/lib/file-utils';
import { useToast } from '@/hooks/use-toast';

interface FileControlsProps {
  categories: CategoryNode[];
  onLoadCategories: (categories: CategoryNode[]) => void;
}

const FileControls: React.FC<FileControlsProps> = ({ categories, onLoadCategories }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleSave = () => {
    if (categories.length === 0) {
      toast({ title: "Nothing to save", description: "Category structure is empty.", variant: "destructive" });
      return;
    }
    const { content, filename, contentType } = exportCategories(categories, 'json');
    saveToFile(content, filename.replace('_export_', '_backup_'), contentType);
    toast({ title: "Structure Saved", description: `Saved as ${filename.replace('_export_', '_backup_')}` });
  };

  const handleLoad = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const content = e.target?.result as string;
          const loadedCategories = JSON.parse(content) as CategoryNode[];
          // Basic validation
          if (Array.isArray(loadedCategories) && (loadedCategories.length === 0 || (loadedCategories[0] && loadedCategories[0].id && loadedCategories[0].name))) {
             onLoadCategories(loadedCategories);
             toast({ title: "Structure Loaded", description: `Loaded ${file.name} successfully.` });
          } else {
            throw new Error("Invalid file format.");
          }
        } catch (error) {
          console.error("Failed to load file:", error);
          toast({ title: "Load Error", description: "Failed to parse file. Ensure it's a valid Web4 Structura JSON file.", variant: "destructive" });
        }
      };
      reader.readAsText(file);
       // Reset file input to allow loading the same file again
      if (event.target) {
        event.target.value = "";
      }
    }
  };

  const triggerLoad = () => {
    fileInputRef.current?.click();
  };

  const handleExport = (format: ExportFormat) => {
    if (categories.length === 0) {
      toast({ title: "Nothing to export", description: "Category structure is empty.", variant: "destructive" });
      return;
    }
    const { content, filename, contentType } = exportCategories(categories, format);
    saveToFile(content, filename, contentType);
    toast({ title: "Export Successful", description: `Exported as ${filename}` });
  };

  return (
    <div className="flex items-center gap-2">
      <Button onClick={handleSave} variant="outline" className="bg-gradient-to-r from-purple-500 to-orange-500 text-white hover:from-purple-600 hover:to-orange-600 transition-all duration-300 shadow-md hover:shadow-lg">
        <Download className="mr-2 h-4 w-4" /> Save Backup
      </Button>
      <Button onClick={triggerLoad} variant="outline">
        <Upload className="mr-2 h-4 w-4" /> Load Backup
      </Button>
      <input type="file" ref={fileInputRef} onChange={handleLoad} accept=".json" style={{ display: 'none' }} />
      
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" className="bg-accent text-accent-foreground hover:bg-accent/90 transition-all duration-300 shadow-md hover:shadow-lg">
            Export As <ChevronDown className="ml-2 h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="bg-card border-border shadow-xl rounded-lg">
          <DropdownMenuItem onClick={() => handleExport('json')} className="hover:bg-muted cursor-pointer">
            <FileJson className="mr-2 h-4 w-4 text-primary" /> JSON
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => handleExport('txt')} className="hover:bg-muted cursor-pointer">
            <FileText className="mr-2 h-4 w-4 text-primary" /> TXT
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};

export default FileControls;

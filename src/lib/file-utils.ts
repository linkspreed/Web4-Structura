import type { CategoryNode, ExportFormat } from './types';

export function saveToFile(content: string, filename: string, contentType: string) {
  const a = document.createElement('a');
  const file = new Blob([content], { type: contentType });
  a.href = URL.createObjectURL(file);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}

function formatCategoryToTxt(node: CategoryNode, indent = 0): string {
  let result = '  '.repeat(indent) + '- ' + node.name + '\n';
  for (const child of node.children) {
    result += formatCategoryToTxt(child, indent + 1);
  }
  return result;
}

export function exportCategories(nodes: CategoryNode[], format: ExportFormat): { content: string; filename: string; contentType: string } {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  if (format === 'json') {
    return {
      content: JSON.stringify(nodes, null, 2),
      filename: `web4_structura_export_${timestamp}.json`,
      contentType: 'application/json;charset=utf-8;',
    };
  } else { // txt
    const txtContent = nodes.map(node => formatCategoryToTxt(node)).join('\n');
    return {
      content: txtContent,
      filename: `web4_structura_export_${timestamp}.txt`,
      contentType: 'text/plain;charset=utf-8;',
    };
  }
}

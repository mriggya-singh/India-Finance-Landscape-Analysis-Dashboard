import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(value: number, type: 'cr' | 'lcr' | 'bn' | 'mn' = 'cr') {
  if (value === undefined || value === null) return '-';
  
  const formatter = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 1,
    minimumFractionDigits: 0,
  });

  const formatted = formatter.format(value);
  
  switch(type) {
    case 'cr': return `₹${formatted} Cr`;
    case 'lcr': return `₹${formatted} L Cr`;
    case 'bn': return `${formatted} Bn`;
    case 'mn': return `${formatted} Mn`;
    default: return `₹${formatted}`;
  }
}

export function formatPercent(value: number) {
  if (value === undefined || value === null) return '-';
  return `${value.toFixed(1)}%`;
}

export function exportToCSV<T extends Record<string, any>>(data: T[], filename: string) {
  if (!data || !data.length) return;
  
  const headers = Object.keys(data[0]);
  const csvRows = [
    headers.join(','), // Header row
    ...data.map(row => 
      headers.map(fieldName => {
        let val = row[fieldName];
        if (val === null || val === undefined) val = '';
        // Escape quotes and wrap in quotes if contains comma
        const stringVal = String(val).replace(/"/g, '""');
        return stringVal.includes(',') ? `"${stringVal}"` : stringVal;
      }).join(',')
    )
  ];
  
  const csvString = csvRows.join('\n');
  const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${filename}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
}

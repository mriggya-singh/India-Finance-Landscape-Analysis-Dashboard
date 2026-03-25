import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(value: number, type: 'cr' | 'lcr' | 'bn' | 'mn' | 'cr_mn' | 'cr_bn' | 'none' = 'cr') {
  if (value === undefined || value === null) return '-';
  
  const fmt = (v: number, digits = 1) => new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: digits,
    minimumFractionDigits: 0,
  }).format(v);

  switch(type) {
    case 'cr':     return `₹${fmt(value)} Cr`;
    case 'lcr':    return `₹${fmt(value)} L Cr`;
    case 'bn':     return `${fmt(value)} Bn`;
    case 'mn':     return `${fmt(value)} Mn`;
    // Mn → Cr: 1 Crore = 10 Million, so divide by 10
    case 'cr_mn':  return `${fmt(value / 10, 2)} Cr`;
    // Bn → Cr: 1 Billion = 100 Crore, so multiply by 100
    case 'cr_bn':  return `${fmt(value * 100, 0)} Cr`;
    default:       return `₹${fmt(value)}`;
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

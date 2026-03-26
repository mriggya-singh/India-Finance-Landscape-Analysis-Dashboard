import * as React from "react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { Download, ChevronsUpDown, Search } from "lucide-react";
import { exportToCSV } from "@/lib/utils";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";

// CARD
export function Card({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("glass-panel rounded-2xl overflow-hidden bg-card border border-border shadow-sm", className)} {...props}>
      {children}
    </div>
  );
}

export function CardHeader({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("px-6 py-5 border-b border-border/50", className)} {...props}>
      {children}
    </div>
  );
}

export function CardTitle({ className, children, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3 className={cn("text-lg font-display font-semibold text-foreground", className)} {...props}>
      {children}
    </h3>
  );
}

export function CardContent({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("p-6", className)} {...props}>
      {children}
    </div>
  );
}

// BADGE
export function Badge({ 
  className, variant = 'default', children, ...props 
}: React.HTMLAttributes<HTMLSpanElement> & { variant?: 'default' | 'success' | 'warning' | 'danger' | 'outline' }) {
  const variants = {
    default: "bg-primary/10 text-primary border-primary/20",
    success: "bg-success/10 text-success border-success/20",
    warning: "bg-warning/10 text-warning border-warning/20",
    danger: "bg-danger/10 text-danger border-danger/20",
    outline: "bg-transparent text-muted-foreground border-border"
  };
  
  return (
    <span className={cn("px-2.5 py-0.5 rounded-full text-xs font-medium border", variants[variant], className)} {...props}>
      {children}
    </span>
  );
}

// SOURCE BADGE (E/A)
export function SourceBadge({ src, className }: { src: string, className?: string }) {
  if (src === 'A') {
    return <span className={cn("inline-flex items-center justify-center px-1.5 h-5 rounded-full bg-navy text-white text-[10px] font-bold border border-navy shadow-sm", className)}>A</span>;
  }
  return <span className={cn("inline-flex items-center justify-center px-1.5 h-5 rounded-full bg-warning text-navy text-[10px] font-bold border border-warning shadow-sm", className)}>E</span>;
}

// BUTTON
export const Button = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'sm' | 'default' | 'lg', size?: 'default' | 'sm' | 'lg' | 'icon' }>(
  ({ className, variant = 'primary', size = 'default', ...props }, ref) => {
    const variants = {
      primary: "bg-primary hover:bg-primary/90 text-white shadow-sm",
      secondary: "bg-secondary hover:bg-secondary/90 text-secondary-foreground shadow-sm",
      outline: "bg-transparent border border-border hover:bg-muted text-foreground",
      ghost: "bg-transparent hover:bg-muted text-muted-foreground hover:text-foreground",
      default: "bg-primary hover:bg-primary/90 text-white shadow-sm",
      sm: "bg-primary hover:bg-primary/90 text-white shadow-sm",
      lg: "bg-primary hover:bg-primary/90 text-white shadow-sm",
    };

    const sizes = {
      default: "h-10 px-4 py-2",
      sm: "h-9 rounded-md px-3",
      lg: "h-11 rounded-md px-8",
      icon: "h-10 w-10",
    };

    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center rounded-xl font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 disabled:pointer-events-none ring-offset-background",
          variants[variant as keyof typeof variants] || variants.primary,
          sizes[size as keyof typeof sizes] || sizes.default,
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

// PILL FILTER
export function FilterPills({ 
  options, value, onChange 
}: { 
  options: string[], value: string, onChange: (val: string) => void 
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map(opt => (
        <button
          key={opt}
          onClick={() => onChange(opt)}
          className={cn(
            "px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200 border",
            value === opt 
              ? "bg-navy text-white border-navy shadow-sm" 
              : "bg-card text-muted-foreground border-border hover:bg-muted hover:text-foreground"
          )}
        >
          {opt}
        </button>
      ))}
    </div>
  );
}

// DATA TABLE
export interface ColumnDef<T> {
  header: string;
  accessorKey?: keyof T;
  cell?: (row: T) => React.ReactNode;
  className?: string;
  sortable?: boolean;
}

export function DataTable<T extends Record<string, any>>({ 
  columns, data, filename = "export", className, headerActions 
}: { 
  columns: ColumnDef<T>[], data: T[], filename?: string, className?: string, headerActions?: React.ReactNode
}) {
  const [query, setQuery] = React.useState("");

  const firstKey = columns[0]?.accessorKey;
  const searchLabel = columns[0]?.header ?? "Search";

  const filtered = React.useMemo(() => {
    if (!query.trim() || !firstKey) return data;
    const q = query.toLowerCase();
    return data.filter(row => {
      const val = row[firstKey as keyof T];
      return String(val ?? "").toLowerCase().includes(q);
    });
  }, [data, query, firstKey]);

  return (
    <div className={cn("w-full space-y-3", className)}>
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-shrink-0 w-52">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder={`Search by ${searchLabel}…`}
            className="w-full h-9 pl-8 pr-3 text-sm rounded-full border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
          />
        </div>
        {headerActions && <div className="flex-1 min-w-0">{headerActions}</div>}
        <Button variant="outline" size="sm" onClick={() => exportToCSV(data, filename)} className="text-xs shrink-0 ml-auto">
          <Download className="w-3.5 h-3.5 mr-2" />
          CSV
        </Button>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            {columns.map((col, i) => (
              <TableHead key={i} className={cn("font-semibold tracking-wider", col.className)}>
                <div className="flex items-center gap-1">
                  {col.header}
                  <ChevronsUpDown className="w-3 h-3 opacity-50" />
                </div>
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {filtered.length === 0 ? (
            <TableRow>
              <TableCell colSpan={columns.length} className="py-8 text-center text-muted-foreground">
                {query ? `No results for "${query}"` : "No data available"}
              </TableCell>
            </TableRow>
          ) : (
            filtered.map((row, i) => (
              <TableRow key={i}>
                {columns.map((col, j) => (
                  <TableCell key={j} className={cn("whitespace-nowrap", col.className)}>
                    {col.cell ? col.cell(row) : (row[col.accessorKey as keyof T] as React.ReactNode)}
                  </TableCell>
                ))}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}

// PAGE HEADER
export function PageHeader({ title, description, actions }: { title: string, description?: string, actions?: React.ReactNode }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8"
    >
      <div>
        <h1 className="text-3xl font-display font-semibold text-navy">
          {title}
        </h1>
        {description && <p className="text-muted-foreground mt-1">{description}</p>}
      </div>
      {actions && <div className="flex items-center gap-3">{actions}</div>}
    </motion.div>
  );
}

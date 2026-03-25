import * as React from "react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { Download } from "lucide-react";
import { exportToCSV } from "@/lib/utils";

// CARD
export function Card({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("glass-panel rounded-2xl overflow-hidden", className)} {...props}>
      {children}
    </div>
  );
}

export function CardHeader({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("px-6 py-5 border-b border-white/5", className)} {...props}>
      {children}
    </div>
  );
}

export function CardTitle({ className, children, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3 className={cn("text-lg font-display font-semibold text-white", className)} {...props}>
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
    default: "bg-primary/20 text-primary-foreground border-primary/30",
    success: "bg-success/20 text-green-400 border-success/30",
    warning: "bg-warning/20 text-amber-400 border-warning/30",
    danger: "bg-danger/20 text-red-400 border-danger/30",
    outline: "bg-transparent text-muted-foreground border-white/10"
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
    return <span className={cn("inline-flex items-center justify-center w-5 h-5 rounded bg-muted/50 text-white text-[10px] font-bold border border-white/10", className)}>A</span>;
  }
  return <span className={cn("inline-flex items-center justify-center w-5 h-5 rounded bg-warning/20 text-amber-400 text-[10px] font-bold border border-warning/30", className)}>E</span>;
}

// BUTTON
export const Button = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'outline' | 'ghost' }>(
  ({ className, variant = 'primary', ...props }, ref) => {
    const variants = {
      primary: "bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/20",
      secondary: "bg-secondary hover:bg-secondary/90 text-white shadow-lg shadow-secondary/20",
      outline: "bg-transparent border border-white/10 hover:bg-white/5 text-white",
      ghost: "bg-transparent hover:bg-white/5 text-muted-foreground hover:text-white"
    };

    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center rounded-xl px-4 py-2 font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary/50 disabled:opacity-50 disabled:pointer-events-none active:scale-95",
          variants[variant],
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
              ? "bg-primary text-white border-primary shadow-lg shadow-primary/20" 
              : "bg-card/50 text-muted-foreground border-white/5 hover:bg-white/5 hover:text-white"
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
}

export function DataTable<T extends Record<string, any>>({ 
  columns, data, filename = "export", className 
}: { 
  columns: ColumnDef<T>[], data: T[], filename?: string, className?: string 
}) {
  return (
    <div className={cn("w-full space-y-4", className)}>
      <div className="flex justify-end">
        <Button variant="outline" size="sm" onClick={() => exportToCSV(data, filename)} className="h-8 text-xs">
          <Download className="w-3.5 h-3.5 mr-2" />
          CSV
        </Button>
      </div>
      <div className="w-full overflow-x-auto rounded-xl border border-white/5 bg-card/30">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-muted-foreground uppercase bg-white/[0.02] border-b border-white/5">
            <tr>
              {columns.map((col, i) => (
                <th key={i} className={cn("px-6 py-4 font-semibold tracking-wider", col.className)}>
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-6 py-8 text-center text-muted-foreground">
                  No data available
                </td>
              </tr>
            ) : (
              data.map((row, i) => (
                <tr key={i} className="hover:bg-white/[0.02] transition-colors">
                  {columns.map((col, j) => (
                    <td key={j} className={cn("px-6 py-4 whitespace-nowrap", col.className)}>
                      {col.cell ? col.cell(row) : (row[col.accessorKey as keyof T] as React.ReactNode)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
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
        <h1 className="text-3xl font-display font-bold text-white bg-clip-text text-transparent bg-gradient-to-r from-white to-white/60">
          {title}
        </h1>
        {description && <p className="text-muted-foreground mt-1">{description}</p>}
      </div>
      {actions && <div className="flex items-center gap-3">{actions}</div>}
    </motion.div>
  );
}

import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

export const Breadcrumbs: React.FC<{ items: BreadcrumbItem[] }> = ({ items }) => {
  return (
    <nav aria-label="Breadcrumb" className="flex items-center flex-wrap gap-1.5 text-sm text-charcoal/70 mb-4">
      <Link to="/" className="inline-flex items-center gap-1 hover:text-forest-600 transition-colors">
        <Home className="h-3.5 w-3.5" />
        <span>Home</span>
      </Link>
      {items.map((item, idx) => (
        <React.Fragment key={idx}>
          <ChevronRight className="h-3.5 w-3.5 text-charcoal/40 shrink-0" />
          {item.to && idx < items.length - 1 ? (
            <Link to={item.to} className="hover:text-forest-600 transition-colors font-medium">
              {item.label}
            </Link>
          ) : (
            <span className="text-forest-700 font-semibold">{item.label}</span>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
};


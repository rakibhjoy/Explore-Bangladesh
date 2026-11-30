import React from 'react';
import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export const NotFoundPage: React.FC = () => {
  useDocumentTitle('Page Not Found');
  return (
    <div className="container mx-auto px-4 py-24 text-center space-y-5">
      <Compass className="h-14 w-14 text-warmOrange mx-auto" />
      <h1 className="font-display font-extrabold text-4xl text-forest-700">404 — Destination Not Found</h1>
      <p className="text-charcoal/70 max-w-md mx-auto">
        The route you followed doesn't exist yet on our map. Let's get you back to exploring Bangladesh.
      </p>
      <div className="flex justify-center gap-3">
        <Link to="/" className="rounded-xl bg-forest-700 text-white font-bold px-5 py-3 text-sm">
          Back to Home
        </Link>
        <Link to="/map" className="rounded-xl border border-forest-200 bg-white text-forest-700 font-bold px-5 py-3 text-sm">
          Open Interactive Map
        </Link>
      </div>
    </div>
  );
};


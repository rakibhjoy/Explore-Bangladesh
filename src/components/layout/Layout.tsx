import React from 'react';
import { Outlet, ScrollRestoration } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { MobileNavigation } from './MobileNavigation';

export const Layout: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-offwhite text-charcoal">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <MobileNavigation />
      <ScrollRestoration />
    </div>
  );
};


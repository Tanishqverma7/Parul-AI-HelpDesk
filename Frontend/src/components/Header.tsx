'use client';

import { Button } from '@/components/ui/button';
import { ThemeToggle } from './ThemeToggle';
import { Shield, Menu, X } from 'lucide-react';
import { useState } from 'react';

interface HeaderProps {
  onAdminClick: () => void;
  isAdmin: boolean;
  onLogout?: () => void;
}

export function Header({ onAdminClick, isAdmin, onLogout }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <img
            src="/logo.png"
            alt="Parul University Helpdesk"
            className="w-10 h-10 rounded-xl shadow-lg object-contain"
          />
          <div>
            <h1 className="text-lg font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Parul University Helpdesk
            </h1>
            <p className="text-xs text-muted-foreground hidden sm:block">AI-Powered student Support</p>
          </div>
        </div>

        {/* Desktop Actions */}
        <div className="hidden sm:flex items-center gap-2">
          <ThemeToggle />
          {isAdmin ? (
            <Button variant="outline" onClick={onLogout}>
              <Shield className="w-4 h-4 mr-2" />
              Exit Admin
            </Button>
          ) : (
            <Button variant="outline" onClick={onAdminClick}>
              <Shield className="w-4 h-4 mr-2" />
              Admin
            </Button>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <div className="sm:hidden flex items-center gap-2">
          <ThemeToggle />
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="sm:hidden border-t bg-background p-4 animate-in slide-in-from-top-2 duration-200">
          <div className="flex flex-col gap-2">
            {isAdmin ? (
              <Button variant="outline" onClick={onLogout} className="w-full justify-start">
                <Shield className="w-4 h-4 mr-2" />
                Exit Admin Mode
              </Button>
            ) : (
              <Button variant="outline" onClick={onAdminClick} className="w-full justify-start">
                <Shield className="w-4 h-4 mr-2" />
                Admin Panel
              </Button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

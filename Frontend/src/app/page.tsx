'use client';

import { useState, useEffect } from 'react';
import { Header } from '@/components/Header';
import { ChatInterface } from '@/components/chat/ChatInterface';
import { AdminLogin } from '@/components/admin/AdminLogin';
import { AdminDashboard } from '@/components/admin/AdminDashboard';

export default function Home() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [token, setToken] = useState<string | null>(null);

  // Check for existing token on mount
  useEffect(() => {
    const savedToken = localStorage.getItem('adminToken');
    if (savedToken) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setToken(savedToken);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsAdmin(true);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLogin = (newToken: string) => {
    setToken(newToken);
    setIsAdmin(true);
    setShowLogin(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    setToken(null);
    setIsAdmin(false);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header
        onAdminClick={() => setShowLogin(true)}
        isAdmin={isAdmin}
        onLogout={handleLogout}
      />

      <main className="flex-1 flex flex-col">
        {isAdmin && token ? (
          <AdminDashboard token={token} onLogout={handleLogout} />
        ) : (
          <ChatInterface className="flex-1" />
        )}
      </main>

      {/* Admin Login Modal */}
      <AdminLogin
        open={showLogin}
        onOpenChange={setShowLogin}
        onLogin={handleLogin}
      />
	{/* Footer */}
{!isAdmin && (
  <footer className="border-t py-4 h-12">
    {/* Empty - keeps spacing */}
  </footer>
)}

      
    </div>
  );
}

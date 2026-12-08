import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import FloatingAssistant from '../FloatingAssistant';
import { useAuth } from '../../context/AuthContext';

export default function DashboardLayout() {
  const { user, business } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [pendingPrompt, setPendingPrompt] = useState('');

  const openAssistant = (promptText = '') => {
    if (typeof promptText === 'string' && promptText.trim()) {
      setPendingPrompt(promptText.trim());
    }
    setAssistantOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F5F7] text-slate-900">
      {/* Mobile slide-over navigation drawer */}
      <Sidebar
        collapsed={false}
        setCollapsed={() => {}}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        business={business}
        user={user}
        mobileOnly
      />

      <TopBar
        onOpenMobileMenu={() => setMobileOpen(true)}
        onOpenAssistant={() => openAssistant()}
      />

      <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-[1440px] w-full mx-auto">
        <Outlet context={{ openAssistant }} />
      </main>

      <FloatingAssistant
        open={assistantOpen}
        setOpen={setAssistantOpen}
        pendingPrompt={pendingPrompt}
        onClearPendingPrompt={() => setPendingPrompt('')}
      />
    </div>
  );
}

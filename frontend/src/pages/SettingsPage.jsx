import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Settings,
  Cpu,
  RotateCcw,
  Download,
  LogOut,
  Save,
  ShieldCheck,
  Loader2,
} from 'lucide-react';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';
import Badge from '../components/common/Badge';
import { downloadMarketingPdfReport } from '../utils/pdfReport';

export default function SettingsPage() {
  const { user, setUser, aiHealth, resetDemo, logout, addToast } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || '');
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const handleSaveAccount = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await apiRequest('/api/business/account', {
        method: 'PUT',
        body: JSON.stringify({ name }),
      });
      setUser(res.user);
      addToast('Account settings updated.');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleResetDemo = async () => {
    setResetting(true);
    try {
      await resetDemo();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setResetting(false);
    }
  };

  const handleDownloadPdf = async () => {
    setDownloading(true);
    try {
      const report = await apiRequest('/api/report/summary');
      downloadMarketingPdfReport(report);
      addToast('Full PDF Marketing Report downloaded.');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
        <p className="text-sm text-slate-500 mt-1">
          Manage your account, AI engine status, executive exports, and demo workspace.
        </p>
      </div>

      {/* Account Settings */}
      <form
        onSubmit={handleSaveAccount}
        className="bg-white rounded-2xl p-6 border border-slate-200 shadow-soft space-y-4"
      >
        <div className="flex items-center gap-2">
          <Settings className="w-5 h-5 text-indigo-600" />
          <h2 className="text-base font-bold text-slate-900">Account Preferences</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email</label>
            <input
              type="email"
              disabled
              value={user?.email || ''}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 bg-slate-50 text-slate-500"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2.5 rounded-xl brand-gradient text-white text-sm font-semibold flex items-center gap-2"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Save Account
        </button>
      </form>

      {/* AI Engine Status */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-soft space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Cpu className="w-5 h-5 text-violet-600" />
            <h2 className="text-base font-bold text-slate-900">AI Engine Configuration</h2>
          </div>
          <Badge variant={aiHealth.gemini_configured ? 'emerald' : 'amber'}>
            {aiHealth.gemini_configured ? 'Google Gemini API Active' : 'Fallback Demo AI Engine'}
          </Badge>
        </div>
        <p className="text-xs text-slate-600 leading-relaxed">
          {aiHealth.gemini_configured
            ? 'Google Gemini API key is configured securely on the Flask backend. Live AI generations are routed through Gemini.'
            : 'GEMINI_API_KEY is not set on the server. MarketMate AI is running its dynamic, context-aware Fallback AI Engine so every feature works seamlessly without exposing keys in the browser.'}
        </p>
        <div className="flex items-center gap-2 text-xs text-slate-500 pt-1">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          API keys are never exposed in frontend code.
        </div>
      </div>

      {/* Reports & Demo Mode Controls */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-soft space-y-4">
        <h2 className="text-base font-bold text-slate-900">Reports & Workspace Actions</h2>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleDownloadPdf}
            disabled={downloading}
            className="px-4 py-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-sm font-semibold flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            {downloading ? 'Generating PDF...' : 'Download Full PDF Marketing Report'}
          </button>

          {user?.is_demo ? (
            <button
              onClick={handleResetDemo}
              disabled={resetting}
              className="px-4 py-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 text-sm font-semibold flex items-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              {resetting ? 'Resetting...' : 'Reset Demo Data'}
            </button>
          ) : null}

          <button
            onClick={() => {
              logout();
              navigate('/');
            }}
            className="px-4 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-sm font-semibold flex items-center gap-2"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}

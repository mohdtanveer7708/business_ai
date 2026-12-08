import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Zap,
  Sparkles,
  ArrowRight,
  Play,
  Megaphone,
  BarChart3,
  Tag,
  Users,
  Lightbulb,
  Calendar,
  CheckCircle2,
  XCircle,
  Minus,
  Layers,
  ShieldCheck,
  TrendingUp,
  Globe,
  Bot,
  Loader2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LandingPage() {
  const navigate = useNavigate();
  const { user, launchDemo, addToast } = useAuth();
  const [demoLoading, setDemoLoading] = useState(false);

  const handleExploreDemo = async () => {
    setDemoLoading(true);
    try {
      await launchDemo();
      navigate('/overview');
    } catch (err) {
      addToast(err.message || 'Could not start demo mode.', 'error');
    } finally {
      setDemoLoading(false);
    }
  };

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Top Nav */}
      <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-md border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <button
            onClick={() => scrollTo('hero')}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="w-9 h-9 rounded-xl brand-gradient flex items-center justify-center shadow-glow">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-bold text-lg tracking-tight text-slate-900">MarketMate AI</span>
              <span className="hidden sm:inline-block ml-2 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100">
                SaaS Platform
              </span>
            </div>
          </button>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <button onClick={() => scrollTo('problem')} className="hover:text-indigo-600 transition-colors">
              Problem & Solution
            </button>
            <button onClick={() => scrollTo('features')} className="hover:text-indigo-600 transition-colors">
              Features
            </button>
            <button onClick={() => scrollTo('how-it-works')} className="hover:text-indigo-600 transition-colors">
              How It Works
            </button>
            <button onClick={() => scrollTo('comparison')} className="hover:text-indigo-600 transition-colors">
              Comparison
            </button>
            <button onClick={() => scrollTo('pricing')} className="hover:text-indigo-600 transition-colors">
              Pricing
            </button>
          </nav>

          <div className="flex items-center gap-2.5">
            {user ? (
              <button
                onClick={() => navigate('/overview')}
                className="px-4 py-2 rounded-xl brand-gradient text-white text-sm font-semibold shadow-glow hover:opacity-95 transition-opacity flex items-center gap-1.5"
              >
                Open Dashboard <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <>
                <button
                  onClick={() => navigate('/auth?mode=login')}
                  className="px-3.5 py-2 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
                >
                  Log In
                </button>
                <button
                  onClick={() => navigate('/auth?mode=register')}
                  className="px-4 py-2 rounded-xl brand-gradient text-white text-sm font-semibold shadow-glow hover:opacity-95 transition-opacity"
                >
                  Get Started
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section
        id="hero"
        className="relative overflow-hidden bg-navy-950 text-white pt-16 pb-24 sm:pt-24 sm:pb-32"
      >
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-32 -left-24 w-96 h-96 bg-indigo-600/25 rounded-full blur-3xl" />
          <div className="absolute top-12 right-0 w-[28rem] h-[28rem] bg-violet-600/20 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-sky-500/15 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-indigo-200 text-xs font-semibold mb-6 backdrop-blur-md"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-300" />
            Built for Local Shops, Cafes, Restaurants, Startups & Home Businesses
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08 }}
            className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.12] max-w-4xl mx-auto"
          >
            Grow Your Business. Market Smarter.{' '}
            <span className="bg-gradient-to-r from-indigo-300 via-violet-300 to-sky-300 bg-clip-text text-transparent">
              Powered by AI.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.16 }}
            className="mt-6 text-base sm:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed"
          >
            Your personal AI marketing team — helping small businesses create, plan, analyse and grow
            without expensive marketing agencies.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.24 }}
            className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <button
              onClick={() => navigate('/auth?mode=register')}
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl brand-gradient text-white font-semibold text-base shadow-glow hover:opacity-95 transition-all flex items-center justify-center gap-2"
            >
              Get Started <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={handleExploreDemo}
              disabled={demoLoading}
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-semibold text-base backdrop-blur-md transition-all flex items-center justify-center gap-2"
            >
              {demoLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Play className="w-4 h-4 fill-current" />
              )}
              Explore Live Demo
            </button>
          </motion.div>

          {/* Hero Dashboard Preview Cards */}
          <div className="mt-14 grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-4xl mx-auto text-left">
            {[
              {
                label: 'Multi-Language Content',
                val: 'English • Hindi • Kannada • Hinglish',
                desc: 'Platform-ready captions, hashtags & festival ads in seconds.',
              },
              {
                label: 'Profit-Protected Offers',
                val: 'Margin-Aware Discounts',
                desc: 'Never lose money on promos—AI computes safe discount ceilings.',
              },
              {
                label: 'Instant Demo Mode',
                val: 'Zero-Setup Walkthrough',
                desc: 'Explore real campaigns, Recharts analytics & PDF reports right away.',
              },
            ].map((card) => (
              <div
                key={card.label}
                className="p-5 rounded-2xl glass-dark border border-white/10 shadow-xl"
              >
                <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-300">
                  {card.label}
                </p>
                <p className="text-base font-bold text-white mt-1">{card.val}</p>
                <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">{card.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Problem & Solution */}
      <section id="problem" className="py-16 sm:py-20 bg-slate-50 border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-3xl p-8 border border-rose-100 shadow-soft">
            <span className="text-xs font-bold uppercase tracking-wider text-rose-600 bg-rose-50 px-3 py-1 rounded-full">
              The Problem
            </span>
            <h2 className="text-2xl font-bold text-slate-900 mt-4">
              Small businesses are priced out of modern marketing
            </h2>
            <ul className="mt-5 space-y-3 text-sm text-slate-600">
              <li className="flex items-start gap-2.5">
                <XCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                Marketing agencies charge ₹20,000–₹80,000/month—far beyond local shop or cafe budgets.
              </li>
              <li className="flex items-start gap-2.5">
                <XCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                Owners struggle to write regional captions, plan festival promotions, and track what works.
              </li>
              <li className="flex items-start gap-2.5">
                <XCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                Blind discounting erodes thin product margins instead of building profitable repeat customers.
              </li>
            </ul>
          </div>

          <div className="bg-navy-900 text-white rounded-3xl p-8 border border-indigo-500/30 shadow-xl">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-300 bg-indigo-500/20 px-3 py-1 rounded-full">
              Our Solution
            </span>
            <h2 className="text-2xl font-bold mt-4">
              MarketMate AI: A full-stack AI marketing department in one workspace
            </h2>
            <ul className="mt-5 space-y-3 text-sm text-slate-300">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                Generates culturally relevant campaigns, captions, and festival promos in 4 languages.
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                Calculates profit-safe offers, customer segment estimates, and AI readiness scores (0–100).
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                Turns real campaign metrics into visual Recharts analytics, actionable recommendations & PDF reports.
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Key Features */}
      <section id="features" className="py-16 sm:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
              Platform Capabilities
            </span>
            <h2 className="text-3xl font-extrabold text-slate-900 mt-2">
              Everything a small business needs to market like a pro
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: Sparkles,
                title: 'AI Content Studio',
                desc: 'Create captions, ad copy, CTAs, and hashtags across Instagram, Facebook, WhatsApp & LinkedIn in English, Hindi, Kannada & Hinglish.',
              },
              {
                icon: Megaphone,
                title: 'AI Campaign Planner',
                desc: 'Enter your product, budget, and duration to get strategy, posting schedules, budget splits, and measurable KPIs.',
              },
              {
                icon: Tag,
                title: 'Smart Offers & Margins',
                desc: 'Generate % discounts, BOGO, Festival, and Loyalty offers that protect your unit profit margin automatically.',
              },
              {
                icon: Users,
                title: 'Customer Insights',
                desc: 'Understand estimated buyer segments (Students, Working Professionals, Families, Repeat Buyers) and platform habits.',
              },
              {
                icon: BarChart3,
                title: 'Interactive Analytics',
                desc: 'Track reach, engagement rate, conversions, platform splits, and campaign comparisons with filterable Recharts graphs.',
              },
              {
                icon: Lightbulb,
                title: 'AI Recommendations & Score',
                desc: 'Get prioritized growth recommendations, a 0–100 Marketing Readiness Score, Festival Calendar, Competitor Matrix & Chatbot.',
              },
            ].map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="p-6 rounded-2xl bg-slate-50/80 border border-slate-200/80 hover:border-indigo-300 hover:bg-white hover:shadow-md transition-all"
                >
                  <div className="w-11 h-11 rounded-xl brand-gradient text-white flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">{f.title}</h3>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-16 sm:py-20 bg-slate-50 border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
              How It Works
            </span>
            <h2 className="text-3xl font-extrabold text-slate-900 mt-2">
              From business profile to high-converting campaigns in 4 steps
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { step: '01', title: 'Onboard Business', desc: 'Add your business category, location, products, and profit margins.' },
              { step: '02', title: 'Generate Content & Offers', desc: 'Produce localized posts and profit-safe promotions tailored to your audience.' },
              { step: '03', title: 'Launch Planned Campaigns', desc: 'Follow AI schedules, budget allocations, and Indian festival windows.' },
              { step: '04', title: 'Track & Optimize', desc: 'Monitor analytics, apply AI recommendations, and export executive PDF reports.' },
            ].map((s) => (
              <div key={s.step} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-soft">
                <span className="text-xs font-extrabold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-lg">
                  STEP {s.step}
                </span>
                <h3 className="text-base font-bold text-slate-900 mt-4">{s.title}</h3>
                <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Competitor Comparison Table */}
      <section id="comparison" className="py-16 sm:py-24 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
              Why MarketMate AI
            </span>
            <h2 className="text-3xl font-extrabold text-slate-900 mt-2">
              MarketMate AI vs Manual Marketing vs Agencies
            </h2>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 shadow-soft">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="bg-navy-900 text-white text-sm">
                  <th className="py-4 px-5 font-semibold">Capability</th>
                  <th className="py-4 px-5 font-semibold bg-indigo-600">MarketMate AI</th>
                  <th className="py-4 px-5 font-semibold">Manual Marketing</th>
                  <th className="py-4 px-5 font-semibold">Traditional Agency</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {[
                  ['Monthly Cost', 'Affordable SaaS (₹0–₹999/mo)', 'Free (high owner time)', '₹25,000–₹80,000+/mo'],
                  ['Turnaround Speed', 'Instant (seconds)', 'Hours per post', '3–7 business days'],
                  ['Regional Languages (HI/KN/Hinglish)', 'Built-in 4 languages', 'Manual effort', 'Extra retainer fee'],
                  ['Margin-Safe Offer Math', 'Automated unit profit guardrails', 'Guesswork', 'Rarely tied to COGS'],
                  ['Festival & Local Readiness', 'Indian Festival Calendar built-in', 'Ad-hoc', 'Generic templates'],
                  ['Live Analytics & PDF Reports', 'Real-time dashboards & 1-click PDF', 'Scattered spreadsheets', 'Monthly static slides'],
                ].map(([cap, mm, man, ag]) => (
                  <tr key={cap} className="hover:bg-slate-50">
                    <td className="py-3.5 px-5 font-semibold text-slate-900">{cap}</td>
                    <td className="py-3.5 px-5 font-semibold text-indigo-700 bg-indigo-50/40">{mm}</td>
                    <td className="py-3.5 px-5 text-slate-600">{man}</td>
                    <td className="py-3.5 px-5 text-slate-600">{ag}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Tech Stack, Business Benefits, Pricing & Future Scope */}
      <section id="pricing" className="py-16 sm:py-20 bg-slate-50 border-t border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-16">
          {/* Business Benefits + Tech Stack */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-soft">
              <div className="flex items-center gap-2 text-indigo-600 font-semibold text-xs uppercase tracking-wider">
                <TrendingUp className="w-4 h-4" /> Business Benefits
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mt-2">Measurable impact for SMBs</h3>
              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                {[
                  ['Save 10+ hrs/week', 'Automate caption writing, hashtags & campaign calendars.'],
                  ['90% Lower Cost', 'Agency-grade strategy at micro-business friendly pricing.'],
                  ['Protect Profit Margins', 'Smart offer math prevents unprofitable discounting.'],
                  ['Hyper-Local Reach', 'Target neighborhood students, families & professionals.'],
                ].map(([t, d]) => (
                  <div key={t} className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                    <p className="font-bold text-slate-900">{t}</p>
                    <p className="text-xs text-slate-600 mt-1">{d}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-soft">
              <div className="flex items-center gap-2 text-indigo-600 font-semibold text-xs uppercase tracking-wider">
                <Layers className="w-4 h-4" /> Technology Stack
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mt-2">Modern full-stack architecture</h3>
              <div className="mt-5 flex flex-wrap gap-2.5">
                {[
                  'React.js + Vite',
                  'Tailwind CSS',
                  'Framer Motion',
                  'Recharts Analytics',
                  'Python Flask REST API',
                  'SQLite Persistent DB',
                  'Google Gemini API',
                  'Context-Aware Fallback AI',
                  'jsPDF Report Engine',
                ].map((tech) => (
                  <span
                    key={tech}
                    className="px-3.5 py-2 rounded-xl bg-indigo-50 text-indigo-700 text-xs font-semibold border border-indigo-100"
                  >
                    {tech}
                  </span>
                ))}
              </div>
              <div className="mt-6 p-4 rounded-xl bg-navy-900 text-slate-200 text-xs leading-relaxed">
                <strong className="text-white">Future Scope:</strong> Direct Meta/WhatsApp Cloud API
                auto-publishing, Razorpay/UPI coupon redemption tracking, voice-to-campaign in 10+ Indian
                languages, and hyperlocal Google Business Profile sync.
              </div>
            </div>
          </div>

          {/* Pricing Model */}
          <div>
            <div className="text-center max-w-xl mx-auto mb-10">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                Pricing Model
              </span>
              <h2 className="text-3xl font-extrabold text-slate-900 mt-2">
                Transparent plans built for every growth stage
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  name: 'Starter Free',
                  price: '₹0',
                  period: '/month',
                  desc: 'Perfect for home businesses & new local shops testing AI marketing.',
                  items: ['Business Profile & Score', '15 AI Content generations/mo', 'Smart Offer Calculator', 'Festival Calendar'],
                  featured: false,
                },
                {
                  name: 'Growth Pro',
                  price: '₹499',
                  period: '/month',
                  desc: 'Ideal for active cafes, boutiques, salons, and restaurants.',
                  items: ['Unlimited AI Content (4 languages)', 'Full Campaign Planner & Analytics', 'AI Recommendations & Chatbot', 'PDF Executive Reports'],
                  featured: true,
                },
                {
                  name: 'Multi-Outlet Scale',
                  price: '₹1,499',
                  period: '/month',
                  desc: 'For growing chains and local multi-branch brands.',
                  items: ['Up to 5 Storefronts', 'Competitor Positioning Matrix', 'Priority Gemini AI Engine', 'Dedicated Export & API Access'],
                  featured: false,
                },
              ].map((plan) => (
                <div
                  key={plan.name}
                  className={`rounded-3xl p-7 flex flex-col justify-between border ${
                    plan.featured
                      ? 'bg-navy-900 text-white border-indigo-500 shadow-2xl'
                      : 'bg-white text-slate-900 border-slate-200 shadow-soft'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-bold">{plan.name}</h3>
                      {plan.featured && (
                        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-500 text-white">
                          Most Popular
                        </span>
                      )}
                    </div>
                    <div className="mt-4 flex items-baseline gap-1">
                      <span className="text-3xl font-extrabold">{plan.price}</span>
                      <span className={`text-sm ${plan.featured ? 'text-slate-300' : 'text-slate-500'}`}>
                        {plan.period}
                      </span>
                    </div>
                    <p className={`text-xs mt-2 ${plan.featured ? 'text-slate-300' : 'text-slate-600'}`}>
                      {plan.desc}
                    </p>
                    <ul className="mt-5 space-y-2.5 text-sm">
                      {plan.items.map((it) => (
                        <li key={it} className="flex items-center gap-2">
                          <CheckCircle2
                            className={`w-4 h-4 shrink-0 ${
                              plan.featured ? 'text-indigo-400' : 'text-indigo-600'
                            }`}
                          />
                          <span>{it}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    onClick={() => navigate('/auth?mode=register')}
                    className={`mt-7 w-full py-2.5 rounded-xl text-sm font-semibold transition-all ${
                      plan.featured
                        ? 'brand-gradient text-white shadow-glow hover:opacity-95'
                        : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                    }`}
                  >
                    Start with {plan.name}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-navy-950 text-slate-400 py-10 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm">
          <div className="flex items-center gap-2 text-white font-semibold">
            <Zap className="w-4 h-4 text-indigo-400" />
            <span>MarketMate AI — Smart Marketing Assistant for Small Businesses</span>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <button onClick={handleExploreDemo} className="hover:text-white transition-colors">
              Explore Live Demo
            </button>
            <button onClick={() => navigate('/auth?mode=login')} className="hover:text-white transition-colors">
              Sign In
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

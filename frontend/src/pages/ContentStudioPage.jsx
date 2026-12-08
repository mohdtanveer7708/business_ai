import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Sparkles,
  RefreshCw,
  Copy,
  Download,
  Trash2,
  BookmarkCheck,
  Loader2,
  History,
} from 'lucide-react';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';
import Badge from '../components/common/Badge';

const PLATFORMS = ['Instagram', 'Facebook', 'WhatsApp', 'LinkedIn'];
const LANGUAGES = ['English', 'Hindi', 'Kannada', 'Hinglish'];
const CONTENT_TYPES = [
  'Social Media Caption',
  'Promotional Description',
  'Festival Marketing',
  'Product Advertisement',
  'WhatsApp Broadcast',
];
const TONES = ['Friendly', 'Professional', 'Promotional', 'Creative'];

export default function ContentStudioPage() {
  const [searchParams] = useSearchParams();
  const { business, addToast } = useAuth();

  const [products, setProducts] = useState([]);
  const [history, setHistory] = useState([]);
  const [form, setForm] = useState({
    product_name: searchParams.get('product') || '',
    product_description: '',
    target_audience: business?.target_audience || '',
    platform: 'Instagram',
    language: 'English',
    content_type: searchParams.get('festival') ? 'Festival Marketing' : 'Social Media Caption',
    tone: 'Friendly',
    festival_tag: searchParams.get('festival') || '',
  });
  const [variation, setVariation] = useState(0);
  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    Promise.all([apiRequest('/api/products'), apiRequest('/api/content')])
      .then(([pRes, cRes]) => {
        const list = pRes.products || [];
        setProducts(list);
        setHistory(cRes.history || []);
        if (!form.product_name && list.length > 0) {
          setForm((prev) => ({
            ...prev,
            product_name: list[0].name,
            product_description: list[0].description || '',
          }));
        }
      })
      .catch(() => {});
  }, []);

  const runGenerate = async (nextVar = 0, autoSave = true) => {
    if (!form.product_name.trim()) {
      addToast('Please enter a product or service name.', 'error');
      return;
    }
    setGenerating(true);
    try {
      const res = await apiRequest('/api/content/generate', {
        method: 'POST',
        body: JSON.stringify({ ...form, variation: nextVar, save: autoSave }),
      });
      setResult(res.generated);
      if (res.saved_item) {
        setHistory((prev) => [res.saved_item, ...prev]);
      }
      addToast('Marketing content generated!');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setGenerating(false);
    }
  };

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    addToast('Copied to clipboard!');
  };

  const handleDownloadTxt = (item) => {
    const content = [
      `MarketMate AI — Generated Content`,
      `Product: ${item.product_name}`,
      `Platform: ${item.platform} | Language: ${item.language} | Tone: ${item.tone}`,
      ``,
      `CAPTION:`,
      item.caption,
      ``,
      `PROMOTIONAL DESCRIPTION:`,
      item.promotional_description,
      ``,
      `AD COPY:`,
      item.ad_copy,
      ``,
      `CALL TO ACTION:`,
      item.cta_text,
      ``,
      `HASHTAGS:`,
      (item.hashtags || []).join(' '),
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${item.product_name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-content.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDeleteHistory = async (id) => {
    try {
      await apiRequest(`/api/content/${id}`, { method: 'DELETE' });
      setHistory((prev) => prev.filter((h) => h.id !== id));
      addToast('Deleted from history.', 'info');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const fullFormattedText = result
    ? `${result.caption}\n\n${result.cta_text}\n\n${(result.hashtags || []).join(' ')}`
    : '';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">AI Content Studio</h1>
        <p className="text-sm text-slate-500 mt-1">
          Generate ready-to-post captions, ad copy, CTAs, hashtags, and festival creatives in 4 languages.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Input Form */}
        <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-slate-200 shadow-soft space-y-4">
          {products.length > 0 && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Quick-Fill from Products
              </label>
              <select
                value=""
                onChange={(e) => {
                  const picked = products.find((p) => String(p.id) === e.target.value);
                  if (picked) {
                    setForm({
                      ...form,
                      product_name: picked.name,
                      product_description: picked.description || '',
                    });
                  }
                }}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 bg-slate-50"
              >
                <option value="">-- Select a saved product --</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} (₹{p.price})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Product or Service Name *
            </label>
            <input
              type="text"
              value={form.product_name}
              onChange={(e) => setForm({ ...form, product_name: e.target.value })}
              placeholder="e.g. Festive Millet Gift Hamper"
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Product Description
            </label>
            <textarea
              rows={2}
              value={form.product_description}
              onChange={(e) => setForm({ ...form, product_description: e.target.value })}
              placeholder="Highlights, ingredients, price, or USP..."
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Target Audience</label>
            <input
              type="text"
              value={form.target_audience}
              onChange={(e) => setForm({ ...form, target_audience: e.target.value })}
              placeholder="e.g. Young professionals, families..."
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Platform</label>
              <select
                value={form.platform}
                onChange={(e) => setForm({ ...form, platform: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 bg-white"
              >
                {PLATFORMS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Language</label>
              <select
                value={form.language}
                onChange={(e) => setForm({ ...form, language: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 bg-white"
              >
                {LANGUAGES.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Content Type</label>
              <select
                value={form.content_type}
                onChange={(e) => setForm({ ...form, content_type: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 bg-white"
              >
                {CONTENT_TYPES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Tone</label>
              <select
                value={form.tone}
                onChange={(e) => setForm({ ...form, tone: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 bg-white"
              >
                {TONES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Festival / Occasion (Optional)
            </label>
            <input
              type="text"
              value={form.festival_tag}
              onChange={(e) => setForm({ ...form, festival_tag: e.target.value })}
              placeholder="e.g. Diwali, Holi, Ugadi, Christmas"
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200"
            />
          </div>

          <button
            type="button"
            onClick={() => runGenerate(0, true)}
            disabled={generating}
            className="w-full py-3 rounded-xl brand-gradient text-white text-sm font-semibold shadow-glow hover:opacity-95 flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            Generate AI Content
          </button>
        </div>

        {/* Output Preview */}
        <div className="lg:col-span-7 space-y-5">
          <div className="glass-ai rounded-2xl p-6 border border-indigo-200/70 shadow-soft min-h-[360px] flex flex-col justify-between">
            {result ? (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="indigo">{result.platform}</Badge>
                    <Badge variant="violet">{result.language}</Badge>
                    <Badge variant="slate">{result.tone}</Badge>
                    <Badge variant={result.ai_mode === 'gemini' ? 'emerald' : 'amber'}>
                      {result.ai_mode === 'gemini' ? 'Gemini AI' : 'Fallback Demo AI'}
                    </Badge>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        const next = variation + 1;
                        setVariation(next);
                        runGenerate(next, true);
                      }}
                      disabled={generating}
                      className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-1"
                    >
                      <RefreshCw className="w-3.5 h-3.5" /> Regenerate
                    </button>
                    <button
                      onClick={() => handleCopy(fullFormattedText)}
                      className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-1"
                    >
                      <Copy className="w-3.5 h-3.5" /> Copy
                    </button>
                    <button
                      onClick={() => handleDownloadTxt(result)}
                      className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 flex items-center gap-1"
                    >
                      <Download className="w-3.5 h-3.5" /> Download
                    </button>
                  </div>
                </div>

                <div className="bg-white rounded-xl p-4 border border-slate-200/80">
                  <p className="text-[11px] font-bold uppercase text-indigo-600 mb-1">
                    Social Media Caption
                  </p>
                  <p className="text-sm text-slate-800 whitespace-pre-line leading-relaxed">
                    {result.caption}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="bg-white rounded-xl p-4 border border-slate-200/80">
                    <p className="text-[11px] font-bold uppercase text-violet-600 mb-1">
                      Promotional Description
                    </p>
                    <p className="text-xs text-slate-700 leading-relaxed">
                      {result.promotional_description}
                    </p>
                  </div>
                  <div className="bg-white rounded-xl p-4 border border-slate-200/80">
                    <p className="text-[11px] font-bold uppercase text-sky-600 mb-1">
                      Call-To-Action & Ad Copy
                    </p>
                    <p className="text-xs font-semibold text-slate-900">{result.cta_text}</p>
                    <p className="text-xs text-slate-600 mt-1.5">{result.ad_copy}</p>
                  </div>
                </div>

                <div className="bg-white rounded-xl p-4 border border-slate-200/80">
                  <p className="text-[11px] font-bold uppercase text-slate-500 mb-2">Hashtags</p>
                  <div className="flex flex-wrap gap-1.5">
                    {(result.hashtags || []).map((tag) => (
                      <span
                        key={tag}
                        className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-medium"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 text-xs text-emerald-700 font-medium">
                  <BookmarkCheck className="w-4 h-4" /> Automatically saved to your content history below.
                </div>
              </div>
            ) : (
              <div className="m-auto text-center py-12">
                <Sparkles className="w-10 h-10 text-indigo-500 mx-auto mb-3" />
                <h3 className="text-base font-bold text-slate-900">Ready to craft your next post</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
                  Pick your product, platform, language (English, Hindi, Kannada, or Hinglish), and tone,
                  then click Generate AI Content.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Saved Content History */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-soft">
        <div className="flex items-center gap-2 mb-4">
          <History className="w-5 h-5 text-indigo-600" />
          <h2 className="text-base font-bold text-slate-900">Content History ({history.length})</h2>
        </div>

        {history.length === 0 ? (
          <p className="text-sm text-slate-500 py-4">No saved content yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {history.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-sm font-bold text-slate-900">{item.product_name}</span>
                      <Badge variant="indigo">{item.platform}</Badge>
                      <Badge variant="slate">{item.language}</Badge>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() =>
                          handleCopy(`${item.caption}\n\n${item.cta_text}\n\n${(item.hashtags || []).join(' ')}`)
                        }
                        className="p-1.5 rounded-lg text-slate-500 hover:bg-white hover:text-indigo-600"
                        title="Copy"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDownloadTxt(item)}
                        className="p-1.5 rounded-lg text-slate-500 hover:bg-white hover:text-indigo-600"
                        title="Download"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteHistory(item.id)}
                        className="p-1.5 rounded-lg text-slate-500 hover:bg-white hover:text-rose-600"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-slate-700 mt-2 line-clamp-3">{item.caption}</p>
                </div>
                <p className="text-[11px] text-slate-400">
                  {item.content_type} • {item.tone}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

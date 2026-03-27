import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { motion } from 'framer-motion';
import { estimateApi } from '../services/api';
import { MeccivaBrand } from '../components/shared/MeccivaLogo';
import { StatusBadge, TierBadgeDisplay } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Footer } from '../components/layout/Footer';
import { LoadingSpinner } from '../components/shared/LoadingSpinner';
import type { Estimate, TierBadge } from '../types';

export default function QuoteResult() {
  const { token } = useParams<{ token: string }>();
  const [estimate, setEstimate] = useState<Estimate | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAll, setShowAll] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!token) return;
    estimateApi.getByToken(token)
      .then(({ data }) => {
        setEstimate(data);
        // Fire confetti
        confetti({
          particleCount: 100,
          spread: 80,
          origin: { y: 0.4 },
          colors: ['#00D4FF', '#FF9500', '#00D46A', '#8B5FFF', '#FF3D5A'],
        });
      })
      .catch((err) => setError(err.response?.data?.error || 'Quote not found'))
      .finally(() => setLoading(false));
  }, [token]);

  const handleDownloadExcel = () => {
    if (!token) return;
    window.open(estimateApi.getExcelByToken(token), '_blank');
  };

  const handleDownloadPDF = () => {
    if (!token) return;
    // Open PDF HTML in new window for print-to-PDF
    const pdfUrl = estimateApi.getPDFByToken(token);
    const win = window.open(pdfUrl, '_blank');
    // Auto-trigger print dialog after loading
    if (win) {
      win.addEventListener('load', () => {
        setTimeout(() => win.print(), 500);
      });
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) return (
    <div className="min-h-screen bg-navy flex items-center justify-center">
      <LoadingSpinner size={40} />
    </div>
  );

  if (error || !estimate) return (
    <div className="min-h-screen bg-navy flex items-center justify-center">
      <div className="text-center">
        <p className="text-red text-lg font-syne font-bold mb-2">{error || 'Quote not found'}</p>
        <p className="text-lgray text-sm">This quote may have expired or the link is invalid.</p>
      </div>
    </div>
  );

  const displayItems = showAll ? estimate.lineItems : estimate.lineItems.slice(0, 8);
  const hiddenCount = estimate.lineItems.length - 8;

  return (
    <div className="min-h-screen bg-navy">
      {/* Nav */}
      <nav className="bg-navy border-b border-dgray/50 px-6 py-3 flex items-center justify-between">
        <MeccivaBrand />
        <div className="flex items-center gap-2">
          <span className="bg-amber/15 border border-amber/30 rounded-full px-3 py-1 text-amber text-sm font-bold">
            ⚡ {estimate.xpEarned} XP
          </span>
          {estimate.tierBadge && <TierBadgeDisplay tier={estimate.tierBadge as TierBadge} />}
        </div>
      </nav>

      <main className="max-w-5xl mx-auto py-8 px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-3xl md:text-4xl font-syne font-bold text-white mb-2">
            🎉 Your Quote is Ready!
          </h1>
          <p className="text-lgray text-sm">
            {estimate.projectName} · {estimate.mcqReference} · Valid for 30 Days
          </p>
          {estimate.tierBadge && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', delay: 0.3 }}
              className="mt-4"
            >
              <TierBadgeDisplay tier={estimate.tierBadge as TierBadge} />
            </motion.div>
          )}
        </motion.div>

        {/* Line Items Table */}
        <div className="bg-card rounded-xl border border-dgray/50 overflow-hidden mb-6">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-navy">
                  <th className="px-4 py-3 text-left text-teal text-xs font-bold">#</th>
                  <th className="px-4 py-3 text-left text-teal text-xs font-bold">Item No.</th>
                  <th className="px-4 py-3 text-left text-teal text-xs font-bold">Description</th>
                  <th className="px-4 py-3 text-right text-teal text-xs font-bold">Qty</th>
                  <th className="px-4 py-3 text-center text-teal text-xs font-bold">Unit</th>
                  <th className="px-4 py-3 text-right text-teal text-xs font-bold">U/Price</th>
                  <th className="px-4 py-3 text-right text-teal text-xs font-bold">Amount</th>
                </tr>
              </thead>
              <tbody>
                {displayItems.map((item, i) => (
                  <tr key={item.id || i} className={`border-t border-dgray/30 ${i % 2 === 0 ? 'bg-card' : 'bg-surface/50'} hover:bg-surface`}>
                    <td className="px-4 py-2.5 text-sm text-lgray">{item.lineNumber}</td>
                    <td className="px-4 py-2.5 text-sm text-amber font-mono">{item.itemNumber}</td>
                    <td className="px-4 py-2.5 text-sm text-white">{item.description}</td>
                    <td className="px-4 py-2.5 text-sm text-white text-right">{Number(item.quantity)}</td>
                    <td className="px-4 py-2.5 text-sm text-lgray text-center">{item.unit}</td>
                    <td className="px-4 py-2.5 text-sm text-white text-right font-mono">${Number(item.unitPrice).toFixed(2)}</td>
                    <td className="px-4 py-2.5 text-sm text-teal text-right font-mono font-bold">${Number(item.totalPrice).toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                  </tr>
                ))}
                {!showAll && hiddenCount > 0 && (
                  <tr className="border-t border-dgray/30">
                    <td colSpan={7} className="px-4 py-3 text-center">
                      <button onClick={() => setShowAll(true)} className="text-teal text-sm hover:underline">
                        ... {hiddenCount} more line items — click to expand
                      </button>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="border-t border-dgray/50 p-6">
            <div className="max-w-xs ml-auto space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-lgray">Subtotal</span>
                <span className="text-white font-mono">${Number(estimate.subtotal).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-lgray">Trade Discount ({Number(estimate.discountPct)}%)</span>
                <span className="text-red font-mono">-${Number(estimate.discount).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-lgray">Net Amount</span>
                <span className="text-white font-mono">${Number(estimate.netAmount).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-lgray">Tax ({Number(estimate.taxRate)}%)</span>
                <span className="text-white font-mono">${Number(estimate.taxAmount).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="border-t border-teal/30 pt-3 mt-3">
                <div className="flex justify-between items-center">
                  <span className="text-white font-bold text-lg">TOTAL</span>
                  <span className="text-teal font-bold text-2xl font-mono">
                    ${Number(estimate.total).toLocaleString(undefined, { minimumFractionDigits: 2 })} USD
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-2xl ml-auto mb-8">
          <Button onClick={handleDownloadExcel} fullWidth>⬇ Download Excel (.xlsx)</Button>
          <Button variant="secondary" fullWidth onClick={handleDownloadPDF}>📄 Download PDF</Button>
          <Button variant="secondary" fullWidth onClick={handleCopyLink}>
            {copied ? '✓ Link Copied!' : '🔗 Share Quote Link'}
          </Button>
        </div>

        <div className="bg-green/10 border border-green/30 rounded-xl p-6 text-center">
          <p className="text-green font-bold text-lg mb-1">🤝 Your project is in good hands!</p>
          <p className="text-lgray text-sm">Mecciva team will follow up within 24hrs</p>
        </div>
      </main>
      <Footer />
    </div>
  );
}

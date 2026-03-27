import { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AdminLayout } from '../components/layout/AdminLayout';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { StatusBadge } from '../components/ui/Badge';
import { LoadingSpinner } from '../components/shared/LoadingSpinner';
import { estimateApi, catalogApi } from '../services/api';
import type { Estimate, LineItem, CatalogItem, ValidationResult } from '../types';
import toast from 'react-hot-toast';

export default function BuilderPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isNew = id === 'new';
  const [estimate, setEstimate] = useState<Partial<Estimate>>({
    projectName: '',
    clientName: '',
    clientEmail: '',
    discountPct: 38,
    taxRate: 10.5,
    notes: '',
    lineItems: [],
  });
  const [catalog, setCatalog] = useState<CatalogItem[]>([]);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [discountPct, setDiscountPct] = useState(38);
  const [validating, setValidating] = useState(false);
  const [validation, setValidation] = useState<ValidationResult | null>(null);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [emailTo, setEmailTo] = useState('');
  const [emailSending, setEmailSending] = useState(false);
  const [cloning, setCloning] = useState(false);

  useEffect(() => {
    catalogApi.list().then(({ data }) => setCatalog(data));
    if (!isNew && id) {
      estimateApi.get(id)
        .then(({ data }) => {
          setEstimate(data);
          setDiscountPct(Number(data.discountPct));
        })
        .catch(() => toast.error('Estimate not found'))
        .finally(() => setLoading(false));
    }
  }, [id, isNew]);

  const lineItems = (estimate.lineItems || []) as LineItem[];

  const totals = useMemo(() => {
    const subtotal = lineItems.reduce((sum, li) => sum + Number(li.quantity) * Number(li.unitPrice), 0);
    const discount = subtotal * (discountPct / 100);
    const netAmount = subtotal - discount;
    const taxAmount = netAmount * (Number(estimate.taxRate) || 10.5) / 100;
    const total = netAmount + taxAmount;
    return { subtotal, discount, netAmount, taxAmount, total };
  }, [lineItems, discountPct, estimate.taxRate]);

  const updateLineItem = (index: number, field: string, value: any) => {
    const updated = [...lineItems];
    (updated[index] as any)[field] = value;
    if (field === 'quantity' || field === 'unitPrice') {
      updated[index].totalPrice = Number(updated[index].quantity) * Number(updated[index].unitPrice);
    }
    setEstimate({ ...estimate, lineItems: updated });
  };

  const removeLineItem = (index: number) => {
    setEstimate({ ...estimate, lineItems: lineItems.filter((_, i) => i !== index) });
  };

  const addFromCatalog = (item: CatalogItem) => {
    const newLine: LineItem = {
      lineNumber: lineItems.length + 1,
      itemNumber: item.itemNumber,
      description: item.description,
      quantity: 1,
      unit: item.unit,
      unitPrice: Number(item.listPrice),
      totalPrice: Number(item.listPrice),
      sortOrder: lineItems.length,
      catalogItemId: item.id,
    };
    setEstimate({ ...estimate, lineItems: [...lineItems, newLine] });
    setShowSearch(false);
    setSearchQuery('');
  };

  const filteredCatalog = catalog.filter(i =>
    i.itemNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
    i.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSave = async () => {
    if (!estimate.projectName) { toast.error('Project name required'); return; }
    setSaving(true);
    try {
      const payload = {
        projectName: estimate.projectName,
        clientName: estimate.clientName,
        clientEmail: estimate.clientEmail,
        discountPct,
        taxRate: estimate.taxRate,
        notes: estimate.notes,
        lineItems: lineItems.map((li, i) => ({
          itemNumber: li.itemNumber,
          description: li.description,
          quantity: Number(li.quantity),
          unit: li.unit,
          unitPrice: Number(li.unitPrice),
          catalogItemId: li.catalogItemId,
        })),
      };
      if (isNew) {
        const { data } = await estimateApi.create(payload);
        toast.success('Estimate created');
        navigate(`/admin/estimates/${data.id}`);
      } else {
        await estimateApi.update(id!, payload);
        toast.success('Estimate saved');
      }
    } catch { toast.error('Failed to save'); }
    finally { setSaving(false); }
  };

  const handleValidate = async () => {
    if (!id || isNew) return;
    setValidating(true);
    try {
      const { data } = await estimateApi.validate(id);
      setValidation(data);
    } catch { toast.error('Validation failed'); }
    finally { setValidating(false); }
  };

  const handleClone = async () => {
    if (!id || isNew) return;
    setCloning(true);
    try {
      const { data } = await estimateApi.clone(id);
      toast.success(`Cloned as ${data.mcqReference}`);
      navigate(`/admin/estimates/${data.id}`);
    } catch { toast.error('Clone failed'); }
    finally { setCloning(false); }
  };

  const handleSendEmail = async () => {
    if (!id || !emailTo) return;
    setEmailSending(true);
    try {
      const { data } = await estimateApi.sendEmail(id, { to: emailTo });
      toast.success(data.message || 'Email sent');
      setShowEmailModal(false);
      setEmailTo('');
    } catch { toast.error('Failed to send email'); }
    finally { setEmailSending(false); }
  };

  const handleDownloadPDF = () => {
    if (!id) return;
    window.open(estimateApi.getPDF(id), '_blank');
  };

  if (loading) return <AdminLayout><div className="flex justify-center py-12"><LoadingSpinner size={40} /></div></AdminLayout>;

  return (
    <AdminLayout>
      <div className="mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-syne font-bold text-white flex items-center gap-3">
            {estimate.projectName || 'New Estimate'}
          </h1>
          <p className="text-lgray text-sm">
            {!isNew && estimate.mcqReference && `${estimate.mcqReference} · `}
            {estimate.clientName || 'No client'} · Status: {estimate.status || 'DRAFT'}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" onClick={() => navigate('/admin/estimates')}>← Back</Button>
          <Button onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : 'Save Draft'}</Button>
          {!isNew && (
            <>
              <Button variant="amber" onClick={() => estimateApi.updateStatus(id!, 'SENT').then(() => toast.success('Marked as Sent'))}>Mark Sent</Button>
              <Button variant="secondary" onClick={() => window.open(estimateApi.getExcelUrl(id!), '_blank')}>Export Excel</Button>
              <Button variant="secondary" onClick={handleDownloadPDF} disabled={isNew}>PDF</Button>
              <Button variant="secondary" onClick={() => setShowEmailModal(true)} disabled={isNew}>✉ Email</Button>
              <Button variant="secondary" onClick={handleValidate} disabled={isNew || validating}>
                {validating ? 'Validating...' : '🤖 AI Validate'}
              </Button>
              <Button variant="ghost" onClick={handleClone} disabled={isNew || cloning}>
                {cloning ? 'Cloning...' : 'Duplicate'}
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Project Info */}
      <Card className="p-4 mb-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="text-xs text-lgray mb-1 block">Project Name</label>
            <input className="w-full px-3 py-2 bg-surface border border-dgray rounded-lg text-white text-sm focus:border-teal focus:outline-none"
              value={estimate.projectName} onChange={(e) => setEstimate({ ...estimate, projectName: e.target.value })} />
          </div>
          <div>
            <label className="text-xs text-lgray mb-1 block">Client Name</label>
            <input className="w-full px-3 py-2 bg-surface border border-dgray rounded-lg text-white text-sm focus:border-teal focus:outline-none"
              value={estimate.clientName || ''} onChange={(e) => setEstimate({ ...estimate, clientName: e.target.value })} />
          </div>
          <div>
            <label className="text-xs text-lgray mb-1 block">Client Email</label>
            <input className="w-full px-3 py-2 bg-surface border border-dgray rounded-lg text-white text-sm focus:border-teal focus:outline-none"
              value={estimate.clientEmail || ''} onChange={(e) => setEstimate({ ...estimate, clientEmail: e.target.value })} />
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Line Items Table */}
        <div className="lg:col-span-2">
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-navy">
                    <th className="px-3 py-2 text-left text-teal text-xs font-bold">#</th>
                    <th className="px-3 py-2 text-left text-teal text-xs font-bold">Item</th>
                    <th className="px-3 py-2 text-left text-teal text-xs font-bold">Description</th>
                    <th className="px-3 py-2 text-right text-teal text-xs font-bold">Qty</th>
                    <th className="px-3 py-2 text-center text-teal text-xs font-bold">Unit</th>
                    <th className="px-3 py-2 text-right text-teal text-xs font-bold">U/Price</th>
                    <th className="px-3 py-2 text-right text-teal text-xs font-bold">Total</th>
                    <th className="px-3 py-2"></th>
                  </tr>
                </thead>
                <tbody>
                  {lineItems.map((li, i) => (
                    <tr key={i} className={`border-t border-dgray/30 ${i % 2 === 0 ? 'bg-card' : 'bg-surface/50'}`}>
                      <td className="px-3 py-2 text-sm text-lgray">{i + 1}</td>
                      <td className="px-3 py-2 text-sm text-amber font-mono">{li.itemNumber}</td>
                      <td className="px-3 py-2 text-sm text-white max-w-[200px] truncate">{li.description}</td>
                      <td className="px-3 py-2">
                        <input type="number" value={li.quantity} onChange={(e) => updateLineItem(i, 'quantity', Number(e.target.value))}
                          className="w-16 px-2 py-1 bg-surface border border-dgray rounded text-white text-right text-sm font-mono focus:border-teal focus:outline-none" />
                      </td>
                      <td className="px-3 py-2 text-sm text-lgray text-center">{li.unit}</td>
                      <td className="px-3 py-2 text-sm text-white text-right font-mono">${Number(li.unitPrice).toFixed(2)}</td>
                      <td className="px-3 py-2 text-sm text-teal text-right font-mono font-bold">
                        ${(Number(li.quantity) * Number(li.unitPrice)).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-3 py-2">
                        <button onClick={() => removeLineItem(i)} className="text-red text-xs hover:underline">×</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="p-3 border-t border-dgray/30">
              {showSearch ? (
                <div>
                  <input
                    placeholder="Search catalog by item # or description..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    autoFocus
                    className="w-full px-3 py-2 bg-surface border border-teal rounded-lg text-white text-sm focus:outline-none mb-2"
                  />
                  <div className="max-h-48 overflow-y-auto space-y-1">
                    {filteredCatalog.slice(0, 10).map(item => (
                      <button key={item.id} onClick={() => addFromCatalog(item)}
                        className="w-full flex items-center justify-between px-3 py-2 bg-surface/50 rounded hover:bg-surface text-left">
                        <span className="text-amber font-mono text-xs mr-2">{item.itemNumber}</span>
                        <span className="flex-1 text-white text-xs truncate">{item.description}</span>
                        <span className="text-teal text-xs font-mono ml-2">${Number(item.listPrice).toFixed(2)}</span>
                      </button>
                    ))}
                  </div>
                  <Button variant="ghost" onClick={() => { setShowSearch(false); setSearchQuery(''); }} className="mt-2 text-xs">Cancel</Button>
                </div>
              ) : (
                <button onClick={() => setShowSearch(true)} className="text-teal text-sm hover:underline">+ Add Line Item (search catalog...)</button>
              )}
            </div>
          </Card>
        </div>

        {/* MCQ Summary */}
        <div>
          <Card className="p-5 sticky top-20">
            <h3 className="text-teal font-bold text-sm mb-4">MCQ Summary</h3>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-lgray">Subtotal</span>
                <span className="text-white font-mono">${totals.subtotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
              </div>

              <div>
                <div className="flex justify-between items-center text-sm mb-1">
                  <span className="text-lgray">Discount</span>
                  <span className="text-teal font-mono">{discountPct}%</span>
                </div>
                <input type="range" min="0" max="60" value={discountPct}
                  onChange={(e) => setDiscountPct(Number(e.target.value))}
                  className="w-full h-1.5 bg-dgray rounded-full appearance-none cursor-pointer accent-teal" />
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-lgray">Discount Amount</span>
                <span className="text-red font-mono">-${totals.discount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-lgray">Net Amount</span>
                <span className="text-white font-mono">${totals.netAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-lgray">Tax ({Number(estimate.taxRate) || 10.5}%)</span>
                <span className="text-white font-mono">${totals.taxAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="border-t border-teal/30 pt-3">
                <div className="flex justify-between items-center">
                  <span className="text-white font-bold text-lg">TOTAL</span>
                  <span className="text-teal font-bold text-xl font-mono">
                    ${totals.total.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 space-y-2">
              <Button onClick={() => window.open(estimateApi.getExcelUrl(id!), '_blank')} fullWidth disabled={isNew}>
                Export to Excel
              </Button>
              <Button variant="amber" fullWidth onClick={() => { if(id) estimateApi.updateStatus(id, 'SENT').then(() => toast.success('Marked as Sent')); }} disabled={isNew}>
                Mark as Sent
              </Button>
            </div>
          </Card>
          {validation && (
            <Card className="p-5 mt-4">
              <h3 className="text-teal font-bold text-sm mb-3">🤖 AI Validation Report</h3>
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-lgray">Completeness</span>
                    <span className={validation.completeness.score >= 90 ? 'text-green' : 'text-amber'}>{validation.completeness.score}%</span>
                  </div>
                  {validation.completeness.missing.map((m, i) => (
                    <p key={i} className="text-xs text-amber ml-2">⚠ {m}</p>
                  ))}
                  {validation.completeness.suggestions.map((s, i) => (
                    <p key={i} className="text-xs text-lgray ml-2">💡 {s}</p>
                  ))}
                </div>
                <div>
                  <p className="text-sm text-lgray mb-1">Quantity Ratios: <span className={validation.quantityRatios.status === 'OK' ? 'text-green' : 'text-amber'}>{validation.quantityRatios.status}</span></p>
                  {validation.quantityRatios.checks.map((c, i) => (
                    <p key={i} className="text-xs text-lgray ml-2">ℹ {c.label}: {c.value}</p>
                  ))}
                </div>
                {validation.priceAlerts.alerts.length > 0 && (
                  <div>
                    <p className="text-sm text-amber mb-1">⚠ Price Alerts</p>
                    {validation.priceAlerts.alerts.map((a, i) => (
                      <p key={i} className="text-xs text-amber ml-2">{a}</p>
                    ))}
                  </div>
                )}
                <div>
                  <p className="text-sm text-lgray mb-1">Spec Compliance</p>
                  {validation.specCompliance.checks.map((c, i) => (
                    <p key={i} className="text-xs ml-2">
                      <span className={c.passed ? 'text-green' : 'text-red'}>{c.passed ? '✅' : '❌'}</span> {c.label}
                    </p>
                  ))}
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
      {showEmailModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" onClick={() => setShowEmailModal(false)}>
          <div className="bg-card rounded-xl p-6 w-full max-w-md border border-dgray" onClick={e => e.stopPropagation()}>
            <h3 className="text-white font-bold text-lg mb-4">✉ Email Quote</h3>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-lgray mb-1 block">To</label>
                <input className="w-full px-3 py-2 bg-surface border border-dgray rounded-lg text-white text-sm focus:border-teal focus:outline-none"
                  type="email" placeholder="client@example.com" value={emailTo} onChange={e => setEmailTo(e.target.value)} />
              </div>
              <p className="text-xs text-lgray">CC: admin@amglazing.com (always included)</p>
              <p className="text-xs text-lgray">Attachments: Excel workbook will be attached</p>
            </div>
            <div className="flex gap-2 mt-4">
              <Button variant="ghost" onClick={() => setShowEmailModal(false)}>Cancel</Button>
              <Button onClick={handleSendEmail} disabled={!emailTo || emailSending} fullWidth>
                {emailSending ? 'Sending...' : 'Send Email'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

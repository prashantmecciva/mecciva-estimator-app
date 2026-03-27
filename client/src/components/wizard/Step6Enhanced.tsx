import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useWizardStore } from '../../store/wizardStore';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { ToggleChip } from '../ui/ToggleChip';
import axios from 'axios';

const DETAIL_COLORS: Record<string, string> = {
  HEAD: 'border-l-sky-400',
  HORIZONTAL: 'border-l-teal',
  SILL: 'border-l-purple',
  VERTICAL: 'border-l-amber',
  JAMB: 'border-l-pink-400',
};

const DETAIL_LABELS: Record<string, string> = {
  HEAD: '🔝 HEAD',
  HORIZONTAL: '↔️ HORIZONTAL',
  SILL: '⬇️ SILL',
  VERTICAL: '↕️ VERTICAL',
  JAMB: '🚪 JAMB',
};

const accessoryFields = [
  { key: 'tAnchors', label: 'T-Anchors', hint: 'LCW2550.7 · $23.06/ea', price: 23.06 },
  { key: 'shearBlocks', label: 'Shear Blocks', hint: 'OPGUCH25.3 · $6.48/ea', price: 6.48 },
  { key: 'settingBlocks', label: 'Setting Blocks', hint: 'SB581184 · $351.00/ba', price: 351.00 },
  { key: 'gaskets', label: 'Gaskets', hint: 'OPG1985 · $1.03/ft', price: 1.03 },
  { key: 'endDams', label: 'End Dams', hint: 'OPG1983 · $1.08/ea', price: 1.08 },
  { key: 'antiWalk', label: 'Anti-Walk', hint: 'AWB31612E · $70.20/ea', price: 70.20 },
  { key: 'screws', label: 'Screws', hint: 'OPG2087HS · $0.33/ea', price: 0.33 },
  { key: 'verticalClosures', label: 'Vertical Closures', hint: 'OPG025VC · $2.70/ea', price: 2.70 },
];

export function Step6Enhanced() {
  const { data, updateData, nextStep, prevStep, addXP } = useWizardStore();
  const [systemData, setSystemData] = useState<any>(null);
  const [detailQtys, setDetailQtys] = useState<Record<string, number>>({ HEAD: 0, HORIZONTAL: 0, SILL: 0, VERTICAL: 0, JAMB: 0 });
  const [expanded, setExpanded] = useState<string>('HEAD');
  const [loading, setLoading] = useState(true);

  const selectedSystem = (data as any).selectedSystem || 'OPG2900';

  useEffect(() => {
    axios.get(`/api/systems/${selectedSystem}`)
      .then(({ data: sys }) => setSystemData(sys))
      .catch(() => {
        // Fallback to default
        axios.get('/api/systems/OPG2900').then(({ data: sys }) => setSystemData(sys)).catch(() => {});
      })
      .finally(() => setLoading(false));
  }, [selectedSystem]);

  const updateDetailQty = (detailType: string, qty: number) => {
    setDetailQtys(prev => ({ ...prev, [detailType]: qty }));
    updateData({ quantities: { ...data.quantities, [`detail_${detailType}`]: qty } } as any);
  };

  const toggleAccessory = (key: string) => {
    const current = data.accessories[key];
    if (current !== undefined) {
      const updated = { ...data.accessories };
      delete updated[key];
      updateData({ accessories: updated });
    } else {
      updateData({ accessories: { ...data.accessories, [key]: 0 } });
    }
  };

  const updateAccessoryQty = (key: string, value: string) => {
    updateData({ accessories: { ...data.accessories, [key]: Number(value) || 0 } });
  };

  const liveTotal = useMemo(() => {
    let subtotal = 0;
    if (systemData) {
      for (const detail of systemData.details || []) {
        const qty = detailQtys[detail.detailType] || 0;
        for (const part of detail.parts || []) {
          subtotal += qty * (Number(part.unitPrice) || 0);
        }
      }
    }
    for (const acc of accessoryFields) {
      const qty = data.accessories[acc.key] || 0;
      subtotal += qty * acc.price;
    }
    const discount = subtotal * 0.38;
    return { subtotal, discount, net: subtotal - discount };
  }, [detailQtys, data.accessories, systemData]);

  const handleContinue = () => {
    // Store detail quantities for generation
    updateData({
      quantities: {
        ...data.quantities,
        ...Object.fromEntries(Object.entries(detailQtys).map(([k, v]) => [`detail_${k}`, v])),
      },
    } as any);
    addXP(100);
    nextStep();
  };

  if (loading) {
    return <div className="flex justify-center py-16"><div className="w-8 h-8 border-2 border-dgray border-t-teal rounded-full animate-spin" /></div>;
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
      <div className="text-center mb-6">
        <p className="text-teal text-xs font-bold tracking-widest mb-2">STEP 6 OF 7</p>
        <h2 className="text-2xl font-syne font-bold text-white mb-1">Configure Details & Quantities</h2>
        <p className="text-lgray text-sm">
          System: <span className="text-amber font-mono font-bold">{systemData?.code || selectedSystem}</span>
          {systemData && <span className="text-lgray"> — {systemData.name} ({systemData.width} × {systemData.depth})</span>}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left - Detail cards */}
        <div className="lg:col-span-2 space-y-3">
          {(systemData?.details || []).map((detail: any) => {
            const isExpanded = expanded === detail.detailType;
            const qty = detailQtys[detail.detailType] || 0;
            const detailTotal = detail.parts?.reduce((sum: number, p: any) => sum + qty * (Number(p.unitPrice) || 0), 0) || 0;

            return (
              <Card key={detail.id} className={`border-l-4 ${DETAIL_COLORS[detail.detailType] || 'border-l-teal'} overflow-hidden`}>
                <div
                  className="flex items-center justify-between p-4 cursor-pointer hover:bg-surface/30 transition-colors"
                  onClick={() => setExpanded(isExpanded ? '' : detail.detailType)}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-white font-bold text-sm">{DETAIL_LABELS[detail.detailType] || detail.detailType}</span>
                    <span className="text-lgray text-xs">{detail.parts?.length || 0} parts</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-lgray text-xs">Qty:</span>
                    <input
                      type="number"
                      min="0"
                      value={qty || ''}
                      onChange={(e) => updateDetailQty(detail.detailType, Number(e.target.value) || 0)}
                      onClick={(e) => e.stopPropagation()}
                      placeholder="0"
                      className="w-20 px-2 py-1 bg-surface border border-dgray rounded-lg text-teal text-right font-mono text-lg focus:border-teal focus:outline-none"
                    />
                    {qty > 0 && (
                      <span className="text-teal text-xs font-mono min-w-[80px] text-right">${detailTotal.toLocaleString(undefined, { minimumFractionDigits: 0 })}</span>
                    )}
                    <span className="text-lgray">{isExpanded ? '▼' : '►'}</span>
                  </div>
                </div>

                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className="px-4 pb-4">
                        <table className="w-full">
                          <thead>
                            <tr className="text-xs text-lgray border-b border-dgray/30">
                              <th className="text-left py-2">Part Description</th>
                              <th className="text-left py-2">Part Number</th>
                              <th className="text-right py-2">Price/SL</th>
                              <th className="text-right py-2">Qty</th>
                              <th className="text-right py-2">Total</th>
                            </tr>
                          </thead>
                          <tbody>
                            {(detail.parts || []).map((part: any, i: number) => (
                              <tr key={part.id} className={`text-sm ${i % 2 === 0 ? '' : 'bg-surface/20'}`}>
                                <td className="py-2 text-white">{part.partDescription}</td>
                                <td className="py-2 text-amber font-mono text-xs">{part.partNumber}</td>
                                <td className="py-2 text-lgray text-right font-mono">${Number(part.unitPrice || 0).toFixed(2)}</td>
                                <td className="py-2 text-teal text-right font-mono font-bold">{qty}</td>
                                <td className="py-2 text-teal text-right font-mono">${(qty * Number(part.unitPrice || 0)).toLocaleString(undefined, { minimumFractionDigits: 0 })}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                        <div className="text-right mt-2 text-xs text-lgray">
                          {detail.detailType} Subtotal: <span className="text-white font-bold">{qty} × {detail.parts?.length || 0} parts = {qty * (detail.parts?.length || 0)} items</span>
                          <span className="text-teal font-bold ml-2">~${detailTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Card>
            );
          })}

          {/* Accessories */}
          <Card className="p-4">
            <h3 className="text-lgray font-bold text-sm mb-3">Include Accessories:</h3>
            <div className="flex flex-wrap gap-2 mb-3">
              {accessoryFields.map(acc => (
                <ToggleChip key={acc.key} label={acc.label} hint={acc.hint}
                  active={acc.key in data.accessories} onToggle={() => toggleAccessory(acc.key)} />
              ))}
            </div>
            {accessoryFields.filter(a => a.key in data.accessories).map(acc => (
              <div key={acc.key} className="flex items-center gap-3 mb-2">
                <label className="flex-1 text-sm text-lgray">{acc.label}</label>
                <input type="number" min="0" value={data.accessories[acc.key] || ''}
                  onChange={(e) => updateAccessoryQty(acc.key, e.target.value)} placeholder="0"
                  className="w-24 px-3 py-2 bg-surface border border-dgray rounded-lg text-teal text-right font-mono focus:border-teal focus:outline-none" />
              </div>
            ))}
          </Card>
        </div>

        {/* Right - Live Estimate */}
        <div>
          <Card className="p-5 sticky top-36">
            <h3 className="text-teal font-bold text-sm mb-4">📊 Live Estimate</h3>
            {Object.entries(detailQtys).filter(([_, v]) => v > 0).map(([type, qty]) => (
              <div key={type} className="flex justify-between text-sm mb-1">
                <span className="text-lgray">{type} × {qty}</span>
                <span className="text-white font-mono">
                  ${(systemData?.details?.find((d: any) => d.detailType === type)?.parts?.reduce((s: number, p: any) => s + qty * (Number(p.unitPrice) || 0), 0) || 0).toLocaleString(undefined, { minimumFractionDigits: 0 })}
                </span>
              </div>
            ))}
            {liveTotal.subtotal > 0 && (
              <>
                <div className="border-t border-teal/30 my-3" />
                <div className="flex justify-between text-sm"><span className="text-lgray">List Price</span><span className="text-white font-bold">${liveTotal.subtotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span></div>
                <div className="flex justify-between text-sm"><span className="text-lgray">38% Discount</span><span className="text-teal">-${liveTotal.discount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span></div>
                <div className="flex justify-between text-lg font-bold mt-2"><span className="text-lgray">Net Estimate</span><span className="text-teal">~${liveTotal.net.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span></div>
              </>
            )}
          </Card>
        </div>
      </div>

      <div className="flex justify-center gap-3 mt-6">
        <Button variant="ghost" onClick={prevStep}>← Back</Button>
        <Button onClick={handleContinue}>Continue →</Button>
      </div>
    </motion.div>
  );
}

import { motion } from 'framer-motion';
import { useWizardStore } from '../../store/wizardStore';
import { Button } from '../ui/Button';
import { ToggleChip } from '../ui/ToggleChip';
import { Card } from '../ui/Card';
import { useMemo } from 'react';

const quantityFields = [
  { key: 'verticalMullions', label: 'Vertical Mullion Sticks (SL @ 24\')', hint: 'OPG2910 · $695.82/SL' },
  { key: 'horizontals', label: 'Horizontal Sticks (SL @ 24\')', hint: 'OPG2900 · $700.36/SL' },
  { key: 'headSill', label: 'Head / Sill Assemblies (SL)', hint: 'OPG2978 · $433.72/SL' },
  { key: 'perimeterPressurePlates', label: 'Perimeter Pressure Plates (SL)', hint: 'OPG2979 · $153.20/SL' },
  { key: 'faceSnaps', label: 'Face Snaps (SL)', hint: 'OPG2912 · $75.00/SL' },
  { key: 'pressurePlatesSmooth', label: 'Pressure Plates Smooth (SL)', hint: 'OPG2902 · $117.44/SL' },
  { key: 'horizontalFillers', label: 'Horizontal Fillers (SL)', hint: 'OPG1901 · $137.72/SL' },
  { key: 'systemsPressurePlates', label: 'Systems Pressure Plates (SL)', hint: 'OPG1902 · $107.83/SL' },
  { key: 'pocketFillers', label: 'Pocket Fillers (SL)', hint: 'OPG1913 · $58.72/SL' },
];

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

const priceMap: Record<string, number> = {
  verticalMullions: 695.82,
  horizontals: 700.36,
  headSill: 433.72,
  perimeterPressurePlates: 153.20,
  faceSnaps: 75.00,
  pressurePlatesSmooth: 117.44,
  horizontalFillers: 137.72,
  systemsPressurePlates: 107.83,
  pocketFillers: 58.72,
};

export function Step6Quantities() {
  const { data, updateData, nextStep, prevStep, addXP } = useWizardStore();

  const updateQty = (key: string, value: string) => {
    updateData({ quantities: { ...data.quantities, [key]: Number(value) || 0 } });
  };

  const toggleAccessory = (key: string) => {
    const current = data.accessories[key];
    if (current) {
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

  const liveEstimate = useMemo(() => {
    let subtotal = 0;
    const lines: { label: string; qty: number; total: number }[] = [];

    for (const field of quantityFields) {
      const qty = data.quantities[field.key] || 0;
      if (qty > 0) {
        const total = qty * priceMap[field.key];
        subtotal += total;
        lines.push({ label: field.label.split('(')[0].trim(), qty, total });
      }
    }

    for (const field of accessoryFields) {
      const qty = data.accessories[field.key] || 0;
      if (qty > 0) {
        const total = qty * field.price;
        subtotal += total;
        lines.push({ label: field.label, qty, total });
      }
    }

    const discount = subtotal * 0.38;
    const net = subtotal - discount;

    return { lines, subtotal, discount, net };
  }, [data.quantities, data.accessories]);

  const handleContinue = () => {
    addXP(100);
    nextStep();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
    >
      <div className="text-center mb-6">
        <p className="text-teal text-xs font-bold tracking-widest mb-2">STEP 6 OF 7</p>
        <h2 className="text-2xl md:text-3xl font-syne font-bold text-white mb-2">
          Enter Your Quantities
        </h2>
        <p className="text-lgray text-sm">Estimates auto-calculate as you type</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Left - Inputs */}
        <div className="lg:col-span-3">
          <Card className="p-6">
            <div className="space-y-3">
              {quantityFields.map((field) => (
                <div key={field.key} className="flex items-center gap-3">
                  <label className="flex-1 text-sm text-lgray font-dm">{field.label}</label>
                  <div className="relative w-32">
                    <input
                      type="number"
                      min="0"
                      value={data.quantities[field.key] || ''}
                      onChange={(e) => updateQty(field.key, e.target.value)}
                      placeholder="0"
                      className="w-full px-3 py-2 bg-surface border border-dgray rounded-lg text-teal text-right font-mono text-lg focus:border-teal focus:outline-none"
                    />
                  </div>
                  <span className="text-xs text-lgray/60 font-mono w-36 text-right hidden md:block">{field.hint}</span>
                </div>
              ))}
            </div>

            <div className="mt-6 pt-4 border-t border-dgray/50">
              <p className="text-sm text-lgray font-bold mb-3">Include Accessories:</p>
              <div className="flex flex-wrap gap-2 mb-4">
                {accessoryFields.map((acc) => (
                  <ToggleChip
                    key={acc.key}
                    label={acc.label}
                    hint={acc.hint}
                    active={acc.key in data.accessories}
                    onToggle={() => toggleAccessory(acc.key)}
                  />
                ))}
              </div>
              {accessoryFields.filter(a => a.key in data.accessories).map((acc) => (
                <div key={acc.key} className="flex items-center gap-3 mb-2">
                  <label className="flex-1 text-sm text-lgray">{acc.label}</label>
                  <input
                    type="number"
                    min="0"
                    value={data.accessories[acc.key] || ''}
                    onChange={(e) => updateAccessoryQty(acc.key, e.target.value)}
                    placeholder="0"
                    className="w-24 px-3 py-2 bg-surface border border-dgray rounded-lg text-teal text-right font-mono focus:border-teal focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Right - Live Estimate */}
        <div className="lg:col-span-2">
          <Card className="p-6 sticky top-36">
            <h3 className="text-teal font-bold text-sm mb-4">📊 Live Estimate</h3>
            <div className="space-y-2">
              {liveEstimate.lines.map((line, i) => (
                <div key={i} className="flex justify-between text-sm">
                  <span className="text-lgray">{line.label} × {line.qty}</span>
                  <span className="text-white font-mono">${line.total.toLocaleString(undefined, { minimumFractionDigits: 0 })}</span>
                </div>
              ))}
            </div>
            {liveEstimate.lines.length > 0 && (
              <>
                <div className="border-t border-teal/30 my-4" />
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-lgray">List Price Total</span>
                    <span className="text-white font-bold">${liveEstimate.subtotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-lgray">38% Trade Discount</span>
                    <span className="text-teal">-${liveEstimate.discount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold mt-2">
                    <span className="text-lgray">Your Net Estimate</span>
                    <span className="text-teal">~${liveEstimate.net.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                  </div>
                </div>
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

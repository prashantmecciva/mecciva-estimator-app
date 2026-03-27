import { motion } from 'framer-motion';
import { useWizardStore } from '../../store/wizardStore';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { useState } from 'react';

const systems = [
  { id: 'curtainWall', icon: '🏢', name: 'Curtain Wall', desc: 'STC-31 · T-500 by Arcadia', color: 'teal' },
  { id: 'storefront', icon: '🏪', name: 'Storefront', desc: 'AFG-451 · Thermally Broken', color: 'teal' },
  { id: 'doors', icon: '🚪', name: 'Doors & Frames', desc: 'Heavy Duty · 6061-T6', color: 'amber' },
  { id: 'windows', icon: '🪟', name: 'Windows', desc: 'T-200E · Single Hung', color: 'purple' },
  { id: 'folding', icon: '🏗️', name: 'Folding System', desc: 'Panoramic · Signature Series', color: 'green' },
];

export function Step3System() {
  const { data, updateData, nextStep, prevStep, addXP } = useWizardStore();
  const [error, setError] = useState('');

  const toggleSystem = (id: string) => {
    const current = data.systemTypes;
    const updated = current.includes(id)
      ? current.filter(s => s !== id)
      : [...current, id];
    updateData({ systemTypes: updated });
    setError('');
  };

  const handleContinue = () => {
    if (data.systemTypes.length === 0) {
      setError('Please select at least one system');
      return;
    }
    addXP(50);
    nextStep();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-4xl mx-auto"
    >
      <div className="text-center mb-6">
        <p className="text-teal text-xs font-bold tracking-widest mb-2">STEP 3 OF 7</p>
        <h2 className="text-2xl md:text-3xl font-syne font-bold text-white mb-2">
          What glazing system do you need?
        </h2>
        <p className="text-lgray text-sm font-dm">
          Select one or more — your estimate will cover all selected systems.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {systems.map((sys) => {
          const selected = data.systemTypes.includes(sys.id);
          return (
            <motion.div
              key={sys.id}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => toggleSystem(sys.id)}
              className={`
                relative bg-card rounded-xl p-5 cursor-pointer transition-all duration-200 border-2
                ${selected ? 'border-teal' : 'border-dgray/50 hover:border-lgray/30'}
              `}
            >
              {selected && (
                <div className="absolute top-2 right-2 w-5 h-5 bg-teal rounded-full flex items-center justify-center">
                  <span className="text-navy text-xs font-bold">✓</span>
                </div>
              )}
              <div className="text-3xl mb-3">{sys.icon}</div>
              <h3 className="text-white font-bold text-sm mb-1">{sys.name}</h3>
              <p className="text-lgray text-xs">{sys.desc}</p>
            </motion.div>
          );
        })}
      </div>

      {error && <p className="text-red text-sm text-center mt-3">{error}</p>}

      <div className="flex justify-center gap-3 mt-6">
        <Button variant="ghost" onClick={prevStep}>← Back</Button>
        <Button onClick={handleContinue}>Continue →</Button>
      </div>
    </motion.div>
  );
}

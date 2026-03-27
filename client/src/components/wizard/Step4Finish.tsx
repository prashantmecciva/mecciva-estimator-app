import { motion } from 'framer-motion';
import { useWizardStore } from '../../store/wizardStore';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { useState } from 'react';

const finishes = [
  { id: 'mill', name: 'Mill Finish', desc: 'Standard aluminum' },
  { id: 'kynar', name: '70% Kynar 500 PVDF', desc: 'Premium weather resistant' },
  { id: 'powder_std', name: 'Powder Coat (Standard)', desc: 'Durable colored finish' },
  { id: 'powder_custom', name: 'Powder Coat (Custom)', desc: 'Custom color match' },
  { id: 'anodized_clear', name: 'Clear Anodized', desc: 'Corrosion resistant' },
  { id: 'bronze', name: 'Dark Bronze', desc: 'Classic dark finish' },
];

export function Step4Finish() {
  const { data, updateData, nextStep, prevStep, addXP } = useWizardStore();
  const [error, setError] = useState('');

  const handleContinue = () => {
    if (!data.finishType) {
      setError('Please select a finish type');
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
      className="max-w-3xl mx-auto"
    >
      <div className="text-center mb-6">
        <p className="text-teal text-xs font-bold tracking-widest mb-2">STEP 4 OF 7</p>
        <h2 className="text-2xl md:text-3xl font-syne font-bold text-white mb-2">
          Choose your finish type
        </h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {finishes.map((finish) => {
          const selected = data.finishType === finish.id;
          return (
            <motion.div
              key={finish.id}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => { updateData({ finishType: finish.id }); setError(''); }}
              className={`
                bg-card rounded-xl p-5 cursor-pointer transition-all duration-200 border-2
                ${selected ? 'border-teal' : 'border-dgray/50 hover:border-lgray/30'}
              `}
            >
              <h3 className="text-white font-bold text-sm mb-1">{finish.name}</h3>
              <p className="text-lgray text-xs">{finish.desc}</p>
            </motion.div>
          );
        })}
      </div>

      {data.finishType === 'powder_custom' && (
        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mt-4">
          <Input
            label="What color?"
            placeholder="e.g. RAL 7016 Anthracite Grey"
            value={data.customColor}
            onChange={(e) => updateData({ customColor: e.target.value })}
          />
        </motion.div>
      )}

      {error && <p className="text-red text-sm text-center mt-3">{error}</p>}

      <div className="flex justify-center gap-3 mt-6">
        <Button variant="ghost" onClick={prevStep}>← Back</Button>
        <Button onClick={handleContinue}>Continue →</Button>
      </div>
    </motion.div>
  );
}

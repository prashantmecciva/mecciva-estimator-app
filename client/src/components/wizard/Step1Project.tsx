import { useState } from 'react';
import { motion } from 'framer-motion';
import { useWizardStore } from '../../store/wizardStore';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Card } from '../ui/Card';

export function Step1Project() {
  const { data, updateData, nextStep, addXP } = useWizardStore();
  const [error, setError] = useState('');

  const handleContinue = () => {
    if (!data.projectName.trim()) {
      setError('Please enter a project name');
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
      className="max-w-xl mx-auto"
    >
      <Card className="p-8">
        <p className="text-teal text-xs font-bold tracking-widest mb-3">STEP 1 OF 7</p>
        <h2 className="text-2xl md:text-3xl font-syne font-bold text-white mb-2">
          What's your project name?
        </h2>
        <p className="text-lgray text-sm mb-6 font-dm">
          Enter the job site or project to get your instant quote.
        </p>
        <Input
          placeholder="e.g. Studio City Gym Curtain Wall"
          value={data.projectName}
          onChange={(e) => { updateData({ projectName: e.target.value }); setError(''); }}
          onKeyDown={(e) => e.key === 'Enter' && handleContinue()}
          error={error}
          autoFocus
        />
        <Button onClick={handleContinue} fullWidth className="mt-6">
          Let's Build Your Quote →
        </Button>
        <p className="text-center text-xs text-lgray mt-4">🔒 Your data is private & secure</p>
      </Card>

      {/* Pro Tip */}
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.3 }}
        className="mt-4 border border-amber/30 rounded-xl p-4 bg-amber/5"
      >
        <p className="text-amber font-bold text-sm mb-1">💡 Pro Tip</p>
        <p className="text-lgray text-xs">Have your RFQ or scope of work ready for faster results!</p>
      </motion.div>
    </motion.div>
  );
}

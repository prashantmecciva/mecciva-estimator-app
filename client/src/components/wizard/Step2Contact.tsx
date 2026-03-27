import { useState } from 'react';
import { motion } from 'framer-motion';
import { useWizardStore } from '../../store/wizardStore';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Card } from '../ui/Card';

export function Step2Contact() {
  const { data, updateData, nextStep, prevStep, addXP } = useWizardStore();
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleContinue = () => {
    const newErrors: Record<string, string> = {};
    if (!data.contactName.trim()) newErrors.name = 'Name is required';
    if (!data.contactEmail.trim()) newErrors.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.contactEmail)) newErrors.email = 'Invalid email format';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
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
        <p className="text-teal text-xs font-bold tracking-widest mb-3">STEP 2 OF 7</p>
        <h2 className="text-2xl md:text-3xl font-syne font-bold text-white mb-2">
          Who should we send this to?
        </h2>
        <p className="text-lgray text-sm mb-6 font-dm">
          We'll email your completed quote to this address.
        </p>
        <div className="space-y-4">
          <Input
            label="Your Name"
            placeholder="e.g. John Smith"
            value={data.contactName}
            onChange={(e) => { updateData({ contactName: e.target.value }); setErrors(prev => ({ ...prev, name: '' })); }}
            error={errors.name}
            autoFocus
          />
          <Input
            label="Email Address"
            type="email"
            placeholder="e.g. john@amglazing.com"
            value={data.contactEmail}
            onChange={(e) => { updateData({ contactEmail: e.target.value }); setErrors(prev => ({ ...prev, email: '' })); }}
            error={errors.email}
          />
        </div>
        <div className="flex gap-3 mt-6">
          <Button variant="ghost" onClick={prevStep}>← Back</Button>
          <Button onClick={handleContinue} fullWidth>Continue →</Button>
        </div>
      </Card>

      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.3 }}
        className="mt-4 border border-amber/30 rounded-xl p-4 bg-amber/5"
      >
        <p className="text-amber font-bold text-sm mb-1">💡 Pro Tip</p>
        <p className="text-lgray text-xs">Use your company email to receive quotes directly in your work inbox.</p>
      </motion.div>
    </motion.div>
  );
}

import { motion } from 'framer-motion';
import { useWizardStore } from '../../store/wizardStore';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { ToggleChip } from '../ui/ToggleChip';

export function Step7Extras() {
  const { data, updateData, prevStep, addXP } = useWizardStore();

  const handleGenerate = () => {
    addXP(50);
    // Parent handles navigation to processing screen
    window.dispatchEvent(new CustomEvent('wizard-generate'));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-xl mx-auto"
    >
      <Card className="p-8">
        <p className="text-teal text-xs font-bold tracking-widest mb-3">STEP 7 OF 7</p>
        <h2 className="text-2xl md:text-3xl font-syne font-bold text-white mb-2">
          Anything else to include?
        </h2>
        <p className="text-lgray text-sm mb-6 font-dm">
          Optional add-ons and special notes for your quote.
        </p>

        <div className="flex flex-wrap gap-3 mb-6">
          <ToggleChip
            label="Glass by others"
            active={data.glassByOthers}
            onToggle={() => updateData({ glassByOthers: !data.glassByOthers })}
          />
          <ToggleChip
            label="Shop drawings needed"
            active={data.shopDrawings}
            onToggle={() => updateData({ shopDrawings: !data.shopDrawings })}
          />
        </div>

        <div className="mb-6">
          <label className="block text-sm text-lgray mb-1.5">Special Finish Notes</label>
          <textarea
            value={data.specialFinishNotes}
            onChange={(e) => updateData({ specialFinishNotes: e.target.value })}
            placeholder="Any additional notes, specifications, or requirements..."
            rows={3}
            className="w-full px-4 py-3 bg-surface border border-dgray rounded-lg text-white text-sm placeholder-lgray/50 focus:border-teal focus:outline-none resize-none"
          />
        </div>

        <div className="mb-6">
          <label className="block text-sm text-lgray mb-1.5">General Notes</label>
          <textarea
            value={data.notes}
            onChange={(e) => updateData({ notes: e.target.value })}
            placeholder="e.g. Deliver to site by August 15..."
            rows={3}
            className="w-full px-4 py-3 bg-surface border border-dgray rounded-lg text-white text-sm placeholder-lgray/50 focus:border-teal focus:outline-none resize-none"
          />
        </div>

        <div className="flex gap-3">
          <Button variant="ghost" onClick={prevStep}>← Back</Button>
          <Button onClick={handleGenerate} fullWidth className="text-base">
            Generate My Mecciva Quote 🚀
          </Button>
        </div>
      </Card>
    </motion.div>
  );
}

import { motion } from 'framer-motion';
import { useWizardStore } from '../../store/wizardStore';
import { Button } from '../ui/Button';

export function Step5Thermal() {
  const { data, updateData, nextStep, prevStep, addXP } = useWizardStore();

  const handleSelect = (val: boolean) => {
    updateData({ thermalBreak: val });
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
      <div className="text-center mb-6">
        <p className="text-teal text-xs font-bold tracking-widest mb-2">STEP 5 OF 7</p>
        <h2 className="text-2xl md:text-3xl font-syne font-bold text-white mb-2">
          Do you need thermally broken framing?
        </h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <motion.div
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => handleSelect(true)}
          className={`
            bg-card rounded-xl p-6 cursor-pointer border-2 transition-all
            ${data.thermalBreak === true ? 'border-teal' : 'border-dgray/50 hover:border-lgray/30'}
          `}
        >
          <div className="text-3xl mb-3">✅</div>
          <h3 className="text-white font-bold text-lg mb-1">Yes</h3>
          <p className="text-lgray text-xs">Recommended for STC-31. Adds thermal catalog items (TH443PD, TG523PD, etc.)</p>
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => handleSelect(false)}
          className={`
            bg-card rounded-xl p-6 cursor-pointer border-2 transition-all
            ${data.thermalBreak === false ? 'border-teal' : 'border-dgray/50 hover:border-lgray/30'}
          `}
        >
          <div className="text-3xl mb-3">❌</div>
          <h3 className="text-white font-bold text-lg mb-1">No</h3>
          <p className="text-lgray text-xs">Standard framing without thermal break</p>
        </motion.div>
      </div>

      <div className="flex justify-center mt-6">
        <Button variant="ghost" onClick={prevStep}>← Back</Button>
      </div>
    </motion.div>
  );
}

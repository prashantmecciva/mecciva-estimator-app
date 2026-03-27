import { motion } from 'framer-motion';
import { Card } from '../ui/Card';

interface UploadChoiceProps {
  onChooseWizard: () => void;
  onChooseUpload: () => void;
}

export function UploadChoice({ onChooseWizard, onChooseUpload }: UploadChoiceProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-3xl mx-auto"
    >
      <div className="text-center mb-8">
        <h2 className="text-3xl font-syne font-bold text-white mb-2">How would you like to start?</h2>
        <p className="text-lgray text-sm">Choose the path that works best for your project</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <motion.div
          whileHover={{ scale: 1.03, borderColor: '#00D4FF' }}
          whileTap={{ scale: 0.98 }}
          onClick={onChooseWizard}
          className="bg-card rounded-xl p-8 cursor-pointer border-2 border-dgray/50 hover:border-teal transition-all text-center"
        >
          <div className="text-5xl mb-4">📝</div>
          <h3 className="text-white font-syne font-bold text-xl mb-2">Build Step-by-Step</h3>
          <p className="text-lgray text-sm mb-4">Answer guided questions to build your estimate with system matching</p>
          <span className="inline-block bg-teal/15 text-teal px-3 py-1 rounded-full text-xs font-bold">+50 XP per step</span>
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.03, borderColor: '#FF9500' }}
          whileTap={{ scale: 0.98 }}
          onClick={onChooseUpload}
          className="bg-card rounded-xl p-8 cursor-pointer border-2 border-dgray/50 hover:border-amber transition-all text-center"
        >
          <div className="text-5xl mb-4">📸</div>
          <h3 className="text-white font-syne font-bold text-xl mb-2">Upload Requirements</h3>
          <p className="text-lgray text-sm mb-4">Upload handwritten notes, RFQ docs, or take a photo — AI reads it</p>
          <span className="inline-block bg-amber/15 text-amber px-3 py-1 rounded-full text-xs font-bold">+200 XP instant</span>
        </motion.div>
      </div>
    </motion.div>
  );
}

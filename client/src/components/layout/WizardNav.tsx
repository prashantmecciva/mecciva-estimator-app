import { MeccivaBrand } from '../shared/MeccivaLogo';
import { useWizardStore } from '../../store/wizardStore';
import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';

const stepLabels = ['Project', 'Contact', 'System', 'Finish', 'Thermal', 'Qty', 'Extras'];

export function WizardNav() {
  const { currentStep, xp } = useWizardStore();
  const [displayXP, setDisplayXP] = useState(xp);

  useEffect(() => {
    if (xp !== displayXP) {
      const diff = xp - displayXP;
      const step = Math.ceil(diff / 10);
      const interval = setInterval(() => {
        setDisplayXP(prev => {
          const next = prev + step;
          if (next >= xp) {
            clearInterval(interval);
            return xp;
          }
          return next;
        });
      }, 30);
      return () => clearInterval(interval);
    }
  }, [xp]);

  return (
    <nav className="bg-navy border-b border-dgray/50 px-6 py-3 sticky top-0 z-50">
      <div className="flex items-center justify-between max-w-6xl mx-auto">
        <MeccivaBrand />

        {/* Progress bar */}
        <div className="hidden md:block flex-1 mx-8">
          <div className="h-1.5 bg-dgray rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-teal rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${(currentStep / 7) * 100}%` }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
            />
          </div>
        </div>

        {/* XP Counter */}
        <motion.div
          className="flex items-center gap-1.5 bg-amber/15 border border-amber/30 rounded-full px-3 py-1"
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 0.3 }}
          key={xp}
        >
          <span className="text-amber text-sm">⚡</span>
          <AnimatePresence mode="wait">
            <motion.span
              key={displayXP}
              className="text-amber font-bold text-sm font-mono"
              initial={{ y: -10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 10, opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              {displayXP}
            </motion.span>
          </AnimatePresence>
          <span className="text-amber text-xs">XP</span>
        </motion.div>
      </div>

      {/* Step Dots */}
      <div className="max-w-2xl mx-auto mt-3">
        <p className="text-center text-xs text-lgray mb-2 font-dm">
          Step {currentStep} of 7 — {stepLabels[currentStep - 1]}
        </p>
        <div className="flex items-center justify-center gap-1">
          {stepLabels.map((label, i) => {
            const step = i + 1;
            const isActive = step === currentStep;
            const isCompleted = step < currentStep;
            return (
              <div key={step} className="flex items-center">
                <div
                  className={`
                    w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold transition-all duration-300
                    ${isCompleted ? 'bg-green text-navy' : isActive ? 'bg-teal text-navy' : 'bg-dgray text-lgray'}
                  `}
                >
                  {isCompleted ? '✓' : step}
                </div>
                {i < stepLabels.length - 1 && (
                  <div className={`w-6 h-0.5 ${isCompleted ? 'bg-green' : 'bg-dgray'} mx-0.5`} />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </nav>
  );
}

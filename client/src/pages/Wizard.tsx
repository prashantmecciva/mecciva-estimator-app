import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { WizardNav } from '../components/layout/WizardNav';
import { Footer } from '../components/layout/Footer';
import { ConcentricCirclesBg } from '../components/shared/ConcentricCirclesBg';
import { Step1Project } from '../components/wizard/Step1Project';
import { Step2Contact } from '../components/wizard/Step2Contact';
import { Step3SystemEnhanced } from '../components/wizard/Step3SystemEnhanced';
import { Step4Finish } from '../components/wizard/Step4Finish';
import { Step5Thermal } from '../components/wizard/Step5Thermal';
import { Step6Enhanced } from '../components/wizard/Step6Enhanced';
import { Step7Extras } from '../components/wizard/Step7Extras';
import { UploadChoice } from '../components/wizard/UploadChoice';
import { OCRUpload } from '../components/wizard/OCRUpload';
import { useWizardStore } from '../store/wizardStore';
import { wizardApi } from '../services/api';
import type { Estimate } from '../types';

const steps = [Step1Project, Step2Contact, Step3SystemEnhanced, Step4Finish, Step5Thermal, Step6Enhanced, Step7Extras];

export default function Wizard() {
  const { currentStep, data, addXP, setStep } = useWizardStore();
  const navigate = useNavigate();
  const [processing, setProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState(0);
  const [estimate, setEstimate] = useState<Estimate | null>(null);
  const [showChoice, setShowChoice] = useState(false);
  const [showOCR, setShowOCR] = useState(false);
  const [choiceHandled, setChoiceHandled] = useState(false);

  useEffect(() => {
    const handleGenerate = async () => {
      setProcessing(true);
      setProcessingStep(0);

      // Animate processing steps
      const intervals = [800, 1500, 2200, 2800];
      intervals.forEach((delay, i) => {
        setTimeout(() => setProcessingStep(i + 1), delay);
      });

      try {
        const { data: result } = await wizardApi.generate(data);
        addXP(300);
        setEstimate(result);
        setTimeout(() => {
          navigate(`/quote/${result.shareToken}`);
        }, 1000);
      } catch (error) {
        console.error('Generation failed:', error);
        setProcessing(false);
      }
    };

    window.addEventListener('wizard-generate', handleGenerate);
    return () => window.removeEventListener('wizard-generate', handleGenerate);
  }, [data, navigate, addXP]);

  // Handle OCR completion
  const handleOCRComplete = (est: any) => {
    addXP(200);
    navigate(`/quote/${est.shareToken}`);
  };

  // HIDDEN: Dual-path choice screen (feature disabled, code preserved)
  // To re-enable, uncomment the condition below:
  // useEffect(() => {
  //   if (currentStep === 3 && !choiceHandled && !showOCR && data.contactName) {
  //     setShowChoice(true);
  //   }
  // }, [currentStep, choiceHandled]);

  if (processing) {
    return <ProcessingScreen step={processingStep} />;
  }

  // Show OCR upload flow
  if (showOCR) {
    return (
      <div className="min-h-screen bg-navy flex flex-col">
        <WizardNav />
        <main className="flex-1 relative py-8 px-4">
          <ConcentricCirclesBg />
          <div className="relative z-10">
            <OCRUpload
              onBack={() => setShowOCR(false)}
              onComplete={handleOCRComplete}
            />
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // Show dual-path choice screen after step 2
  if (showChoice) {
    return (
      <div className="min-h-screen bg-navy flex flex-col">
        <WizardNav />
        <main className="flex-1 relative py-8 px-4">
          <ConcentricCirclesBg />
          <div className="relative z-10">
            <UploadChoice
              onChooseWizard={() => { setShowChoice(false); setChoiceHandled(true); }}
              onChooseUpload={() => { setShowChoice(false); setChoiceHandled(true); setShowOCR(true); }}
            />
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const StepComponent = steps[currentStep - 1];

  return (
    <div className="min-h-screen bg-navy flex flex-col">
      <WizardNav />
      <main className="flex-1 relative py-8 px-4">
        <ConcentricCirclesBg />
        <div className="relative z-10">
          <AnimatePresence mode="wait">
            <StepComponent key={currentStep} />
          </AnimatePresence>
        </div>
      </main>
      <Footer />
    </div>
  );
}

function ProcessingScreen({ step }: { step: number }) {
  const checklistItems = [
    'Analyzing: Curtain Wall STC-31 · OITC-26',
    'Mapping catalog items from Arcadia database',
    'Calculating quantities + 10% waste factor',
    'Applying 38% trade discount & CA sales tax...',
    'Generating MCQ reference & Excel workbook...',
  ];

  return (
    <div className="min-h-screen bg-navy flex items-center justify-center relative">
      <ConcentricCirclesBg />
      <div className="relative z-10 text-center max-w-lg mx-auto px-4">
        {/* Spinning ring with logo */}
        <div className="relative w-32 h-32 mx-auto mb-8">
          <div className="absolute inset-0 border-2 border-teal/30 rounded-full" />
          <div className="absolute inset-0 border-2 border-transparent border-t-teal rounded-full animate-spin" />
          <div className="absolute inset-4 border border-teal/20 rounded-full" />
          <div className="absolute inset-0 flex items-center justify-center">
            <svg width="40" height="40" viewBox="0 0 64 64" fill="none">
              <polygon points="32,4 60,18 60,46 32,60 4,46 4,18" fill="#0B1628" stroke="#00D4FF" strokeWidth="3" />
              <path d="M18 44V20L26 36L32 24L38 36L46 20V44" stroke="#00D4FF" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </svg>
          </div>
          {/* Orbiting dots */}
          {[0, 1, 2].map(i => (
            <div
              key={i}
              className="absolute w-2 h-2 bg-teal rounded-full"
              style={{
                animation: `orbit 2s linear infinite`,
                animationDelay: `${i * 0.66}s`,
                top: '50%',
                left: '50%',
              }}
            />
          ))}
        </div>

        <h2 className="text-white font-syne font-bold text-2xl md:text-3xl mb-2">
          Mecciva AI is Building Your Quote...
        </h2>
        <p className="text-lgray text-sm mb-8">
          Powered by Claude AI · Arcadia Catalog · 38% Trade Discount Applied
        </p>

        {/* Animated checklist */}
        <div className="text-left space-y-3 mb-8">
          {checklistItems.map((item, i) => (
            <div key={i} className="flex items-center gap-3">
              {i < step ? (
                <span className="text-teal">✓</span>
              ) : i === step ? (
                <span className="w-4 h-4 border-2 border-amber border-t-transparent rounded-full animate-spin" />
              ) : (
                <span className="w-4 h-4 rounded-full bg-dgray" />
              )}
              <span className={`text-sm ${i < step ? 'text-teal' : i === step ? 'text-amber' : 'text-lgray/50'}`}>
                {item}
              </span>
            </div>
          ))}
        </div>

        {step >= 3 && (
          <div className="inline-block bg-amber/15 border border-amber/30 rounded-full px-4 py-2 animate-bounce">
            <span className="text-amber font-bold text-sm">+300 XP INCOMING!</span>
          </div>
        )}
      </div>

      <style>{`
        @keyframes orbit {
          from { transform: translate(-50%, -50%) rotate(0deg) translateX(70px) rotate(0deg); }
          to { transform: translate(-50%, -50%) rotate(360deg) translateX(70px) rotate(-360deg); }
        }
      `}</style>
    </div>
  );
}

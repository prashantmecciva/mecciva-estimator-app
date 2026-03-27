import { create } from 'zustand';
import type { WizardData } from '../types';

interface WizardState {
  currentStep: number;
  xp: number;
  data: WizardData;
  setStep: (step: number) => void;
  nextStep: () => void;
  prevStep: () => void;
  addXP: (amount: number) => void;
  updateData: (partial: Partial<WizardData>) => void;
  reset: () => void;
}

const initialData: WizardData = {
  projectName: '',
  contactName: '',
  contactEmail: '',
  systemTypes: [],
  finishType: '',
  customColor: '',
  thermalBreak: false,
  quantities: {},
  accessories: {},
  notes: '',
  glassByOthers: false,
  shopDrawings: false,
  specialFinishNotes: '',
};

export const useWizardStore = create<WizardState>((set) => ({
  currentStep: 1,
  xp: 0,
  data: { ...initialData },
  setStep: (step) => set({ currentStep: step }),
  nextStep: () => set((s) => ({ currentStep: Math.min(s.currentStep + 1, 7) })),
  prevStep: () => set((s) => ({ currentStep: Math.max(s.currentStep - 1, 1) })),
  addXP: (amount) => set((s) => ({ xp: s.xp + amount })),
  updateData: (partial) => set((s) => ({ data: { ...s.data, ...partial } })),
  reset: () => set({ currentStep: 1, xp: 0, data: { ...initialData } }),
}));

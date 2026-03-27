import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useWizardStore } from '../../store/wizardStore';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import axios from 'axios';

const categories = [
  { id: 'curtainWall', icon: '🏢', name: 'Curtain Wall', color: 'teal' },
  { id: 'storefront', icon: '🏪', name: 'Storefront', color: 'teal' },
  { id: 'doors', icon: '🚪', name: 'Doors & Frames', color: 'amber' },
  { id: 'windows', icon: '🪟', name: 'Windows', color: 'purple' },
  { id: 'folding', icon: '🏗️', name: 'Folding System', color: 'green' },
];

const standardWidths = ['2 1/4"', '2 1/2"', '3"', '4"'];
const standardDepths = ['2-11/16"', '4 3/4"', '5 1/2"', '6"', '7"', '7 1/2"', '10"'];

type Phase = 'category' | 'dimensions' | 'match';

interface SystemMatch {
  id: string;
  code: string;
  name: string;
  width: string;
  depth: string;
  exact: boolean;
  details: any[];
}

export function Step3SystemEnhanced() {
  const { data, updateData, nextStep, prevStep, addXP } = useWizardStore();
  const [phase, setPhase] = useState<Phase>('category');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [width, setWidth] = useState('2 1/2"');
  const [depth, setDepth] = useState('7"');
  const [exactMatches, setExactMatches] = useState<SystemMatch[]>([]);
  const [nearMatches, setNearMatches] = useState<SystemMatch[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCategorySelect = (catId: string) => {
    setSelectedCategory(catId);
    updateData({ systemTypes: [catId] });
    if (catId === 'curtainWall') {
      setPhase('dimensions');
    } else {
      addXP(50);
      nextStep();
    }
  };

  const handleDimensionSearch = async () => {
    setLoading(true);
    setError('');
    try {
      const { data: result } = await axios.get('/api/systems/match/dimensions', {
        params: { width, depth },
      });
      setExactMatches(result.exactMatches || []);
      setNearMatches(result.nearMatches || []);
      setPhase('match');
    } catch {
      setError('Failed to search systems');
    } finally {
      setLoading(false);
    }
  };

  const handleSystemSelect = (system: SystemMatch) => {
    updateData({
      systemTypes: [selectedCategory],
      selectedSystem: system.code,
      selectedSystemData: system,
    } as any);
    addXP(50);
    nextStep();
  };

  // ═══ CATEGORY PHASE ═══
  if (phase === 'category') {
    return (
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl mx-auto">
        <div className="text-center mb-6">
          <p className="text-teal text-xs font-bold tracking-widest mb-2">STEP 3 OF 7</p>
          <h2 className="text-2xl md:text-3xl font-syne font-bold text-white mb-2">What glazing system do you need?</h2>
          <p className="text-lgray text-sm">Select a system category to continue</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {categories.map((cat) => (
            <motion.div
              key={cat.id}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => handleCategorySelect(cat.id)}
              className="bg-card rounded-xl p-5 cursor-pointer border-2 border-dgray/50 hover:border-teal transition-all text-center"
            >
              <div className="text-3xl mb-3">{cat.icon}</div>
              <h3 className="text-white font-bold text-sm">{cat.name}</h3>
            </motion.div>
          ))}
        </div>
        <div className="flex justify-center mt-6">
          <Button variant="ghost" onClick={prevStep}>← Back</Button>
        </div>
      </motion.div>
    );
  }

  // ═══ DIMENSIONS PHASE ═══
  if (phase === 'dimensions') {
    return (
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl mx-auto">
        <Card className="p-8">
          <p className="text-teal text-xs font-bold tracking-widest mb-3">STEP 3 OF 7</p>
          <h2 className="text-2xl font-syne font-bold text-white mb-2">What are your system dimensions?</h2>
          <p className="text-lgray text-sm mb-6">Enter width × depth or select standard sizes</p>

          <div className="grid grid-cols-2 gap-6 mb-6">
            <div>
              <label className="text-sm text-lgray mb-2 block">Width</label>
              <div className="flex flex-wrap gap-2">
                {standardWidths.map(w => (
                  <button key={w} onClick={() => setWidth(w)}
                    className={`px-3 py-2 rounded-lg text-sm border transition-all ${width === w ? 'bg-teal/15 border-teal text-teal' : 'border-dgray text-lgray hover:border-lgray'}`}>
                    {w}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-sm text-lgray mb-2 block">Depth</label>
              <div className="flex flex-wrap gap-2">
                {standardDepths.map(d => (
                  <button key={d} onClick={() => setDepth(d)}
                    className={`px-3 py-2 rounded-lg text-sm border transition-all ${depth === d ? 'bg-teal/15 border-teal text-teal' : 'border-dgray text-lgray hover:border-lgray'}`}>
                    {d}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-surface/50 rounded-lg p-3 mb-6">
            <p className="text-xs text-amber">🤖 AI Suggestion: Based on STC-31 / 1" glazing specs, we recommend <strong className="text-white">2½" × 7"</strong> — the T-500 series</p>
          </div>

          {error && <p className="text-red text-sm mb-3">{error}</p>}

          <div className="flex gap-3">
            <Button variant="ghost" onClick={() => setPhase('category')}>← Back</Button>
            <Button onClick={handleDimensionSearch} fullWidth disabled={loading}>
              {loading ? 'Searching...' : `Find Systems (${width} × ${depth})`}
            </Button>
          </div>
        </Card>
      </motion.div>
    );
  }

  // ═══ MATCH PHASE ═══
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl mx-auto">
      <div className="text-center mb-6">
        <p className="text-teal text-xs font-bold tracking-widest mb-2">STEP 3 OF 7</p>
        <h2 className="text-2xl font-syne font-bold text-white mb-2">Systems matching {width} × {depth}</h2>
      </div>

      {exactMatches.length > 0 && (
        <div className="mb-6">
          <p className="text-green text-xs font-bold mb-3">⭐ EXACT MATCH</p>
          {exactMatches.map((sys) => (
            <motion.div key={sys.id} whileHover={{ scale: 1.01 }}
              className="bg-card rounded-xl p-6 border-2 border-green/50 cursor-pointer hover:border-green transition-all mb-3"
              onClick={() => handleSystemSelect(sys)}>
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-amber font-mono font-bold text-lg">{sys.code}</h3>
                  <p className="text-white font-bold">{sys.name}</p>
                  <p className="text-lgray text-sm">Width: {sys.width} · Depth: {sys.depth} · {sys.details?.length || 5} Details</p>
                </div>
                <Button className="text-sm">Select This System</Button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {nearMatches.length > 0 && (
        <div>
          <p className="text-lgray text-xs font-bold mb-3">📐 Nearby alternatives</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {nearMatches.map((sys) => (
              <motion.div key={sys.id} whileHover={{ scale: 1.02 }}
                className="bg-card rounded-xl p-4 border border-dgray/50 cursor-pointer hover:border-teal transition-all"
                onClick={() => handleSystemSelect(sys)}>
                <h3 className="text-amber font-mono font-bold">{sys.code}</h3>
                <p className="text-white text-sm">{sys.name}</p>
                <p className="text-lgray text-xs">{sys.width} × {sys.depth}</p>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {exactMatches.length === 0 && nearMatches.length === 0 && (
        <Card className="p-6 text-center">
          <p className="text-lgray">No systems found for these dimensions.</p>
          <Button variant="ghost" onClick={() => setPhase('dimensions')} className="mt-3">Try different dimensions</Button>
        </Card>
      )}

      <div className="flex justify-center mt-6">
        <Button variant="ghost" onClick={() => setPhase('dimensions')}>← Change Dimensions</Button>
      </div>
    </motion.div>
  );
}

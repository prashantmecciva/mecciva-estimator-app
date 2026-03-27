import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { ConcentricCirclesBg } from '../shared/ConcentricCirclesBg';
import { MeccivaLogo } from '../shared/MeccivaLogo';
import axios from 'axios';
import toast from 'react-hot-toast';

interface OCRUploadProps {
  onBack: () => void;
  onComplete: (estimate: any) => void;
}

type Stage = 'upload' | 'processing' | 'confirm' | 'matching';

export function OCRUpload({ onBack, onComplete }: OCRUploadProps) {
  const [stage, setStage] = useState<Stage>('upload');
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [ocrResult, setOcrResult] = useState<any>(null);
  const [processingStep, setProcessingStep] = useState(0);
  const [editedText, setEditedText] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');

  const onDrop = useCallback((accepted: File[]) => {
    const newFiles = [...files, ...accepted].slice(0, 5);
    setFiles(newFiles);
    const newPreviews = newFiles.map(f => URL.createObjectURL(f));
    setPreviews(newPreviews);
  }, [files]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.jpg', '.jpeg', '.png', '.heic'], 'application/pdf': ['.pdf'] },
    maxSize: 10 * 1024 * 1024,
    maxFiles: 5,
  });

  const removeFile = (index: number) => {
    setFiles(f => f.filter((_, i) => i !== index));
    setPreviews(p => p.filter((_, i) => i !== index));
  };

  // Safe base64 encoding that handles large files
  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        // Remove the data URL prefix (e.g., "data:image/jpeg;base64,")
        const base64 = result.split(',')[1];
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleAnalyze = async () => {
    if (files.length === 0) { toast.error('Please upload at least one file'); return; }

    // Check file sizes - max 5MB each for reliable processing
    const oversized = files.filter(f => f.size > 5 * 1024 * 1024);
    if (oversized.length > 0) {
      toast.error(`${oversized[0].name} is too large (${(oversized[0].size / 1024 / 1024).toFixed(1)}MB). Max 5MB per file.`);
      return;
    }

    setStage('processing');
    setProcessingStep(0);

    try {
      // Convert files to base64 using FileReader (handles large files safely)
      const images = await Promise.all(files.map(async (file) => {
        const base64 = await fileToBase64(file);
        const mediaType = file.type || 'image/jpeg';
        return { data: base64, mediaType };
      }));

      // Animate steps
      const delays = [800, 2000, 3500, 5000];
      delays.forEach((d, i) => setTimeout(() => setProcessingStep(i + 1), d));

      const { data } = await axios.post('/api/ocr/analyze', { images }, { timeout: 60000 });
      setOcrResult(data);
      setEditedText(data.raw_text || JSON.stringify(data, null, 2));
      setStage('confirm');
    } catch (error: any) {
      console.error(error);
      const msg = error.response?.data?.error || 'Analysis failed. Please try again.';
      toast.error(msg);
      setStage('upload');
    }
  };

  const handleConfirm = async () => {
    setStage('matching');
    try {
      const { data } = await axios.post('/api/ocr/to-estimate', {
        ocrData: ocrResult,
        contactName,
        contactEmail,
      });
      setTimeout(() => onComplete(data), 1500);
    } catch (error) {
      toast.error('Failed to create estimate');
      setStage('confirm');
    }
  };

  // ═══ UPLOAD STAGE ═══
  if (stage === 'upload') {
    return (
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl mx-auto">
        <Card className="p-8">
          <p className="text-teal text-xs font-bold tracking-widest mb-3">📸 UPLOAD REQUIREMENTS</p>
          <h2 className="text-2xl font-syne font-bold text-white mb-2">Upload Your Requirements</h2>
          <p className="text-lgray text-sm mb-6">We'll read your handwritten notes, RFQ, or scope of work</p>

          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all ${
              isDragActive ? 'border-teal bg-teal/5' : 'border-dgray hover:border-lgray'
            }`}
          >
            <input {...getInputProps()} />
            <div className="text-4xl mb-3">📄</div>
            <p className="text-white font-bold mb-1">
              {isDragActive ? 'Drop files here...' : 'Drag & drop files here'}
            </p>
            <p className="text-lgray text-sm">or click to browse</p>
            <p className="text-lgray/60 text-xs mt-2">Supports: PDF, JPG, PNG, HEIC (max 10MB each)</p>
          </div>

          {/* Mobile camera button */}
          <div className="mt-4 text-center">
            <label className="inline-flex items-center gap-2 bg-surface px-4 py-2 rounded-lg cursor-pointer hover:bg-surface/80 transition-colors">
              <span className="text-lg">📷</span>
              <span className="text-sm text-lgray">Take Photo</span>
              <input
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) onDrop([file]);
                }}
              />
            </label>
          </div>

          {/* File previews */}
          {previews.length > 0 && (
            <div className="mt-6 grid grid-cols-3 sm:grid-cols-5 gap-3">
              {previews.map((url, i) => (
                <div key={i} className="relative group">
                  <img src={url} alt={`Upload ${i + 1}`} className="w-full h-20 object-cover rounded-lg border border-dgray" />
                  <button
                    onClick={(e) => { e.stopPropagation(); removeFile(i); }}
                    className="absolute -top-2 -right-2 w-5 h-5 bg-red rounded-full text-white text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Contact info */}
          <div className="mt-6 grid grid-cols-2 gap-3">
            <input
              placeholder="Your Name"
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              className="px-3 py-2 bg-surface border border-dgray rounded-lg text-white text-sm focus:border-teal focus:outline-none"
            />
            <input
              placeholder="Email"
              type="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              className="px-3 py-2 bg-surface border border-dgray rounded-lg text-white text-sm focus:border-teal focus:outline-none"
            />
          </div>

          <div className="flex gap-3 mt-6">
            <Button variant="ghost" onClick={onBack}>← Back</Button>
            <Button onClick={handleAnalyze} fullWidth disabled={files.length === 0}>
              🤖 Analyze with AI ({files.length} file{files.length !== 1 ? 's' : ''})
            </Button>
          </div>
        </Card>
      </motion.div>
    );
  }

  // ═══ PROCESSING STAGE ═══
  if (stage === 'processing') {
    const steps = [
      'Reading uploaded document...',
      'Recognizing handwritten text...',
      'Extracting specifications & quantities...',
      'Matching to Arcadia catalog...',
      'Building estimate preview...',
    ];
    return (
      <div className="min-h-[60vh] flex items-center justify-center relative">
        <ConcentricCirclesBg />
        <div className="relative z-10 text-center max-w-lg mx-auto px-4">
          <div className="relative w-28 h-28 mx-auto mb-8">
            <div className="absolute inset-0 border-2 border-teal/30 rounded-full" />
            <div className="absolute inset-0 border-2 border-transparent border-t-teal rounded-full animate-spin" />
            <div className="absolute inset-0 flex items-center justify-center">
              <MeccivaLogo size={32} />
            </div>
          </div>
          <h2 className="text-white font-syne font-bold text-2xl mb-2">Analyzing Your Documents...</h2>
          <p className="text-lgray text-sm mb-8">Powered by Claude AI Vision</p>
          <div className="text-left space-y-3">
            {steps.map((step, i) => (
              <div key={i} className="flex items-center gap-3">
                {i < processingStep ? (
                  <span className="text-teal">✓</span>
                ) : i === processingStep ? (
                  <span className="w-4 h-4 border-2 border-amber border-t-transparent rounded-full animate-spin" />
                ) : (
                  <span className="w-4 h-4 rounded-full bg-dgray" />
                )}
                <span className={`text-sm ${i < processingStep ? 'text-teal' : i === processingStep ? 'text-amber' : 'text-lgray/50'}`}>
                  {step}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ═══ CONFIRM STAGE ═══
  if (stage === 'confirm') {
    return (
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-5xl mx-auto">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-syne font-bold text-white mb-2">🤖 Here's what we found — please confirm</h2>
          <p className="text-lgray text-sm">
            AI Confidence: <span className="text-green font-bold">{ocrResult?.confidence || 90}%</span>
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Image preview */}
          <Card className="p-4">
            <h3 className="text-teal font-bold text-sm mb-3">Uploaded Image</h3>
            {previews.length > 0 && (
              <img src={previews[0]} alt="Uploaded" className="w-full rounded-lg border border-dgray max-h-96 object-contain" />
            )}
          </Card>

          {/* Extracted data */}
          <Card className="p-4">
            <h3 className="text-teal font-bold text-sm mb-3">Extracted Data</h3>
            <div className="space-y-3 text-sm">
              {ocrResult?.job_name && (
                <div>
                  <span className="text-lgray">JOB: </span>
                  <span className="text-white font-bold">{ocrResult.job_name}</span>
                </div>
              )}
              {ocrResult?.systems?.map((sys: any, i: number) => (
                <div key={i} className="bg-surface rounded-lg p-3">
                  <p className="text-amber font-bold text-xs uppercase">{sys.type?.replace(/_/g, ' ')}</p>
                  {sys.specification && <p className="text-white text-xs mt-1">{sys.specification}</p>}
                  {sys.finish && <p className="text-lgray text-xs">Finish: {sys.finish}</p>}
                  {sys.alloy && <p className="text-lgray text-xs">Alloy: {sys.alloy}</p>}
                </div>
              ))}
              {ocrResult?.assemblies?.length > 0 && (
                <div>
                  <p className="text-lgray font-bold text-xs mb-1">Assemblies:</p>
                  {ocrResult.assemblies.map((a: any, i: number) => (
                    <p key={i} className="text-white text-xs">{a.quantity} S/L — {a.type} {a.length && `@${a.length}`}</p>
                  ))}
                </div>
              )}
              {ocrResult?.hardware?.length > 0 && (
                <div>
                  <p className="text-lgray font-bold text-xs mb-1">Hardware:</p>
                  {ocrResult.hardware.map((h: any, i: number) => (
                    <p key={i} className="text-white text-xs">{h.quantity} {h.unit} — {h.type?.replace(/_/g, ' ')}</p>
                  ))}
                </div>
              )}
            </div>
          </Card>
        </div>

        <div className="flex justify-center gap-3 mt-6">
          <Button variant="ghost" onClick={() => setStage('upload')}>← Re-upload</Button>
          <Button onClick={handleConfirm} className="text-base px-8">
            ✅ Yes, This is Correct — Generate Quote
          </Button>
        </div>
      </motion.div>
    );
  }

  // ═══ MATCHING STAGE ═══
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-lg mx-auto text-center py-16">
      <div className="relative w-28 h-28 mx-auto mb-6">
        <div className="absolute inset-0 border-2 border-transparent border-t-green rounded-full animate-spin" />
        <div className="absolute inset-0 flex items-center justify-center text-4xl">🎯</div>
      </div>
      <h2 className="text-white font-syne font-bold text-2xl mb-2">Catalog Matching Complete!</h2>
      <p className="text-lgray text-sm mb-4">Auto-generating your estimate with matched Arcadia parts...</p>
      <div className="inline-block bg-amber/15 border border-amber/30 rounded-full px-4 py-2 animate-bounce">
        <span className="text-amber font-bold text-sm">+200 XP EARNED!</span>
      </div>
    </motion.div>
  );
}

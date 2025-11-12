import React, { useState, useEffect, useCallback } from 'react';
import { CameraView } from './components/CameraView';
import { ResultDisplay } from './components/ResultDisplay';
import { LoadingSpinner } from './components/icons';
import { getRecyclingInstructions } from './services/geminiService';
import { type RecyclingInfo } from './types';

type View = 'camera' | 'loading' | 'result' | 'error';

const App: React.FC = () => {
  const [view, setView] = useState<View>('camera');
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [recyclingInfo, setRecyclingInfo] = useState<RecyclingInfo | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleCapture = (imageBase64: string) => {
    setCapturedImage(imageBase64);
    setView('loading');
  };

  const handleReset = () => {
    setView('camera');
    setCapturedImage(null);
    setRecyclingInfo(null);
    setError(null);
  };

  const handleCameraError = (errorMessage: string) => {
    setError(errorMessage);
    setView('error');
  };
  
  const processImage = useCallback(async () => {
    if (!capturedImage) return;

    try {
      setError(null);
      const info = await getRecyclingInstructions(capturedImage.split(',')[1]);
      setRecyclingInfo(info);
      setView('result');
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
      setView('error');
    }
  }, [capturedImage]);

  useEffect(() => {
    if (view === 'loading') {
      processImage();
    }
  }, [view, processImage]);

  return (
    <div className="h-screen w-screen bg-gray-900 flex flex-col items-center justify-center font-sans overflow-hidden">
      <div className="relative w-full h-full max-w-md mx-auto bg-black">
        {view === 'camera' && <CameraView onCapture={handleCapture} onCameraError={handleCameraError} />}
        
        {view === 'loading' && (
          <div className="w-full h-full flex flex-col justify-center items-center gap-4 text-center p-4">
            <LoadingSpinner className="w-16 h-16" />
            <h2 className="text-xl font-semibold">Analyzing Item...</h2>
            <p className="text-gray-400">Our AI is identifying your item and finding the best way to recycle it. This might take a moment.</p>
          </div>
        )}

        {view === 'result' && recyclingInfo && capturedImage && (
          <ResultDisplay info={recyclingInfo} image={capturedImage} onReset={handleReset} />
        )}
        
        {view === 'error' && (
           <div className="w-full h-full flex flex-col justify-center items-center gap-4 text-center p-6 bg-red-900/20">
            <h2 className="text-2xl font-bold text-red-400">An Error Occurred</h2>
            <p className="text-red-300">{error}</p>
            <button
              onClick={handleReset}
              className="mt-4 px-6 py-3 bg-red-500 hover:bg-red-600 text-white font-bold rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-red-400 focus:ring-opacity-50"
            >
              Try Again
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default App;

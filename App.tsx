import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { generateFirstElementSteps, generateLastElementSteps } from './services/quickSort';
import VisualizerPanel from './components/VisualizerPanel';
import { Play, Pause, RotateCcw, FastForward, SkipBack, ChevronLeft, ChevronRight, ArrowLeft, Shuffle, CheckCircle2, RefreshCw } from 'lucide-react';
import { SortStrategy } from './types';

const DEFAULT_ARRAY = [8, 3, 12, 7, 1, 15, 6, 9, 4, 11];

const App: React.FC = () => {
  // Data State
  const [arrayData, setArrayData] = useState<number[]>(DEFAULT_ARRAY);
  const [inputValue, setInputValue] = useState<string>(DEFAULT_ARRAY.join(', '));
  const [inputError, setInputError] = useState<string>('');

  // Application State
  const [selectedStrategy, setSelectedStrategy] = useState<SortStrategy | null>(null);

  // Animation State
  const [isPlaying, setIsPlaying] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState(1000); // ms per step
  const [showConclusion, setShowConclusion] = useState(false);

  // Generate Steps (Memoized)
  const firstPivotSteps = useMemo(() => generateFirstElementSteps(arrayData), [arrayData]);
  const lastPivotSteps = useMemo(() => generateLastElementSteps(arrayData), [arrayData]);

  // Derived State based on selection
  const activeSteps = useMemo(() => {
    if (selectedStrategy === 'FIRST_ELEMENT') return firstPivotSteps;
    if (selectedStrategy === 'LAST_ELEMENT') return lastPivotSteps;
    return [];
  }, [selectedStrategy, firstPivotSteps, lastPivotSteps]);

  const maxSteps = activeSteps.length;

  // Interval Ref for animation loop
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    // Only run the interval if playing AND not hovering AND we have steps
    if (isPlaying && !isHovering && maxSteps > 0) {
      timerRef.current = window.setInterval(() => {
        setCurrentStepIndex((prev) => {
          if (prev >= maxSteps - 1) {
            setIsPlaying(false);
            setShowConclusion(true);
            return prev;
          }
          return prev + 1;
        });
      }, playbackSpeed);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, isHovering, maxSteps, playbackSpeed]);

  // Handlers
  const handleSelectStrategy = (strategy: SortStrategy) => {
    setSelectedStrategy(strategy);
    setCurrentStepIndex(0);
    setIsPlaying(true); // Auto-start
    setShowConclusion(false);
  };

  const handleBackToMenu = () => {
    setIsPlaying(false);
    setSelectedStrategy(null);
    setCurrentStepIndex(0);
    setShowConclusion(false);
  };

  const handlePlayPause = useCallback(() => {
    if (currentStepIndex >= maxSteps - 1) {
      setCurrentStepIndex(0);
      setShowConclusion(false);
    }
    setIsPlaying(prev => !prev);
  }, [currentStepIndex, maxSteps]);

  const handleReset = () => {
    setIsPlaying(false);
    setCurrentStepIndex(0);
    setShowConclusion(false);
  };

  const handleSpeedChange = (speed: number) => {
    setPlaybackSpeed(speed);
  };
  
  const handleStepChange = useCallback((newIndex: number) => {
    if (maxSteps === 0) return;
    setIsPlaying(false); // Pause on manual navigation
    const validIndex = Math.max(0, Math.min(newIndex, maxSteps - 1));
    setCurrentStepIndex(validIndex);
    if (validIndex < maxSteps - 1) {
        setShowConclusion(false);
    }
  }, [maxSteps]);

  // Input Handling
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setInputValue(e.target.value);
      setInputError('');
  };

  const parseAndSetArray = () => {
      try {
          const numbers = inputValue.split(',')
              .map(s => s.trim())
              .filter(s => s !== '')
              .map(Number);
          
          if (numbers.some(isNaN)) {
              setInputError('Please enter valid numbers separated by commas.');
              return;
          }
          if (numbers.length < 3) {
              setInputError('Please enter at least 3 numbers.');
              return;
          }
          if (numbers.length > 30) {
              setInputError('Maximum 30 numbers allowed for visualization.');
              return;
          }

          setArrayData(numbers);
          setInputError('');
      } catch (err) {
          setInputError('Invalid input format.');
      }
  };

  const generateRandomArray = () => {
      const length = Math.floor(Math.random() * 10) + 8; // 8 to 17 elements
      const newArray = Array.from({ length }, () => Math.floor(Math.random() * 50) + 1);
      setArrayData(newArray);
      setInputValue(newArray.join(', '));
      setInputError('');
  };

  // Keyboard Navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!selectedStrategy) return;
      if (e.target instanceof HTMLInputElement) return; // Don't trigger if typing
      if (e.ctrlKey || e.altKey || e.metaKey) return;

      if (e.key === 'ArrowRight') {
        handleStepChange(currentStepIndex + 1);
      } else if (e.key === 'ArrowLeft') {
        handleStepChange(currentStepIndex - 1);
      } else if (e.key === ' ') {
        e.preventDefault(); 
        handlePlayPause();
      } else if (e.key === 'Escape') {
        handleBackToMenu();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentStepIndex, handleStepChange, handlePlayPause, selectedStrategy]);

  // Safe Step Access
  const currentStep = activeSteps[Math.min(currentStepIndex, activeSteps.length - 1)];

  return (
    <div className="h-screen bg-[#121212] text-white flex flex-col font-sans relative overflow-hidden">
      
      {/* Background Ambience */}
      <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-[#1a1a1a] to-[#000000] z-0 pointer-events-none" />

      {/* --- LANDING / SELECTION SCREEN --- */}
      {!selectedStrategy && (
         <div className="relative z-10 flex flex-col items-center justify-center h-full p-4 overflow-y-auto">
            <div className="max-w-4xl w-full text-center flex flex-col gap-6">
                <div>
                    <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400 mb-4">
                    Quick Sort
                    </h1>
                    
                    <p className="text-gray-300 text-base md:text-lg max-w-2xl mx-auto">
                        Quick Sort is a divide-and-conquer algorithm. Select a pivot strategy to visualize the process.
                    </p>
                </div>

                {/* Input Section */}
                <div className="bg-[#1e1e1e] p-6 rounded-2xl border border-gray-700 shadow-xl max-w-2xl mx-auto w-full">
                    <h3 className="text-white font-semibold mb-3 flex items-center justify-center gap-2">
                        <RefreshCw size={16} className="text-cyan-400" /> Input Data
                    </h3>
                    <div className="flex flex-col sm:flex-row gap-2 mb-2">
                        <input 
                            type="text" 
                            value={inputValue}
                            onChange={handleInputChange}
                            onBlur={parseAndSetArray}
                            onKeyDown={(e) => e.key === 'Enter' && parseAndSetArray()}
                            placeholder="e.g. 8, 3, 12, 7..."
                            className="flex-1 bg-black/30 border border-gray-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500 transition-colors font-mono text-sm"
                        />
                        <button 
                            onClick={generateRandomArray}
                            className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-white font-medium flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                        >
                            <Shuffle size={16} /> Randomize
                        </button>
                    </div>
                    {inputError && <p className="text-red-400 text-xs text-left">{inputError}</p>}
                    {!inputError && <p className="text-gray-500 text-xs text-left">Enter comma-separated numbers or click Randomize.</p>}
                </div>

                <div className="grid md:grid-cols-2 gap-4 md:gap-8 max-w-3xl mx-auto w-full">
                    {/* First Element Option */}
                    <button 
                        onClick={() => handleSelectStrategy('FIRST_ELEMENT')}
                        className="group relative flex flex-col items-center p-6 bg-[#1e1e1e] border border-gray-700 hover:border-blue-500 rounded-2xl shadow-xl transition-all duration-300 hover:transform hover:-translate-y-1"
                    >
                        <div className="w-12 h-12 rounded-full bg-blue-500/20 flex items-center justify-center mb-4 group-hover:bg-blue-500 group-hover:text-white transition-colors">
                            <ArrowLeft className="w-6 h-6 rotate-90 md:rotate-0" />
                        </div>
                        <h3 className="text-xl font-bold text-white mb-2">First Element Pivot</h3>
                        <p className="text-gray-400 text-xs leading-relaxed">
                            Selects start of range as pivot. Can be O(n²) on sorted data.
                        </p>
                    </button>

                    {/* Last Element Option */}
                    <button 
                         onClick={() => handleSelectStrategy('LAST_ELEMENT')}
                         className="group relative flex flex-col items-center p-6 bg-[#1e1e1e] border border-gray-700 hover:border-orange-500 rounded-2xl shadow-xl transition-all duration-300 hover:transform hover:-translate-y-1"
                    >
                        <div className="w-12 h-12 rounded-full bg-orange-500/20 flex items-center justify-center mb-4 group-hover:bg-orange-500 group-hover:text-white transition-colors">
                            <ArrowLeft className="w-6 h-6 -rotate-90 md:rotate-180" />
                        </div>
                        <h3 className="text-xl font-bold text-white mb-2">Last Element Pivot</h3>
                        <p className="text-gray-400 text-xs leading-relaxed">
                            Lomuto scheme. Last element as pivot. Common educational approach.
                        </p>
                    </button>
                </div>
            </div>
         </div>
      )}

      {/* --- VISUALIZATION SCREEN --- */}
      {selectedStrategy && (
        <>
            {/* Header */}
            <header className="relative z-10 w-full px-4 py-3 flex-shrink-0 flex items-center justify-between border-b border-white/10 bg-[#121212] shadow-sm">
                <div className="flex items-center gap-3">
                     <button 
                        onClick={handleBackToMenu}
                        className="p-1.5 hover:bg-white/10 rounded-full text-gray-400 hover:text-white transition-colors"
                        title="Back to Menu"
                     >
                        <ArrowLeft size={20} />
                     </button>
                     <div>
                        <h1 className="text-lg font-bold text-white leading-none">
                             {selectedStrategy === 'FIRST_ELEMENT' ? 'Pivot: First Element' : 'Pivot: Last Element'}
                        </h1>
                     </div>
                </div>
                <div className="hidden md:block text-gray-500 text-xs">
                     Created by: Muhammad Sheeraz
                </div>
            </header>

            {/* Main Content Area - FLEX GROW & OVERFLOW HIDDEN to fit screen */}
            <main 
                className="relative z-10 flex-1 flex flex-col p-2 md:p-4 w-full max-w-7xl mx-auto overflow-hidden min-h-0"
                onMouseEnter={() => setIsHovering(true)}
                onMouseLeave={() => setIsHovering(false)}
            >
                
                {/* Conclusion Overlay */}
                {showConclusion && (
                    <div className="absolute inset-0 z-40 flex items-center justify-center pointer-events-none">
                        <div className="max-w-xl p-6 bg-[#1e1e1e]/95 backdrop-blur-xl rounded-2xl border border-cyan-500/50 shadow-[0_0_50px_rgba(0,255,255,0.2)] text-center pointer-events-auto transform animate-in fade-in zoom-in duration-300 mx-4 flex flex-col">
                            <CheckCircle2 size={48} className="text-cyan-400 mx-auto mb-4" />
                            <h2 className="text-2xl font-bold text-white mb-2">Sorted!</h2>
                            <p className="text-gray-300 mb-6 text-sm">
                                Array sorted using <strong>{selectedStrategy === 'FIRST_ELEMENT' ? 'First Element' : 'Last Element'}</strong> pivot strategy.
                            </p>
                            <div className="flex gap-3 justify-center mb-6">
                                <button 
                                    onClick={handleReset}
                                    className="px-5 py-2 border border-white/30 hover:bg-white/10 rounded-full text-white transition-colors flex items-center gap-2 text-sm"
                                >
                                    <RotateCcw size={16} /> Replay
                                </button>
                                <button 
                                    onClick={handleBackToMenu}
                                    className="px-5 py-2 bg-blue-600 hover:bg-blue-700 rounded-full text-white font-semibold transition-colors shadow-lg text-sm"
                                >
                                    Change Data / Pivot
                                </button>
                            </div>
                            
                            <div className="pt-4 border-t border-white/10 text-xs text-left bg-black/20 p-3 rounded-lg">
                                <p className="mb-2">
                                    <span className="text-blue-400 font-bold">First Pivot:</span> Simple. Slow O(n²) on sorted data.
                                </p>
                                <p>
                                    <span className="text-orange-400 font-bold">Last Pivot:</span> Efficient on random. Slow O(n²) on sorted data.
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Visualization Panel - FLEX 1 to take available space */}
                <div className="flex-1 w-full h-full min-h-0">
                    <VisualizerPanel 
                        title={selectedStrategy === 'FIRST_ELEMENT' ? "Strategy: First Element" : "Strategy: Last Element"}
                        step={currentStep} 
                        isActive={isPlaying && !isHovering} 
                    />
                </div>

            </main>

            {/* Footer Controls - FIXED HEIGHT */}
            <footer className="relative z-10 p-3 border-t border-white/10 bg-[#121212] flex flex-col md:flex-row items-center justify-between gap-3 flex-shrink-0">
                
                {/* Progress Bar */}
                <div className="w-full md:w-1/3 flex flex-col gap-1">
                    <div className="flex justify-between text-[10px] text-gray-500">
                        <span>Progress</span>
                        <span>{Math.round((currentStepIndex / (maxSteps - 1)) * 100)}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-gray-800 rounded-full overflow-hidden cursor-pointer group" onClick={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect();
                        const x = e.clientX - rect.left;
                        const percentage = x / rect.width;
                        handleStepChange(Math.round(percentage * (maxSteps - 1)));
                    }}>
                        <div 
                            className="h-full bg-gradient-to-r from-blue-500 to-cyan-500 transition-all duration-300 ease-out relative"
                            style={{ width: `${(currentStepIndex / (maxSteps - 1)) * 100}%` }}
                        >
                        </div>
                    </div>
                </div>

                {/* Playback Controls */}
                <div className="flex items-center gap-2">
                    <button 
                        onClick={() => handleStepChange(currentStepIndex - 5)} 
                        className="p-2 hover:bg-white/10 rounded-full text-gray-400 hover:text-white transition-colors hidden sm:block"
                    >
                        <SkipBack size={16} />
                    </button>

                    <button 
                        onClick={() => handleStepChange(currentStepIndex - 1)} 
                        className="p-2 hover:bg-white/10 rounded-full text-white transition-colors border border-white/20 hover:border-white/50"
                        disabled={currentStepIndex === 0}
                    >
                        <ChevronLeft size={16} />
                    </button>
                    
                    <button 
                        onClick={handlePlayPause}
                        className="w-10 h-10 flex items-center justify-center bg-white text-black rounded-full hover:scale-105 transition-transform mx-1"
                    >
                        {isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" className="ml-0.5"/>}
                    </button>

                    <button 
                        onClick={() => handleStepChange(currentStepIndex + 1)} 
                        className="p-2 hover:bg-white/10 rounded-full text-white transition-colors border border-white/20 hover:border-white/50"
                        disabled={currentStepIndex >= maxSteps - 1}
                    >
                         <ChevronRight size={16} />
                    </button>

                    <button 
                        onClick={() => handleStepChange(currentStepIndex + 5)} 
                        className="p-2 hover:bg-white/10 rounded-full text-gray-400 hover:text-white transition-colors hidden sm:block"
                    >
                        <FastForward size={16} />
                    </button>
                </div>

                {/* Speed Controls */}
                <div className="flex items-center gap-2">
                    <span className="text-[10px] text-gray-500 uppercase tracking-wide">Speed</span>
                    <div className="flex bg-[#1e1e1e] rounded p-0.5 border border-gray-700">
                        {[2000, 1000, 500, 200].map((speed) => (
                            <button
                                key={speed}
                                onClick={() => handleSpeedChange(speed)}
                                className={`px-2 py-0.5 text-[10px] rounded transition-all ${playbackSpeed === speed ? 'bg-gray-700 text-white shadow-sm' : 'text-gray-400 hover:text-gray-200'}`}
                            >
                                {speed === 2000 ? '0.5x' : speed === 1000 ? '1x' : speed === 500 ? '2x' : '5x'}
                            </button>
                        ))}
                    </div>
                </div>

            </footer>
        </>
      )}
    </div>
  );
};

export default App;
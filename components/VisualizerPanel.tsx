import React, { useMemo } from 'react';
import { motion, AnimatePresence, Transition } from 'framer-motion';
import { SortStep, ElementState, RecursionNode } from '../types';
import { ArrowUp, ArrowDown } from 'lucide-react';

interface VisualizerPanelProps {
  title: string;
  step: SortStep;
  isActive: boolean;
}

const getColor = (state: ElementState, value: number) => {
  switch (state) {
    case 'pivot': return '#FF9500'; // Orange
    case 'smaller': return '#50C878'; // Green
    case 'larger': return '#9B59B6'; // Purple
    case 'sorted': return '#00FFFF'; // Cyan
    case 'comparing': return '#FFFF00'; // Yellow
    default: return '#4A90E2'; // Blue
  }
};

// Recursive Tree Component with Enhanced Visuals
const TreeVisualization: React.FC<{ node: RecursionNode }> = ({ node }) => {
  const isLeaf = !node.left && !node.right;
  
  // Status-based styling
  let borderColor = 'border-gray-700';
  let bgColor = 'bg-[#1e1e1e]';
  let textColor = 'text-gray-500';
  let shadow = 'shadow-none';
  let scale = 1;
  let lineColor = 'border-gray-700';

  if (node.status === 'active') {
    borderColor = 'border-orange-500';
    bgColor = 'bg-orange-500/20';
    textColor = 'text-orange-300 font-bold';
    shadow = 'shadow-[0_0_15px_rgba(249,115,22,0.4)]';
    scale = 1.1;
    lineColor = 'border-orange-500';
  } else if (node.status === 'completed') {
    borderColor = 'border-cyan-500/50';
    bgColor = 'bg-cyan-900/20';
    textColor = 'text-cyan-400';
    lineColor = 'border-cyan-500/30';
  } else {
    // Pending
    borderColor = 'border-gray-800';
    textColor = 'text-gray-600';
    bgColor = 'bg-gray-900/50';
  }

  // Common Transition
  const transition: Transition = { duration: 0.4, ease: "easeInOut" };

  return (
    <div className="flex flex-col items-center">
      {/* Node Content */}
      <motion.div
        layout
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale, opacity: 1 }}
        transition={transition}
        className={`relative z-10 px-2 py-1 border rounded-md text-[9px] md:text-[10px] font-mono whitespace-nowrap transition-all duration-300 ${borderColor} ${bgColor} ${textColor} ${shadow}`}
      >
        [{node.range.join(', ')}]
      </motion.div>
      
      {/* Connectors & Children */}
      {!isLeaf && (
        <>
            {/* Stem from Parent Down */}
            <motion.div 
                className={`w-px h-3 ${lineColor === 'border-gray-700' ? 'bg-gray-700' : (node.status === 'active' ? 'bg-orange-500' : 'bg-cyan-500/50')}`} 
                initial={{ height: 0 }}
                animate={{ height: 12 }}
                transition={transition}
            />

            <div className="flex items-start gap-1 relative px-1">
                
                {/* Left Child Branch */}
                {node.left && (
                   <div className="flex flex-col items-center relative">
                      {/* Connector Line Logic */}
                      {node.right && (
                          <motion.div 
                            className={`absolute top-0 right-0 w-[52%] h-3 border-t border-l rounded-tl-lg ${node.left.status === 'active' || node.status === 'active' ? 'border-orange-500/50' : (node.left.status === 'completed' ? 'border-cyan-500/30' : 'border-gray-700')}`}
                            style={{ 
                                right: '-0.5px',
                                borderWidth: '1px',
                                borderBottom: 'none',
                                borderRight: 'none'
                            }}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={transition}
                          />
                      )}
                      
                      {!node.right && (
                           <motion.div className={`w-px h-3 ${node.left.status === 'active' ? 'bg-orange-500' : 'bg-gray-700'}`} />
                      )}

                      <TreeVisualization node={node.left} />
                   </div>
                )}

                {/* Right Child Branch */}
                {node.right && (
                    <div className="flex flex-col items-center relative">
                       {/* Connector Line Logic */}
                       {node.left && (
                           <motion.div 
                             className={`absolute top-0 left-0 w-[52%] h-3 border-t border-r rounded-tr-lg ${node.right.status === 'active' || node.status === 'active' ? 'border-orange-500/50' : (node.right.status === 'completed' ? 'border-cyan-500/30' : 'border-gray-700')}`}
                             style={{ 
                                 left: '-0.5px',
                                 borderWidth: '1px',
                                 borderBottom: 'none',
                                 borderLeft: 'none' 
                             }}
                             initial={{ opacity: 0 }}
                             animate={{ opacity: 1 }}
                             transition={transition}
                           />
                       )}
                        {!node.left && (
                           <motion.div className={`w-px h-3 ${node.right.status === 'active' ? 'bg-orange-500' : 'bg-gray-700'}`} />
                      )}
                       <TreeVisualization node={node.right} />
                    </div>
                )}
            </div>
        </>
      )}
    </div>
  );
};

const VisualizerPanel: React.FC<VisualizerPanelProps> = ({ title, step, isActive }) => {
  // Dynamically calculate max value for scaling, ensure at least 1 to avoid division by zero
  const maxVal = useMemo(() => {
    const max = Math.max(...step.array.map(i => i.value), 10);
    return max;
  }, [step.array]);

  return (
    <div className={`flex flex-col h-full bg-[#1e1e1e] rounded-xl overflow-hidden border ${isActive ? 'border-[#333]' : 'border-transparent'} transition-colors duration-500`}>
      <div className="px-4 py-3 border-b border-gray-700 bg-[#1e1e1e]">
        <h2 className="text-lg md:text-xl font-bold text-white truncate">{title}</h2>
      </div>
      
      {/* Visualization Area - Flexible Height with added padding for labels and pointers */}
      <div className="flex-1 flex items-end justify-center gap-1 md:gap-2 relative px-4 pt-10 pb-10 bg-[#121212] shadow-inner overflow-hidden min-h-0">
        
        {/* Active Range Bracket */}
        {step.activeRange && (
             <motion.div 
                layout
                className="absolute top-2 border-t-2 border-l-2 border-r-2 border-white/20 rounded-t-lg pointer-events-none"
                initial={{ opacity: 0 }}
                animate={{ 
                    opacity: 1,
                    left: `${(step.activeRange[0] / step.array.length) * 100}%`,
                    width: `${((step.activeRange[1] - step.activeRange[0] + 1) / step.array.length) * 100}%`,
                    height: '100%'
                }}
                transition={{ duration: 0.3 }}
             />
        )}

        <AnimatePresence mode='popLayout'>
          {step.array.map((item, index) => {
            const heightPercentage = Math.max((item.value / maxVal) * 85, 5); // Ensure small values are visible
            const isPivot = step.pivotIndex === index;
            
            return (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ 
                    opacity: 1, 
                    y: 0,
                    backgroundColor: getColor(item.state, item.value),
                    scale: item.state === 'comparing' || item.state === 'pivot' ? 1.05 : 1
                }}
                transition={{ 
                    type: "spring", 
                    stiffness: 300, 
                    damping: 25,
                    duration: 0.4
                }}
                className="relative flex flex-col items-center justify-end w-full max-w-[40px] rounded-t-sm md:rounded-t-md min-w-[10px]"
                style={{ 
                    height: `${heightPercentage}%`,
                    boxShadow: isPivot ? '0 0 15px rgba(255, 149, 0, 0.6)' : 'none'
                }}
              >
                {/* Value Label - Positioned below the bar */}
                <span className="absolute -bottom-6 text-[10px] md:text-xs font-bold text-white truncate w-full text-center z-10">
                  {item.value}
                </span>

                {/* Pointers */}
                {step.leftPointer === index && (
                  <motion.div 
                    layoutId={`left-pointer-${title}`}
                    className="absolute -top-8 flex flex-col items-center z-10"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <span className="text-[9px] text-yellow-400 font-bold leading-none mb-0.5">L</span>
                    <ArrowDown className="w-4 h-4 text-yellow-400 fill-current" />
                  </motion.div>
                )}
                
                {step.rightPointer === index && (
                  <motion.div 
                    layoutId={`right-pointer-${title}`}
                    className="absolute -top-8 flex flex-col items-center z-10"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                     <span className="text-[9px] text-yellow-400 font-bold leading-none mb-0.5">R</span>
                    <ArrowDown className="w-4 h-4 text-yellow-400 fill-current" />
                  </motion.div>
                )}

                 {/* Pivot Indicator */}
                 {isPivot && (
                  <motion.div 
                    className="absolute bottom-1 w-1.5 h-1.5 rounded-full bg-white shadow-lg"
                    layoutId={`pivot-dot-${title}`}
                  />
                )}

              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Description Area */}
      <div className="flex-shrink-0 min-h-[2.5rem] flex flex-col items-center justify-center bg-white/5 border-t border-b border-white/5 px-2 py-1">
        <p className="text-center text-cyan-300 text-xs md:text-sm font-medium leading-tight">
          {step.description}
        </p>
      </div>

      {/* Recursion Tree Visualization - Fixed reasonable height */}
      <div className="flex-shrink-0 h-[30%] min-h-[120px] max-h-[200px] bg-[#121212] border-t border-gray-800 overflow-hidden flex flex-col relative">
        <div className="absolute top-2 left-2 z-10">
            <span className="text-[9px] uppercase tracking-wider font-semibold text-gray-500 bg-[#121212]/80 px-1 rounded">Recursion Tree</span>
        </div>
        <div className="flex-1 flex justify-center items-start overflow-auto custom-scrollbar pt-6 pb-2 px-4">
           {step.recursionTree && <TreeVisualization node={step.recursionTree} />}
        </div>
      </div>
    </div>
  );
};

export default VisualizerPanel;
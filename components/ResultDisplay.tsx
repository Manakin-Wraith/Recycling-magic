import React from 'react';
import { type RecyclingInfo } from '../types';
import { CheckCircleIcon, XCircleIcon } from './icons';

interface ResultDisplayProps {
  info: RecyclingInfo;
  image: string;
  onReset: () => void;
}

export const ResultDisplay: React.FC<ResultDisplayProps> = ({ info, image, onReset }) => {
  const cardBgClass = info.recyclable ? 'bg-green-800/20 border-green-500' : 'bg-red-800/20 border-red-500';
  const icon = info.recyclable ? <CheckCircleIcon className="w-8 h-8 text-green-400" /> : <XCircleIcon className="w-8 h-8 text-red-400" />;
  const statusText = info.recyclable ? 'Recyclable' : 'Not Recyclable';
  const statusTextColor = info.recyclable ? 'text-green-400' : 'text-red-400';

  return (
    <div className="w-full h-full bg-gray-900 flex flex-col overflow-y-auto">
      <div className="w-full h-64 md:h-80 flex-shrink-0">
        <img src={image} alt="Captured item" className="w-full h-full object-cover" />
      </div>
      
      <div className="p-4 md:p-6 flex-grow">
        <h1 className="text-3xl font-bold mb-2">{info.itemName}</h1>
        <p className="text-lg text-gray-400 mb-4">{info.material}</p>

        <div className={`border-l-4 p-4 rounded-r-lg mb-6 ${cardBgClass}`}>
          <div className="flex items-center gap-3">
            {icon}
            <span className={`text-xl font-bold ${statusTextColor}`}>{statusText}</span>
          </div>
        </div>
        
        <h2 className="text-xl font-semibold mb-2">Instructions</h2>
        <p className="text-gray-300 mb-4">{info.instructions}</p>
        
        {info.notes && (
          <>
            <h2 className="text-xl font-semibold mb-2">Important Notes</h2>
            <p className="text-gray-300">{info.notes}</p>
          </>
        )}
      </div>

      <div className="p-4 mt-auto sticky bottom-0 bg-gray-900/80 backdrop-blur-sm">
        <button
          onClick={onReset}
          className="w-full px-6 py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-colors text-lg focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-opacity-50"
        >
          Scan Another Item
        </button>
      </div>
    </div>
  );
};

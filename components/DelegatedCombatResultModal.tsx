
import React, { useEffect, useRef } from 'react';
import { DelegatedCombatOutcome } from '../types';

interface DelegatedCombatResultModalProps {
  isOpen: boolean;
  result: DelegatedCombatOutcome | null;
  onConfirm: () => void;
}

const DelegatedCombatResultModal: React.FC<DelegatedCombatResultModalProps> = ({
  isOpen,
  result,
  onConfirm,
}) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const confirmButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onConfirm(); // Or a specific close action if different from confirm
      } else if (event.key === 'Enter') {
        onConfirm();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      confirmButtonRef.current?.focus();
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onConfirm]);

  if (!isOpen || !result) {
    return null;
  }

  let outcomeColorClass = 'text-amber-300';
  if (result.victory) {
    outcomeColorClass = 'text-green-400';
  } else if (!result.escaped) {
    outcomeColorClass = 'text-red-400';
  }


  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center p-4 z-[100]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delegated-combat-result-modal-title"
    >
      <div
        ref={modalRef}
        className="bg-gradient-to-br from-slate-800 to-slate-850 p-6 rounded-lg shadow-2xl border-2 border-amber-600 w-full max-w-md"
      >
        <h2 id="delegated-combat-result-modal-title" className="text-2xl font-bold text-amber-400 mb-4 text-center font-cinzel">
          위임 전투 결과
        </h2>
        
        <div className="space-y-2 mb-4 text-sm">
          <p><strong>상대:</strong> <span className="text-red-300">{result.pirateShipName}</span></p>
          <p><strong>결과:</strong> <span className={outcomeColorClass}>{result.outcomeString}</span></p>
          <p><strong>함선 피해:</strong> <span className={result.playerDamageTaken > 0 ? "text-orange-400" : "text-green-400"}>{result.playerDamageTaken}</span></p>
          <p><strong>남은 내구도:</strong> <span className={result.playerCurrentHullAfterDamage <= 0 ? "text-red-500 font-bold" : "text-amber-200"}>{result.playerCurrentHullAfterDamage}</span></p>
        </div>

        {result.logSummary && result.logSummary.length > 0 && (
          <div className="mb-4">
            <h3 className="text-md font-semibold text-amber-300 mb-1">주요 전투 기록:</h3>
            <ul className="list-disc list-inside text-xs text-slate-300 space-y-0.5 max-h-24 overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-slate-600 scrollbar-track-slate-700">
              {result.logSummary.map((log, index) => (
                <li key={index}>{log}</li>
              ))}
            </ul>
          </div>
        )}
        
        <div className="flex justify-center mt-6">
          <button
            ref={confirmButtonRef}
            onClick={onConfirm}
            className="py-2.5 px-6 rounded-lg font-semibold bg-amber-500 hover:bg-amber-600 text-slate-900 transition-colors duration-150 ease-in-out shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-opacity-75 transform hover:scale-105"
            aria-label="확인"
          >
            확인
          </button>
        </div>
      </div>
    </div>
  );
};

export default DelegatedCombatResultModal;

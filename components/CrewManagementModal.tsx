
import React from 'react';
import { PlayerShip, CrewRole } from '../types'; // Adjusted path if types.ts is in ../../types from components dir

// This interface is defined in GameScreen.tsx, copied here for now.
// Ideally, it would be in types.ts if used by multiple components.
interface CalculatedPlayerShipStats {
  maxHull: number;
  maxCargo: number;
  cannons: number;
  sailingSpeed: number;
  combatManeuverability: number;
  discoveryRange: number;
  maxCrew: number;
  maxFood: number;
  officerSlots: number;
}

interface CrewManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
  playerShip: PlayerShip;
  calculatedShipStats: CalculatedPlayerShipStats;
  onDismissCrew: (crewId: string) => boolean;
  onAssignOfficer: (crewId: string, slotIndex: number) => boolean;
  onAssignCrewRole: (crewId: string, role: CrewRole) => void;
}

const CrewManagementModal: React.FC<CrewManagementModalProps> = ({
  isOpen,
  onClose,
  playerShip,
  calculatedShipStats,
  onDismissCrew,
  onAssignOfficer,
  onAssignCrewRole,
}) => {
  if (!isOpen) {
    return null;
  }

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-[60]" // Ensure z-index is high enough
      role="dialog"
      aria-modal="true"
      aria-labelledby="crew-management-modal-title"
      onClick={onClose} // Close on overlay click
    >
      <div 
        className="bg-gradient-to-br from-slate-800 to-slate-850 p-6 rounded-lg shadow-xl shadow-amber-900/30 max-w-2xl w-full border border-amber-700 text-amber-50 transform transition-all duration-300 ease-in-out"
        style={{ transform: isOpen ? 'scale(1)' : 'scale(0.95)', opacity: isOpen ? 1 : 0 }}
        onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside modal
      >
        <div className="flex justify-between items-center mb-4">
          <h2 id="crew-management-modal-title" className="text-2xl font-bold text-amber-400 font-cinzel">선원 관리</h2>
          <button 
            onClick={onClose} 
            className="text-amber-400 hover:text-amber-200 text-3xl leading-none p-1 rounded-full hover:bg-slate-700 transition-colors duration-150 ease-in-out"
            aria-label="닫기"
          >
            &times;
          </button>
        </div>
        
        {/* Placeholder content for crew management */}
        <div className="min-h-[300px] text-slate-300">
          <p className="mb-2"><strong>{playerShip.name}</strong> - 선원: {playerShip.crewMembers.length} / {calculatedShipStats.maxCrew}</p>
          <p className="italic">선원 목록, 해고, 장교 임명, 역할 변경 등의 기능이 여기에 표시될 예정입니다.</p>
          {/* Example of displaying a few crew members - can be expanded */}
          {playerShip.crewMembers.slice(0, 3).map(crew => (
            <div key={crew.id} className="p-2 my-1 bg-slate-700 rounded">
              {crew.name} ({crew.role}) - 급여: {crew.wage}G, 기술: {crew.skillLevel}
            </div>
          ))}
        </div>
        
        <div className="mt-6 text-right">
          <button 
            onClick={onClose} 
            className="bg-amber-600 hover:bg-amber-700 text-white font-semibold py-2 px-4 rounded transition-all duration-150 ease-in-out transform hover:scale-[1.03] shadow-md hover:shadow-lg"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
};

export default CrewManagementModal;

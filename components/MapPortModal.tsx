
import React from 'react';
import { Port, PortGood } from '../types';
import { ALL_GOODS, MIN_CREW_FOR_SAILING, FOOD_CONSUMPTION_PER_CREW_PER_DAY, RATIONS_SETTINGS_CONFIG, WAGE_DIVISOR } from '../constants'; // Added constants for travel cost display

interface MapPortModalProps {
  isOpen: boolean;
  port: Port | null;
  onClose: () => void;
  onSailRequest?: (portId: string) => Promise<boolean>; // Made sailing an async promise
  isPlayerAtSea?: boolean;
  playerShip?: any; // Simplified PlayerShip type for props, consider importing full type
  calculatedPlayerShipStats?: any; // Simplified for props
}

const MapPortModal: React.FC<MapPortModalProps> = ({ 
    isOpen, 
    port, 
    onClose, 
    onSailRequest, 
    isPlayerAtSea,
    playerShip, // Added
    calculatedPlayerShipStats // Added
}) => {
  if (!isOpen || !port) {
    return null;
  }

  const getGoodDetails = (portGood: PortGood) => {
    return ALL_GOODS.find(g => g.id === portGood.id);
  };

  const handleSailClick = async () => {
    if (onSailRequest && port) {
      const sailSuccess = await onSailRequest(port.id);
      if (sailSuccess) {
        onClose(); // Close modal only if sail initiated successfully
      }
    }
  };
  
  let travelDays = 0;
  let foodNeededForVoyage = 0;
  let wagesNeededForVoyage = 0;
  let canAffordVoyage = false;

  if (isPlayerAtSea && playerShip && calculatedPlayerShipStats && port) {
    // Simplified calculation for display, actual check is in useGameLogic.sail
    const dummyOrigin = { x: playerShip.customData?.lastKnownX ?? 0, y: playerShip.customData?.lastKnownY ?? 0 }; // Requires lastKnownX/Y to be set if at sea
    let travelSpeedFactor = calculatedPlayerShipStats.sailingSpeed;
    if(playerShip.morale > 80) travelSpeedFactor *= 1.05;
    if(playerShip.morale < 30) travelSpeedFactor *= 0.95;
    const distance = Math.sqrt(Math.pow(port.x - dummyOrigin.x, 2) + Math.pow(port.y - dummyOrigin.y, 2));
    travelDays = Math.max(1, Math.ceil(distance / travelSpeedFactor));
    foodNeededForVoyage = playerShip.crewMembers.length * FOOD_CONSUMPTION_PER_CREW_PER_DAY * RATIONS_SETTINGS_CONFIG[playerShip.rationsSetting].foodModifier * travelDays;
    wagesNeededForVoyage = (playerShip.crewMembers.reduce((sum: number, crew: { wage: number; }) => sum + crew.wage, 0) * travelDays) / WAGE_DIVISOR;
    canAffordVoyage = playerShip.food >= foodNeededForVoyage && playerShip.gold >= wagesNeededForVoyage && playerShip.crewMembers.length >= MIN_CREW_FOR_SAILING;
  }


  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50 transition-opacity duration-300 ease-in-out"
      style={{ opacity: isOpen ? 1 : 0 }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="map-port-modal-title"
      onClick={onClose} // Close on overlay click
    >
      <div 
        className="bg-gradient-to-br from-slate-800 to-slate-850 p-6 rounded-lg shadow-xl shadow-amber-900/30 max-w-lg w-full border border-amber-700 text-amber-50 transform transition-all duration-300 ease-in-out"
        style={{ transform: isOpen ? 'scale(1)' : 'scale(0.95)', opacity: isOpen ? 1 : 0 }}
        onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside modal
      >
        <div className="flex justify-between items-center mb-4">
          <h2 id="map-port-modal-title" className="text-2xl font-bold text-amber-400 font-cinzel">{port.name}</h2>
          <button 
            onClick={onClose} 
            className="text-amber-400 hover:text-amber-200 text-3xl leading-none p-1 rounded-full hover:bg-slate-700 transition-colors duration-150 ease-in-out"
            aria-label="닫기"
          >
            &times;
          </button>
        </div>
        
        <p className="text-sm text-amber-200 mb-1">
          <strong>상태:</strong> {port.isDiscovered ? <span className="text-green-400">발견됨</span> : <span className="text-yellow-400">미발견</span>}
        </p>
        <p className="text-sm text-amber-200 mb-3 italic max-h-24 overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-slate-600 scrollbar-track-slate-700">
          {port.isDiscovered ? port.originalDescription || port.description : "미지의 항구. 어떤 보물과 위험이 기다리고 있을지 아무도 모릅니다."}
        </p>

        {port.isDiscovered && port.goods && port.goods.length > 0 && (
          <div>
            <h3 className="text-lg font-semibold text-amber-300 mb-2 border-t border-slate-700 pt-3">주요 거래 품목:</h3>
            <ul className="grid grid-cols-2 gap-2 text-xs max-h-32 overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-slate-600 scrollbar-track-slate-700">
              {port.goods.map(pg => {
                const goodDetail = getGoodDetails(pg);
                return (
                  <li key={pg.id} className="bg-slate-700/80 p-2 rounded shadow-sm">
                    <span className="font-semibold">{goodDetail?.icon} {goodDetail?.name}</span>
                    <span className={`block ${pg.isSelling ? 'text-green-400' : 'text-red-400'}`}>
                      {pg.isSelling ? `판매 (재고: ${pg.stock})` : `구매`}
                    </span>
                    <span className="block text-slate-400">가격: {pg.currentPrice}g</span>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
        
        <div className="mt-6 flex space-x-2">
            <button 
              onClick={onClose} 
              className="flex-1 bg-slate-600 hover:bg-slate-500 text-white font-semibold py-2 px-4 rounded transition-all duration-150 ease-in-out transform hover:scale-[1.03] shadow-md hover:shadow-lg"
            >
              닫기
            </button>
            {isPlayerAtSea && onSailRequest && (
              <button
                onClick={handleSailClick}
                disabled={!canAffordVoyage}
                className="flex-1 bg-amber-600 hover:bg-amber-500 disabled:bg-slate-500 disabled:text-slate-400 text-slate-900 font-semibold py-2 px-4 rounded transition-all duration-150 ease-in-out transform hover:scale-[1.03] shadow-md hover:shadow-lg"
                title={!canAffordVoyage ? `항해 불가 (식량: ${foodNeededForVoyage.toFixed(1)}/${playerShip?.food.toFixed(1)}, 급여: ${wagesNeededForVoyage.toFixed(0)}/${playerShip?.gold.toFixed(0)})` : `${port.name}(으)로 항해 (${travelDays}일 소요)`}
              >
                항해 시작 ({travelDays}일)
              </button>
            )}
        </div>
      </div>
    </div>
  );
};

export default MapPortModal;

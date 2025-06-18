

import React, { useState, useEffect, useMemo } from 'react';
import { GameState, Port, PlayerShip, LogMessage, Good, PortGood, GamePhase, EconomicEvent, PirateShipCombatData, ShipTypeData, ShipUpgradeType, CrewMember, CrewRole, RationsSetting, TavernCrew, Faction, PlayerFactionReputations } from '../types';
import { ALL_GOODS, ALL_SHIP_TYPES, REPUTATION_TIERS, MORALE_TIERS, SHIPYARD_REPAIR_COST_PER_HULL_POINT, FOOD_COST_PER_UNIT, MIN_CREW_FOR_BOARDING, RATIONS_SETTINGS, RATIONS_SETTINGS_CONFIG, CREW_ROLES_DATA, CREW_ROLES, SHIP_UPGRADE_COST_CONFIG, SHIP_UPGRADE_INCREMENTS, FOOD_CONSUMPTION_PER_CREW_PER_DAY, MIN_CREW_FOR_SAILING, ALL_FACTIONS, FACTION_REPUTATION_TIERS, getFactionReputationTier, EXPLORE_NEARBY_DURATION_MIN, MIN_FACTION_REPUTATION, MAX_FACTION_REPUTATION, WAGE_DIVISOR } from '../constants'; 
import WorldMapPanel from './WorldMapPanel';
import MapPortModal from './MapPortModal'; 
import { getCalculatedShipStats } from '../hooks/useGameLogic';
import CrewManagementModal from './CrewManagementModal';

interface CalculatedPlayerShipStats {
  maxHull: number; maxCargo: number; cannons: number; sailingSpeed: number;
  combatManeuverability: number; discoveryRange: number; maxCrew: number;
  maxFood: number; officerSlots: number;
}

interface GameScreenProps {
  gameState: GameState;
  calculatedPlayerShipStats: CalculatedPlayerShipStats;
  gamePhase: GamePhase;
  onSail: (destinationPortId: string) => Promise<boolean>; // Updated prop type
  onTrade: (goodId: string, quantity: number, type: 'buy' | 'sell') => void;
  onRest: () => void;
  onRestart: () => void; // For game over/victory restart
  onResetGame: () => void; // For full game reset and clearing save
  onOpenMapPortModal: (port: Port) => void; 
  onInvest: (portId: string, amount: number) => void;
  onRepairShip: () => void;
  onUpgradeShipPart: (part: ShipUpgradeType) => void;
  onCombatAction: (action: 'fight' | 'flee' | 'board') => void;
  onDelegateCombat: () => void; // Added for delegating combat
  onEndCombatVictory: () => void; 
  onResupplyFood: () => void;
  onPurchaseShip: (shipTypeId: string) => void;
  onHireCrew: (portId: string, crewId: string) => void;
  onDismissCrew: (crewId: string) => boolean; // Matches useGameLogic
  onAssignOfficer: (crewId: string, slotIndex: number) => boolean; // Matches useGameLogic
  onSetRations: (setting: RationsSetting) => void;
  onAssignCrewRole: (crewId: string, role: CrewRole) => void;
  onExploreNearbyWaters: () => void; // Added
}

const StatDisplay: React.FC<{label: string, value: string | number, title?: string, icon?: string, warning?: boolean, customColor?: string, small?: boolean}> = 
  ({ label, value, icon, warning, customColor, small, title }) => (
  <div className={`flex items-center ${small ? 'text-xs' : 'text-sm'} ${warning ? 'text-red-400' : customColor ? customColor : 'text-amber-100'} p-1 bg-slate-700/50 rounded`} title={title}>
    {icon && <span className="mr-2 text-lg">{icon}</span>}
    <span className="font-semibold">{label}:</span> <span className="ml-1">{value}</span>
  </div>
);

const getReputationTitle = (reputation: number): string => {
  if (reputation <= -50) return REPUTATION_TIERS[-50] || "악명 높은"; if (reputation <= -20) return REPUTATION_TIERS[-20] || "수상한";
  if (reputation < 21) return REPUTATION_TIERS[-20] || "중립적인"; if (reputation < 51) return REPUTATION_TIERS[21] || "평판 좋은"; 
  return REPUTATION_TIERS[51] || "저명한"; 
};
const getMoraleTitle = (morale: number): string => {
    if (morale <= 29) return MORALE_TIERS[0] || "불만 가득"; if (morale <= 49) return MORALE_TIERS[30] || "저조함";
    if (morale <= 69) return MORALE_TIERS[50] || "보통"; if (morale <= 89) return MORALE_TIERS[70] || "양호함";
    return MORALE_TIERS[90] || "의기양양";
};

const ShipStatusPanel: React.FC<{ 
    playerShip: PlayerShip, calculatedStats: CalculatedPlayerShipStats, gameTime: number, 
    allFactions: Faction[],
    onSetRations: (setting: RationsSetting) => void, onOpenCrewModal: () => void,
}> = ({ playerShip, calculatedStats, gameTime, allFactions, onSetRations, onOpenCrewModal }) => {
  const cargoUsed = playerShip.cargo.reduce((acc, item) => acc + item.quantity, 0);
  const cargoCapacityRatio = calculatedStats.maxCargo > 0 ? cargoUsed / calculatedStats.maxCargo : 0;
  let cargoWarningColor = ''; if (cargoCapacityRatio > 0.9 && cargoCapacityRatio < 1) cargoWarningColor = 'text-orange-400';

  const reputationTitle = getReputationTitle(playerShip.reputation);
  const reputationDisplayValue = `${playerShip.reputation.toFixed(1)} (${reputationTitle})`;
  const moraleTitle = getMoraleTitle(playerShip.morale);
  const moraleDisplayValue = `${playerShip.morale.toFixed(0)} (${moraleTitle})`;
  const hullPercentage = calculatedStats.maxHull > 0 ? (playerShip.currentHull / calculatedStats.maxHull) * 100 : 0;
  
  const currentCrewCount = playerShip.crewMembers.length;
  const foodDaysWarningThreshold = 3; 
  const foodConsumptionBase = currentCrewCount * FOOD_CONSUMPTION_PER_CREW_PER_DAY;
  const currentRationsConfig = RATIONS_SETTINGS_CONFIG[playerShip.rationsSetting];
  const actualDailyFoodConsumption = foodConsumptionBase * currentRationsConfig.foodModifier;
  const foodDaysRemaining = actualDailyFoodConsumption > 0 ? (playerShip.food / actualDailyFoodConsumption) : Infinity;
  const foodIsLow = foodDaysRemaining < foodDaysWarningThreshold && playerShip.food > 0;
  const shipTypeDetails = ALL_SHIP_TYPES[playerShip.shipType] || { name: '알 수 없는 함선', icon: '❓', officerSlots: 0 };

  return (
    <div className="p-3 bg-gradient-to-br from-slate-800 to-slate-850 border border-amber-700/80 rounded-lg shadow-xl shadow-amber-900/30">
      <h2 className="text-xl font-bold text-amber-400 mb-3 border-b-2 border-amber-700/60 pb-2 flex items-center">
        <span className="mr-2 text-2xl">{shipTypeDetails.icon}</span> {playerShip.name || shipTypeDetails.name} 현황
      </h2>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
        <StatDisplay label="금화" value={playerShip.gold.toFixed(0)} icon="💰" title={`현재 보유 금화: ${playerShip.gold.toFixed(0)} G`} />
        <StatDisplay label="식량" value={`${playerShip.food.toFixed(1)}/${calculatedStats.maxFood.toFixed(1)}`} icon="🍞" warning={foodIsLow || playerShip.food <=0} title={`현재 식량. 약 ${foodDaysRemaining === Infinity ? '무한' : foodDaysRemaining.toFixed(1)}일 분 (${playerShip.rationsSetting} 배급)`} />
        <StatDisplay label="선원" value={`${currentCrewCount}/${calculatedStats.maxCrew}`} icon="👥" warning={currentCrewCount < MIN_CREW_FOR_SAILING || currentCrewCount == 0} title={`현재 선원 ${currentCrewCount}명 / 최대 ${calculatedStats.maxCrew}명`} />
        <StatDisplay label="적재량" value={`${cargoUsed}/${calculatedStats.maxCargo}`} icon="📦" warning={cargoCapacityRatio >= 1} customColor={cargoWarningColor} title={`현재 적재량: ${cargoUsed} / 최대: ${calculatedStats.maxCargo}${cargoUsed > calculatedStats.maxCargo ? ' (초과!)':''}`} />
        <StatDisplay label="일반평판" value={reputationDisplayValue} icon="📜" title={`현재 일반 평판 점수: ${playerShip.reputation.toFixed(1)}`} />
        <StatDisplay label="사기" value={moraleDisplayValue} icon="😊" warning={playerShip.morale < 30} title={`선원 사기: ${playerShip.morale.toFixed(0)}`} />
        <StatDisplay label="내구도" value={`${playerShip.currentHull}/${calculatedStats.maxHull}`} icon="🛡️" warning={hullPercentage < 30} title={`선체 내구도: ${hullPercentage.toFixed(0)}%`} />
        <StatDisplay label="대포" value={`${calculatedStats.cannons}`} icon="💣" title={`현재 대포 수: ${calculatedStats.cannons}문`} />
        <StatDisplay label="항해속도" value={calculatedStats.sailingSpeed.toFixed(1)} icon="💨" title={`현재 항해 속도: ${calculatedStats.sailingSpeed.toFixed(1)}`} />
        <StatDisplay label="기동성" value={calculatedStats.combatManeuverability} icon="🤸" title={`현재 전투 기동성: ${calculatedStats.combatManeuverability}`} />
        <StatDisplay label="탐색범위" value={calculatedStats.discoveryRange.toFixed(1)} icon="🔭" title={`현재 탐색 범위: ${calculatedStats.discoveryRange.toFixed(1)}`} />
        <StatDisplay label="경과일" value={gameTime} icon="⏳" title={`총 모험 일수: ${gameTime}일`} />
      </div>
       <div className="mt-3 pt-2 border-t border-slate-700/80">
          <h3 className="text-sm font-semibold text-amber-300 mb-1">배급 설정:</h3>
          <div className="flex space-x-1"> {RATIONS_SETTINGS.map(setting => ( <button key={setting} onClick={() => onSetRations(setting)} className={`flex-1 py-1 px-1.5 text-xs rounded shadow-sm transition-all duration-150 ease-in-out ${playerShip.rationsSetting === setting ? 'bg-amber-500 text-slate-900 font-semibold ring-2 ring-amber-300' : 'bg-slate-600 hover:bg-slate-500 text-amber-100'}`} title={RATIONS_SETTINGS_CONFIG[setting].description} > {setting} </button> ))} </div>
        </div>
      {playerShip.officers.length > 0 && (
        <div className="mt-3 pt-2 border-t border-slate-700/80">
          <h3 className="text-sm font-semibold text-amber-300 mb-1">장교 ({playerShip.officers.filter(o => o !== null).length}/{playerShip.officers.length}):</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-1 text-xs"> {playerShip.officers.map((officerId, index) => { const officer = officerId ? playerShip.crewMembers.find(c => c.id === officerId) : null; return ( <div key={`officer-${index}`} className="p-1 bg-slate-700 rounded" title={officer ? `${officer.name} (${CREW_ROLES_DATA[officer.role].description})` : '빈 장교 슬롯'}> {officer ? `${CREW_ROLES_DATA[officer.role].icon} ${officer.name.substring(0,10)}${officer.name.length > 10 ? '...':''} (${officer.role.substring(0,3)})` : `슬롯 ${index + 1} (공석)`} </div> ); })} </div>
        </div>
      )}
      {playerShip.cargo.length > 0 && (
        <div className="mt-3 pt-2 border-t border-slate-700/80">
          <h3 className="text-sm font-semibold text-amber-300 mb-1">화물칸:</h3>
          <ul className="text-xs space-y-0.5 max-h-20 overflow-y-auto scrollbar-thin scrollbar-thumb-amber-600 scrollbar-track-slate-700 pr-1"> {playerShip.cargo.map(item => { const good = ALL_GOODS.find(g => g.id === item.goodId); return ( <li key={item.goodId} className="flex justify-between" title={`${good?.name}: ${item.quantity} 단위`}> <span>{good?.icon} {good?.name}</span> <span>{item.quantity} 단위</span> </li> ); })} </ul>
        </div>
      )}
      <div className="mt-3 pt-2 border-t border-slate-700/80">
        <h3 className="text-sm font-semibold text-amber-300 mb-1">세력 관계:</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-1 text-xs max-h-24 overflow-y-auto scrollbar-thin scrollbar-thumb-amber-600 scrollbar-track-slate-700 pr-1">
            {allFactions.filter(f => f.id !== 'pirates').map(faction => { // Exclude pirates from general display or handle differently
                const rep = playerShip.factionReputations[faction.id] || 0;
                const repTier = getFactionReputationTier(rep);
                return (
                    <div key={faction.id} className="p-1 bg-slate-700 rounded" title={`${faction.name}: ${rep.toFixed(1)} (${repTier.name})`}>
                       <span className="mr-1">{faction.icon}</span>
                       <span className={repTier.colorClass}>{repTier.name}</span>
                    </div>
                );
            })}
        </div>
      </div>
       <button 
         onClick={onOpenCrewModal} 
         className="mt-3 w-full bg-sky-600 hover:bg-sky-500 text-white font-semibold py-2 px-3 rounded shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-sky-400 text-sm"
       > 
         선원 관리 
       </button>
    </div>
  );
};

const PortInfoPanel: React.FC<{
  port: Port; playerShip: PlayerShip; calculatedPlayerShipStats: CalculatedPlayerShipStats; allFactions: Faction[];
  onTrade: (goodId: string, quantity: number, type: 'buy' | 'sell') => void;
  onRest: () => void; onInvest: (portId: string, amount: number) => void;
  onRepairShip: () => void; onUpgradeShipPart: (part: ShipUpgradeType) => void;
  onResupplyFood: () => void; onPurchaseShip: (shipTypeId: string) => void;
  onHireCrew: (portId: string, crewId: string) => void;
  onExploreNearbyWaters: () => void; // Added
}> = ({ port, playerShip, calculatedPlayerShipStats, allFactions, onTrade, onRest, onInvest, onRepairShip, onUpgradeShipPart, onResupplyFood, onPurchaseShip, onHireCrew, onExploreNearbyWaters }) => {
  const [tradeQuantities, setTradeQuantities] = useState<{[goodId: string]: number}>({});
  const [investmentAmount, setInvestmentAmount] = useState<string>("100");
  const [activeTab, setActiveTab] = useState<'market' | 'shipyard' | 'invest' | 'tavern' | 'actions'>('market');
  const [shipyardSubTab, setShipyardSubTab] = useState<'upgrade' | 'buy'>('upgrade');

  useEffect(() => { setTradeQuantities({}); setActiveTab('market') }, [port.id]);
  const handleQuantityChange = (goodId: string, value: string) => { const numValue = parseInt(value, 10); setTradeQuantities(prev => ({...prev, [goodId]: isNaN(numValue) ? 1 : Math.max(1, numValue)})); };
  const handleInvestmentAmountChange = (value: string) => { setInvestmentAmount(value); };
  const handleInvestClick = () => { const amount = parseInt(investmentAmount, 10); if (!isNaN(amount) && amount > 0) { onInvest(port.id, amount); } };
  const getCargoCount = (goodId: string) => playerShip.cargo.find(item => item.goodId === goodId)?.quantity || 0;
  
  const currentShipTypeData = ALL_SHIP_TYPES[playerShip.shipType];
  const portFaction = port.factionId ? allFactions.find(f => f.id === port.factionId) : null;
  const playerRepWithPortFaction = portFaction ? playerShip.factionReputations[portFaction.id] || 0 : 0;
  const playerRepTierWithPortFaction = getFactionReputationTier(playerRepWithPortFaction);

  let serviceCostMultiplier = 1.0;
  let tradeBlocked = false;
  let portServicesBlocked = false; // For shipyard, tavern, invest
  if (portFaction) {
      if (playerRepWithPortFaction <= MIN_FACTION_REPUTATION + 24) { // Hostile or Nemesis (-100 to -76)
        serviceCostMultiplier = 2.0; 
        tradeBlocked = true; 
        portServicesBlocked = true;
      } else if (playerRepWithPortFaction <= MIN_FACTION_REPUTATION + 49) { // Unfriendly (-75 to -51)
        serviceCostMultiplier = 1.5; 
      } else if (playerRepWithPortFaction >= MAX_FACTION_REPUTATION - 24) { // Ally (76 to 100)
        serviceCostMultiplier = 0.8; 
      } else if (playerRepWithPortFaction >= MAX_FACTION_REPUTATION - 49) { // Friendly (51 to 75)
        serviceCostMultiplier = 0.9;
      }
  }

  const isMaxLevel = port.investmentLevel >= port.maxInvestmentLevel;
  const numericInvestmentAmount = parseInt(investmentAmount, 10);
  const canAffordInvestment = playerShip.gold >= (isNaN(numericInvestmentAmount) ? 0 : numericInvestmentAmount);
  const isValidInvestmentAmount = !isNaN(numericInvestmentAmount) && numericInvestmentAmount > 0;
  
  const repairCost = Math.floor((calculatedPlayerShipStats.maxHull - playerShip.currentHull) * SHIPYARD_REPAIR_COST_PER_HULL_POINT * serviceCostMultiplier);
  const canAffordRepair = playerShip.gold >= repairCost;
  const needsRepair = playerShip.currentHull < calculatedPlayerShipStats.maxHull;

  const foodToFill = calculatedPlayerShipStats.maxFood - playerShip.food;
  const foodResupplyCost = Math.floor(foodToFill * FOOD_COST_PER_UNIT * serviceCostMultiplier);
  const canAffordFood = playerShip.gold >= foodResupplyCost;
  const needsFood = foodToFill > 0;

  const minExplorationFoodNeeded = playerShip.crewMembers.length * FOOD_CONSUMPTION_PER_CREW_PER_DAY * RATIONS_SETTINGS_CONFIG[playerShip.rationsSetting].foodModifier * EXPLORE_NEARBY_DURATION_MIN;
  const minExplorationWagesNeeded = (playerShip.crewMembers.reduce((sum, crew) => sum + crew.wage, 0) / WAGE_DIVISOR) * EXPLORE_NEARBY_DURATION_MIN;
  const canExploreNearby = playerShip.food >= minExplorationFoodNeeded && playerShip.gold >= minExplorationWagesNeeded && playerShip.crewMembers.length >= MIN_CREW_FOR_SAILING && !portServicesBlocked;


  let portDescription = port.description;
  if (port.investmentLevel === port.maxInvestmentLevel && port.maxInvestmentLevel > 0) { portDescription += " 이 항구는 이제 주요 무역 중심지로 번영하고 있습니다."; }
  
  const tabBaseStyle = "py-2 px-3 sm:px-4 cursor-pointer text-xs sm:text-sm font-medium transition-colors duration-150 ease-in-out focus:outline-none";
  const activeTabStyle = "text-amber-300 border-b-2 border-amber-400";
  const inactiveTabStyle = "text-slate-400 hover:text-amber-200";
  const subTabBaseStyle = "py-1 px-3 cursor-pointer text-xs font-medium rounded-md transition-all duration-150 ease-in-out focus:outline-none";
  const activeSubTabStyle = "bg-amber-600 text-white shadow-md";
  const inactiveSubTabStyle = "bg-slate-700 hover:bg-slate-600 text-slate-300 hover:text-amber-100";
  const actionButtonBaseStyle = "w-full text-white font-semibold py-2 px-3 rounded shadow-md hover:shadow-lg focus:shadow-lg focus:outline-none focus:ring-opacity-50 transform hover:scale-[1.03] transition-all duration-150 ease-in-out text-xs";


  return (
    <div className="p-3 bg-gradient-to-br from-slate-800 to-slate-850 border border-amber-700/80 rounded-lg shadow-xl shadow-amber-900/30">
      <h2 className="text-xl font-bold text-amber-400 mb-1 border-b-2 border-amber-700/60 pb-2">{port.name}</h2>
      {portFaction && (
        <div className="text-xs text-amber-100 mb-1 flex items-center" title={`${portFaction.name} 소속. 당신과의 관계: ${playerRepTierWithPortFaction.name} (${playerRepWithPortFaction.toFixed(1)})`}>
            소속: <span className="ml-1 mr-1 text-lg">{portFaction.icon}</span> <span style={{color: portFaction.color}} className="font-semibold">{portFaction.name}</span>
            <span className={`ml-2 px-1.5 py-0.5 rounded-sm ${playerRepTierWithPortFaction.colorClass} bg-opacity-20 bg-slate-600`}>{playerRepTierWithPortFaction.name}</span>
        </div>
      )}
      {portServicesBlocked && <p className="text-sm text-red-400 mb-2">이 항구의 지배 세력과의 관계가 너무 나빠 대부분의 시설을 이용할 수 없습니다!</p>}
      <p className="text-sm text-amber-200 mb-3 italic h-16 overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-amber-600 scrollbar-track-slate-700">{portDescription || "항구 정보를 불러오는 중..."}</p>
      
      {port.activeEconomicEvents && port.activeEconomicEvents.length > 0 && ( <div className="mb-3 p-2 bg-yellow-900/30 border border-yellow-700/50 rounded"> <h4 className="text-sm font-semibold text-yellow-300 mb-1">경제 변동:</h4> <ul className="text-xs space-y-0.5"> {port.activeEconomicEvents.map(event => { const goodName = ALL_GOODS.find(g => g.id === event.goodId)?.name || event.goodId; return ( <li key={event.goodId + event.eventType} className="text-yellow-200"> <span className="font-semibold">{ALL_GOODS.find(g => g.id === event.goodId)?.icon} {goodName}:</span> {event.description} ({event.turnsRemaining}일 남음) </li> ); })} </ul> </div> )}
      
      <div className="border-b border-slate-700 mb-3"> <nav className="flex space-x-1 -mb-px"> <button onClick={() => setActiveTab('market')} className={`${tabBaseStyle} ${activeTab === 'market' ? activeTabStyle : inactiveTabStyle}`}>시장</button> <button onClick={() => setActiveTab('tavern')} className={`${tabBaseStyle} ${activeTab === 'tavern' ? activeTabStyle : inactiveTabStyle}`}>선술집</button> {port.hasShipyard && <button onClick={() => setActiveTab('shipyard')} className={`${tabBaseStyle} ${activeTab === 'shipyard' ? activeTabStyle : inactiveTabStyle}`}>조선소</button>} <button onClick={() => setActiveTab('invest')} className={`${tabBaseStyle} ${activeTab === 'invest' ? activeTabStyle : inactiveTabStyle}`}>항구 투자</button> <button onClick={() => setActiveTab('actions')} className={`${tabBaseStyle} ${activeTab === 'actions' ? activeTabStyle : inactiveTabStyle}`}>활동</button></nav> </div>

      {activeTab === 'market' && (
        <>
          <h3 className="text-lg font-semibold text-amber-300 mb-2">시장</h3>
          {tradeBlocked && <p className="text-sm text-red-400 mb-2">이 항구의 지배 세력과의 관계가 너무 나빠 거래할 수 없습니다!</p>}
          <div className="max-h-60 overflow-y-auto pr-2 space-y-3 scrollbar-thin scrollbar-thumb-amber-600 scrollbar-track-slate-700">
            {!tradeBlocked && port.goods.map(good => { const quantity = tradeQuantities[good.id] || 1; const cargoCount = getCargoCount(good.id); const currentCargoLoad = playerShip.cargo.reduce((sum, item) => sum + item.quantity, 0); const canBuy = playerShip.gold >= good.currentPrice * quantity && good.stock >= quantity && (currentCargoLoad + quantity <= calculatedPlayerShipStats.maxCargo); const canSell = cargoCount >= quantity; const goodName = ALL_GOODS.find(g => g.id === good.id)?.name || good.id; const isSpecialty = port.specialtyGoods.includes(good.id); return ( <div key={good.id} className={`p-2 ${isSpecialty ? 'bg-yellow-800/40 border border-yellow-700/60' : 'bg-slate-700/70'} rounded shadow`}> <div className="flex justify-between items-center mb-1"> <span className={`text-md font-semibold ${isSpecialty ? 'text-yellow-200' : 'text-amber-200'}`}>{good.icon} {goodName}</span> <span className="text-xs text-amber-300">가격: {good.currentPrice}g</span> </div> <div className="text-xs text-slate-300 mb-1"> {good.isSelling && <span>항구 판매 (재고: {good.stock})</span>} {good.isSelling && good.isBuying && <span className="mx-1">|</span>} {good.isBuying && <span>항구 구매 (내 화물: {cargoCount})</span>} {isSpecialty && <span className="ml-1 text-yellow-300 font-bold text-xs">(특산품!)</span>} </div> <div className="flex items-center space-x-2"> <input type="number" min="1" value={quantity} onChange={(e) => handleQuantityChange(good.id, e.target.value)} className="w-16 p-1 bg-slate-800 border border-slate-600 rounded text-amber-50 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500" aria-label={`${goodName} 수량`} /> {good.isSelling && ( <button onClick={() => onTrade(good.id, quantity, 'buy')} disabled={!canBuy || tradeBlocked} className="flex-1 bg-green-700 hover:bg-green-600 disabled:bg-slate-600 text-white font-semibold py-1 px-2 rounded shadow-sm hover:shadow-md text-xs" title={!canBuy ? (playerShip.gold < good.currentPrice * quantity ? "금 부족" : good.stock < quantity ? "재고 부족" : currentCargoLoad + quantity > calculatedPlayerShipStats.maxCargo ? "적재량 초과" : "구매 불가") : `${goodName} ${quantity}개 구매`} > 구매 </button>)} {good.isBuying && ( <button onClick={() => onTrade(good.id, quantity, 'sell')} disabled={!canSell || tradeBlocked} className="flex-1 bg-red-700 hover:bg-red-600 disabled:bg-slate-600 text-white font-semibold py-1 px-2 rounded shadow-sm hover:shadow-md text-xs" title={!canSell ? "판매할 상품 부족" : `${goodName} ${quantity}개 판매`} > 판매 </button>)} </div> </div>); })}
          </div>
        </>
      )}
      {activeTab === 'tavern' && ( 
        <> <h3 className="text-lg font-semibold text-amber-300 mb-2">선술집</h3> {portServicesBlocked && <p className="text-sm text-red-400 mb-2">이 항구의 지배 세력과의 관계가 너무 나빠 선술집을 이용할 수 없습니다!</p>} <div className="max-h-60 overflow-y-auto pr-2 space-y-3 scrollbar-thin scrollbar-thumb-amber-600 scrollbar-track-slate-700"> {port.tavern && port.tavern.availableCrew.length > 0 ? ( port.tavern.availableCrew.map(crew => { const finalHireCost = Math.floor(crew.hireCost * serviceCostMultiplier); const canHire = playerShip.gold >= finalHireCost && playerShip.crewMembers.length < calculatedPlayerShipStats.maxCrew && !portServicesBlocked; const roleData = CREW_ROLES_DATA[crew.role]; return ( <div key={crew.id} className="p-2 bg-slate-700/70 rounded shadow"> <div className="flex justify-between items-center mb-1"> <span className="text-md font-semibold text-amber-200">{roleData.icon} {crew.name}</span> <span className="text-xs text-amber-300">고용비: {finalHireCost}g</span> </div> <p className="text-xs text-slate-300">역할: {crew.role} (기술: {crew.skillLevel}, 급여: {crew.wage}g/일)</p> <p className="text-xs text-slate-400 italic mb-1">{roleData.description}</p> <button onClick={() => onHireCrew(port.id, crew.id)} disabled={!canHire} className="w-full bg-green-700 hover:bg-green-600 disabled:bg-slate-600 text-white font-semibold py-1 px-2 rounded shadow-sm hover:shadow-md text-xs" title={!canHire ? (portServicesBlocked ? "관계 악화" : playerShip.gold < finalHireCost ? "금 부족" : "선원 만선") : `${crew.name} 고용`} > 고용하기 </button> </div> ); }) ) : ( <p className="text-slate-400 text-sm">현재 고용할 수 있는 선원이 없습니다.</p> )} </div> </>
      )}
      {activeTab === 'shipyard' && port.hasShipyard && ( 
          <> <h3 className="text-lg font-semibold text-amber-300 mb-2">조선소</h3> {portServicesBlocked && <p className="text-sm text-red-400 mb-2">이 항구의 지배 세력과의 관계가 너무 나빠 조선소를 이용할 수 없습니다!</p>} <div className="flex space-x-2 mb-3"> <button onClick={() => setShipyardSubTab('upgrade')} className={`${subTabBaseStyle} ${shipyardSubTab === 'upgrade' ? activeSubTabStyle : inactiveSubTabStyle}`}>함선 수리/개조</button> <button onClick={() => setShipyardSubTab('buy')} className={`${subTabBaseStyle} ${shipyardSubTab === 'buy' ? activeSubTabStyle : inactiveSubTabStyle}`}>함선 구매</button> </div>
          {shipyardSubTab === 'upgrade' && ( <div className="space-y-2 text-xs max-h-60 overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-amber-600 scrollbar-track-slate-700"> <button onClick={onRepairShip} disabled={!needsRepair || !canAffordRepair || portServicesBlocked} className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-slate-500 text-white py-1.5 px-2 rounded text-xs shadow-sm hover:shadow-md">수리 ({needsRepair ? repairCost.toFixed(0) + 'G' : '필요 없음'})</button> {(Object.keys(SHIP_UPGRADE_INCREMENTS) as ShipUpgradeType[]).map(part => { const currentUpgradeLevel = playerShip.upgrades[part]; const maxUpgradeLevelForShip = currentShipTypeData.maxIndividualUpgrades[part]; const isMaxed = currentUpgradeLevel >= maxUpgradeLevelForShip; const costConfig = SHIP_UPGRADE_COST_CONFIG[part]; const upgradeCost = Math.floor(costConfig.baseCost * Math.pow(costConfig.levelMultiplier, currentUpgradeLevel) * serviceCostMultiplier); const canAffordUpgrade = playerShip.gold >= upgradeCost; return ( <button key={part} onClick={() => onUpgradeShipPart(part)} disabled={isMaxed || !canAffordUpgrade || portServicesBlocked} className="w-full bg-teal-600 hover:bg-teal-500 disabled:bg-slate-500 text-white py-1.5 px-2 rounded text-xs shadow-sm hover:shadow-md" title={portServicesBlocked? "관계 악화" : isMaxed ? `${part} 최대 레벨 도달` : !canAffordUpgrade ? `금 부족 (필요: ${upgradeCost}G)` : `${part} ${currentUpgradeLevel + 1}레벨로 개조`} > {part} 개조 ({currentUpgradeLevel}/{maxUpgradeLevelForShip}) - {isMaxed ? '최대' : `${upgradeCost}G`} </button> ); })} </div> )}
          {shipyardSubTab === 'buy' && ( <div className="space-y-3 max-h-60 overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-amber-600 scrollbar-track-slate-700"> {Object.values(ALL_SHIP_TYPES).map((shipType) => { const finalShipCost = Math.floor(shipType.cost * serviceCostMultiplier); const canAffordThisShip = playerShip.gold >= finalShipCost; const isCurrentShip = playerShip.shipType === shipType.id; return ( <div key={shipType.id} className={`p-3 rounded shadow ${isCurrentShip ? 'bg-slate-600 border border-amber-500' : 'bg-slate-700/80 border border-slate-600'}`}> <div className="flex justify-between items-center mb-1"> <h4 className="text-md font-semibold text-amber-200">{shipType.icon} {shipType.name}</h4> {!isCurrentShip && <span className="text-xs text-amber-300">비용: {finalShipCost}G</span>} {isCurrentShip && <span className="text-xs text-green-400 font-semibold">(현재 함선)</span>} </div> <div className="grid grid-cols-2 gap-x-3 gap-y-0.5 text-xs text-slate-300 mb-2"> <span>적재량: {shipType.baseMaxCargo}</span> <span>최대선원: {shipType.baseMaxCrew}</span> <span>최대식량: {shipType.baseMaxFood}</span> <span>기본내구: {shipType.baseMaxHull}</span> <span>기본대포: {shipType.baseCannons}</span> <span>기본속도: {shipType.baseSailingSpeed.toFixed(1)}</span> <span>기본기동: {shipType.baseCombatManeuverability}</span> <span>기본탐색: {shipType.baseDiscoveryRange.toFixed(1)}</span> <span>장교슬롯: {shipType.officerSlots}</span> </div> {!isCurrentShip && ( <button onClick={() => onPurchaseShip(shipType.id)} disabled={!canAffordThisShip || portServicesBlocked} className="w-full bg-amber-600 hover:bg-amber-500 disabled:bg-slate-500 text-slate-900 disabled:text-slate-400 font-semibold py-1 px-2 rounded text-xs shadow-sm hover:shadow-md" title={portServicesBlocked? "관계 악화" : !canAffordThisShip ? `금 부족 (필요: ${finalShipCost}G)` : `${shipType.name} 구매`} > 구매하기 </button> )} </div> ); })} </div> )}
          </>
      )}
      {activeTab === 'invest' && ( <div className="p-3 bg-slate-700/50 rounded"> <h3 className="text-md font-semibold text-amber-300 mb-2">항구 투자</h3> {portServicesBlocked && <p className="text-sm text-red-400 mb-2">이 항구의 지배 세력과의 관계가 너무 나빠 투자할 수 없습니다!</p>} <p className="text-xs text-amber-100">레벨: {port.investmentLevel} / {port.maxInvestmentLevel}</p> {!isMaxLevel ? ( <> <p className="text-xs text-amber-100">다음 레벨까지: {port.currentInvestment} / {port.investmentRequiredForNextLevel} 금</p> <div className="flex items-center space-x-2 mt-2"> <input type="number" value={investmentAmount} onChange={(e) => handleInvestmentAmountChange(e.target.value)} className="w-24 p-1 bg-slate-800 border border-slate-600 rounded text-amber-50 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500" aria-label="투자 금액" min="1" /> <button onClick={handleInvestClick} disabled={isMaxLevel || !isValidInvestmentAmount || !canAffordInvestment || portServicesBlocked} className="flex-1 bg-yellow-500 hover:bg-yellow-600 disabled:bg-slate-600 text-slate-900 font-semibold py-1 px-2 rounded shadow-md text-xs" title={portServicesBlocked? "관계 악화" : isMaxLevel ? "최대 투자 레벨입니다." : !isValidInvestmentAmount ? "유효한 금액을 입력하세요." : !canAffordInvestment ? "금이 부족합니다." : `${port.name}에 ${investmentAmount} 금 투자`} > 투자하기 </button> </div> {!canAffordInvestment && isValidInvestmentAmount && <p className="text-xs text-red-400 mt-1">금이 부족합니다.</p>} </> ) : (<p className="text-xs text-green-400 mt-1">이 항구는 최대 투자 레벨에 도달했습니다!</p>)} </div> )}
       {activeTab === 'actions' && (
        <>
          <h3 className="text-lg font-semibold text-amber-300 mb-2">항구 활동</h3>
           <div className="grid grid-cols-1 gap-2">
            <button 
              onClick={onRest} 
              disabled={portServicesBlocked} 
              className={`${actionButtonBaseStyle} bg-sky-700 hover:bg-sky-600 focus:bg-sky-600 disabled:bg-slate-600 focus:ring-sky-500`}
              title={portServicesBlocked ? "세력 관계 악화로 휴식 불가" : "하루를 쉬며 시간을 보냅니다."}
            >
              하루 휴식
            </button>
            <button 
              onClick={onResupplyFood} 
              disabled={!needsFood || !canAffordFood || portServicesBlocked} 
              className={`${actionButtonBaseStyle} bg-lime-700 hover:bg-lime-600 focus:bg-lime-600 disabled:bg-slate-600 focus:ring-lime-500`}
              title={portServicesBlocked ? "세력 관계 악화로 보급 불가" : !needsFood ? "식량이 가득 찼습니다." : !canAffordFood ? `금 부족 (필요: ${foodResupplyCost.toFixed(0)}G)` : `식량 ${foodToFill.toFixed(1)} 단위 보급 (${foodResupplyCost.toFixed(0)}G)`}
            >
              식량 보급 ({needsFood ? `${foodToFill.toFixed(1)}단위, ${foodResupplyCost.toFixed(0)}G` : '가득참'})
            </button>
            <button
                onClick={onExploreNearbyWaters}
                disabled={!canExploreNearby}
                className={`${actionButtonBaseStyle} bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-600 focus:ring-indigo-400`}
                title={!canExploreNearby ? (portServicesBlocked ? "관계 악화" : playerShip.food < minExplorationFoodNeeded ? "식량 부족" : playerShip.gold < minExplorationWagesNeeded ? "금화 부족" : playerShip.crewMembers.length < MIN_CREW_FOR_SAILING ? "선원 부족" : "탐험 불가") : `인근 해역 탐험 (최소 ${EXPLORE_NEARBY_DURATION_MIN}일, 식량 ${minExplorationFoodNeeded.toFixed(1)}, 급여 ${minExplorationWagesNeeded.toFixed(0)}G 필요)`}
            >
                인근 해역 탐험 (2-4일)
            </button>
          </div>
        </>
      )}
    </div>
  );
};

const NavigationPanel: React.FC<{ ports: Port[]; currentPortId: string | null; onSail: (destinationPortId: string) => void; playerShip: PlayerShip; calculatedPlayerShipStats: CalculatedPlayerShipStats; }> = ({ ports, currentPortId, onSail, playerShip, calculatedPlayerShipStats }) => { const currentP = ports.find(p => p.id === currentPortId); if (!currentP) return null; return ( <div className="p-3 bg-gradient-to-br from-slate-800 to-slate-850 border border-amber-700/80 rounded-lg shadow-xl shadow-amber-900/30"> <h2 className="text-xl font-bold text-amber-400 mb-3 border-b-2 border-amber-700/60 pb-2">항해</h2> <ul className="space-y-2"> {ports.filter(p => p.id !== currentPortId).map(port => { let travelSpeedFactor = calculatedPlayerShipStats.sailingSpeed; if(playerShip.morale > 80) travelSpeedFactor *= 1.05; if(playerShip.morale < 30) travelSpeedFactor *= 0.95; const distance = Math.sqrt(Math.pow(port.x - currentP.x, 2) + Math.pow(port.y - currentP.y, 2)); const travelDays = Math.max(1, Math.ceil(distance / travelSpeedFactor)); const foodNeededForVoyage = playerShip.crewMembers.length * FOOD_CONSUMPTION_PER_CREW_PER_DAY * RATIONS_SETTINGS_CONFIG[playerShip.rationsSetting].foodModifier * travelDays; const wagesNeededForVoyage = (playerShip.crewMembers.reduce((sum, crew) => sum + crew.wage, 0) * travelDays) / WAGE_DIVISOR; return ( <li key={port.id} className="p-2 bg-slate-700/80 rounded-lg shadow-sm hover:bg-slate-600/80 transition-colors duration-150"> <button onClick={() => onSail(port.id)} className="w-full text-left focus:outline-none" title={`항해 대상: ${port.name}. ${travelDays}일 소요. 식량 ${foodNeededForVoyage.toFixed(1)}, 급여 ${wagesNeededForVoyage.toFixed(0)}G 필요`} disabled={playerShip.food < foodNeededForVoyage || playerShip.gold < wagesNeededForVoyage || playerShip.crewMembers.length < MIN_CREW_FOR_SAILING } > <div className="flex justify-between items-center"> <span className="text-amber-200 font-semibold">{port.name}{!port.isDiscovered && " (미발견)"}</span> <span className="text-xs text-slate-400">{travelDays}일</span> </div> <div className="text-xs text-slate-400"> 식량: {foodNeededForVoyage.toFixed(1)} (보유: {playerShip.food.toFixed(1)}) / 급여: {wagesNeededForVoyage.toFixed(0)} (보유: {playerShip.gold.toFixed(0)}) {playerShip.food < foodNeededForVoyage ? <span className="text-red-400"> (부족!)</span> : ""} {playerShip.gold < wagesNeededForVoyage ? <span className="text-red-400"> (부족!)</span> : ""} {playerShip.crewMembers.length < MIN_CREW_FOR_SAILING ? <span className="text-red-400"> (선원 부족!)</span> : ""} </div> </button> </li> ); })} </ul> </div> ); };

const CombatPanel: React.FC<{ 
    gameState: GameState; 
    calculatedPlayerStats: CalculatedPlayerShipStats; 
    onCombatAction: (action: 'fight' | 'flee' | 'board') => void;
    onDelegateCombat: () => void; 
}> = ({ gameState, calculatedPlayerStats, onCombatAction, onDelegateCombat }) => { 
    if (!gameState.isCombatActive || !gameState.pirateShip) return null; 
    const { playerShip, pirateShip, combatLog } = gameState; 
    const combatButtonBaseStyle = "flex-1 text-white font-bold py-2.5 px-3 rounded shadow-md hover:shadow-lg transition-all duration-150 ease-in-out transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-opacity-60 text-sm";
    
    return ( 
        <div className="p-3 bg-red-900/40 border-2 border-red-700 rounded-lg shadow-xl shadow-red-900/50"> 
            <h2 className="text-2xl font-bold text-red-300 mb-3 text-center tracking-wider">전투 발생!</h2> 
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3"> 
                <div className="p-2 bg-slate-700/60 rounded border border-slate-600"> 
                    <h3 className="text-lg font-semibold text-amber-300 mb-1">{playerShip.name || ALL_SHIP_TYPES[playerShip.shipType].name}</h3> 
                    <p className="text-xs text-slate-300">내구도: {playerShip.currentHull}/{calculatedPlayerStats.maxHull}</p> 
                    <p className="text-xs text-slate-300">대포: {calculatedPlayerStats.cannons}</p> 
                    <p className="text-xs text-slate-300">선원: {playerShip.crewMembers.length}</p> 
                    <p className="text-xs text-slate-300">사기: {playerShip.morale.toFixed(0)}</p> 
                </div> 
                <div className="p-2 bg-slate-700/60 rounded border border-slate-600"> 
                    <h3 className="text-lg font-semibold text-red-400 mb-1">{pirateShip.name}</h3> 
                    <p className="text-xs text-slate-300">내구도: {pirateShip.currentHull}/{pirateShip.maxHull}</p> 
                    <p className="text-xs text-slate-300">대포: {pirateShip.cannons}</p> 
                    <p className="text-xs text-slate-300">선원: {pirateShip.crew}</p> 
                    <p className="text-xs text-slate-300">전술: {pirateShip.tactics}</p> 
                </div> 
            </div> 
            <div className="mb-3 h-28 bg-slate-800/70 p-2 rounded border border-slate-600 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-500 scrollbar-track-slate-700"> 
                <h4 className="text-sm font-semibold text-amber-200 mb-1">전투 기록:</h4> 
                <ul className="text-xs text-slate-300 space-y-0.5"> {combatLog.map((log, index) => <li key={index}>{log}</li>)} </ul> 
            </div> 
            <div className="grid grid-cols-2 gap-2"> 
                <button onClick={() => onCombatAction('fight')} className={`${combatButtonBaseStyle} bg-red-600 hover:bg-red-500 focus:ring-red-400`}>공격</button> 
                <button onClick={() => onCombatAction('board')} disabled={playerShip.crewMembers.length < MIN_CREW_FOR_BOARDING} className={`${combatButtonBaseStyle} bg-orange-600 hover:bg-orange-500 disabled:bg-slate-500 focus:ring-orange-400`} title={playerShip.crewMembers.length < MIN_CREW_FOR_BOARDING ? "나포조 부족" : "나포 시도"} >나포</button> 
                <button onClick={() => onCombatAction('flee')} className={`${combatButtonBaseStyle} bg-sky-600 hover:bg-sky-500 focus:ring-sky-400`}>도주</button> 
                <button onClick={onDelegateCombat} className={`${combatButtonBaseStyle} bg-indigo-600 hover:bg-indigo-500 focus:ring-indigo-400`} title="전투 결과를 자동으로 계산합니다.">전투 위임</button>
            </div> 
        </div> 
    ); 
};


const GameOverPanel: React.FC<{ message: string; onRestart: () => void }> = ({ message, onRestart }) => ( <div className="fixed inset-0 bg-black bg-opacity-80 flex flex-col items-center justify-center z-50 p-4"> <div className="bg-slate-800 p-8 rounded-xl shadow-2xl border-2 border-red-500 text-center max-w-md w-full"> <h2 className="text-3xl font-bold text-red-400 mb-6 font-cinzel">게임 오버</h2> <p className="text-amber-100 text-lg mb-8">{message}</p> <button onClick={onRestart} className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-8 rounded-lg shadow-lg text-lg transform hover:scale-105 transition-transform duration-150 ease-in-out" > 다시 시작 </button> </div> </div> );

const VictoryPanel: React.FC<{ message: string; onRestart: () => void }> = ({ message, onRestart }) => ( <div className="fixed inset-0 bg-black bg-opacity-80 flex flex-col items-center justify-center z-50 p-4"> <div className="bg-slate-800 p-8 rounded-xl shadow-2xl border-2 border-yellow-400 text-center max-w-md w-full"> <h2 className="text-3xl font-bold text-yellow-300 mb-6 font-cinzel">승리!</h2> <p className="text-amber-100 text-lg mb-8">{message}</p> <button onClick={onRestart} className="bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-bold py-3 px-8 rounded-lg shadow-lg text-lg transform hover:scale-105 transition-transform duration-150 ease-in-out" > 새 게임 시작 </button> </div> </div> );


const GameScreen: React.FC<GameScreenProps> = ({
  gameState,
  calculatedPlayerShipStats,
  gamePhase,
  onSail,
  onTrade,
  onRest,
  onRestart,
  onResetGame,
  onOpenMapPortModal,
  onInvest,
  onRepairShip,
  onUpgradeShipPart,
  onCombatAction,
  onDelegateCombat,
  // onEndCombatVictory, // This prop seems unused in the GameScreen JSX
  onResupplyFood,
  onPurchaseShip,
  onHireCrew,
  onDismissCrew,
  onAssignOfficer,
  onSetRations,
  onAssignCrewRole,
  onExploreNearbyWaters, // Added
}) => {
  const [currentView, setCurrentView] = useState<'port' | 'map' | 'combat' | 'crew'>('map');
  const [isCrewModalOpen, setIsCrewModalOpen] = useState(false);
  const [showFullLog, setShowFullLog] = useState(false);

  const currentPort = useMemo(() => {
    return gameState.ports.find(p => p.id === gameState.currentPortId);
  }, [gameState.currentPortId, gameState.ports]);

  useEffect(() => {
    if (gameState.currentPortId) setCurrentView('port');
    else if (!gameState.isCombatActive) setCurrentView('map');
  }, [gameState.currentPortId, gameState.isCombatActive]);

  useEffect(() => {
    if (gamePhase === GamePhase.InCombat) setCurrentView('combat');
    else if (currentPort) setCurrentView('port');
    else setCurrentView('map');
  }, [gamePhase, currentPort]);
  
  const handleSail = async (destinationPortId: string) => {
    const success = await onSail(destinationPortId);
    if (success) {
      // setCurrentView('port'); // Sail will set currentPortId to null then to destination
    }
  };

  const openCrewModal = () => setIsCrewModalOpen(true);
  const closeCrewModal = () => setIsCrewModalOpen(false);

  if (gameState.isLoading) {
    return (
      <div className="fixed inset-0 bg-slate-900 bg-opacity-90 flex flex-col items-center justify-center z-[200]">
        <div className="text-amber-400 text-2xl mb-4 animate-pulse">{gameState.isLoadingMessage || "로딩 중..."}</div>
        <div className="w-16 h-16 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }
  
  if (gamePhase === GamePhase.GameOver && gameState.gameOverMessage) {
    return <GameOverPanel message={gameState.gameOverMessage} onRestart={onRestart} />;
  }
  if (gamePhase === GamePhase.Victory && gameState.victoryMessage) {
    return <VictoryPanel message={gameState.victoryMessage} onRestart={onRestart} />;
  }

  const mainActionButtonClass = "py-2 px-4 rounded-md font-semibold transition-all duration-150 ease-in-out shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-opacity-50 text-sm";


  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-950 text-amber-50 p-2 sm:p-4 flex flex-col items-center">
      <header className="w-full max-w-7xl mb-3 flex flex-col sm:flex-row justify-between items-center space-y-2 sm:space-y-0">
        <h1 className="text-3xl sm:text-4xl font-bold text-amber-400 font-cinzel tracking-wider">대항해시대 Lite</h1>
        <div className="flex space-x-2">
          <button 
            onClick={onResetGame} 
            className={`${mainActionButtonClass} bg-red-700 hover:bg-red-600 text-white focus:ring-red-500`}
            title="모든 진행 상황을 초기화하고 새 게임을 시작합니다."
          >
            게임 초기화
          </button>
        </div>
      </header>

      <div className="w-full max-w-7xl grid grid-cols-1 lg:grid-cols-3 gap-3">
        {/* Left Panel: Ship Status & World Map or Combat Panel */}
        <div className="lg:col-span-1 space-y-3 flex flex-col">
          <ShipStatusPanel 
            playerShip={gameState.playerShip} 
            calculatedStats={calculatedPlayerShipStats} 
            gameTime={gameState.gameTime}
            allFactions={gameState.allFactions}
            onSetRations={onSetRations}
            onOpenCrewModal={openCrewModal}
          />
          {currentView !== 'combat' && (
            <WorldMapPanel 
              ports={gameState.ports} 
              currentPortId={gameState.currentPortId} 
              onPortClick={onOpenMapPortModal} 
            />
          )}
           {currentView === 'combat' && gameState.isCombatActive && gameState.pirateShip && (
            <CombatPanel 
                gameState={gameState} 
                calculatedPlayerStats={calculatedPlayerShipStats} 
                onCombatAction={onCombatAction} 
                onDelegateCombat={onDelegateCombat}
            />
        )}
        </div>

        {/* Center Panel: Port Info / Navigation / Main Interaction */}
        <div className="lg:col-span-1">
          {currentView === 'port' && currentPort && (
            <PortInfoPanel
              port={currentPort}
              playerShip={gameState.playerShip}
              calculatedPlayerShipStats={calculatedPlayerShipStats}
              allFactions={gameState.allFactions}
              onTrade={onTrade}
              onRest={onRest}
              onInvest={onInvest}
              onRepairShip={onRepairShip}
              onUpgradeShipPart={onUpgradeShipPart}
              onResupplyFood={onResupplyFood}
              onPurchaseShip={onPurchaseShip}
              onHireCrew={onHireCrew}
              onExploreNearbyWaters={onExploreNearbyWaters} // Added
            />
          )}
          {currentView === 'map' && !gameState.currentPortId && !gameState.isCombatActive && (
             <div className="p-4 bg-slate-800/70 border border-amber-700/60 rounded-lg shadow-lg text-center">
                <h2 className="text-xl text-amber-300 font-semibold mb-2">항해 중...</h2>
                <p className="text-sm text-amber-100 mb-3">
                    드넓은 바다를 항해하고 있습니다. 다음 목적지를 선택하거나, 새로운 발견을 기대하세요.
                </p>
                <p className="text-xs text-slate-400">
                    (현재는 항구에 정박해야 활동 가능합니다. 지도에서 다음 항구를 클릭하여 선택하거나, 가까운 항구로 자동 이동됩니다.)
                </p>
            </div>
          )}
           {currentPort && currentView !== 'combat' && (
            <NavigationPanel 
              ports={gameState.ports} 
              currentPortId={gameState.currentPortId} 
              onSail={handleSail}
              playerShip={gameState.playerShip}
              calculatedPlayerShipStats={calculatedPlayerShipStats}
            />
          )}
        </div>

        {/* Right Panel: Log Messages */}
        <div className="lg:col-span-1 p-3 bg-slate-800/70 border border-amber-700/60 rounded-lg shadow-lg">
          <div className="flex justify-between items-center mb-2">
            <h2 className="text-lg font-semibold text-amber-300">활동 기록</h2>
            <button 
              onClick={() => setShowFullLog(!showFullLog)}
              className="text-xs bg-slate-700 hover:bg-slate-600 text-amber-200 py-1 px-2 rounded"
            >
              {showFullLog ? "간략히 보기" : "전체 보기"}
            </button>
          </div>
          <ul className={`space-y-1 text-xs overflow-y-auto scrollbar-thin scrollbar-thumb-amber-600 scrollbar-track-slate-700 ${showFullLog ? 'max-h-[600px]' : 'max-h-60'}`}>
            {gameState.logMessages.map(log => (
              <li key={log.id} className={`p-1.5 rounded-sm ${ log.type === 'error' ? 'bg-red-800/50 text-red-200' : log.type === 'success' ? 'bg-green-800/50 text-green-200' : log.type === 'event' || log.type === 'discovery' ? 'bg-yellow-800/50 text-yellow-200' : log.type === 'combat' ? 'bg-orange-800/50 text-orange-200' : 'bg-slate-700/50 text-slate-300' }`}>
                {log.text}
              </li>
            ))}
          </ul>
        </div>
      </div>
       {isCrewModalOpen && ( <CrewManagementModal isOpen={isCrewModalOpen} onClose={closeCrewModal} playerShip={gameState.playerShip} calculatedShipStats={calculatedPlayerShipStats} onDismissCrew={onDismissCrew} onAssignOfficer={onAssignOfficer} onAssignCrewRole={onAssignCrewRole} /> )}
    </div>
  );
};

export { GameScreen };
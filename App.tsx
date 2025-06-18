

import React, { useEffect, useState, useCallback } from 'react';
import { GameScreen } from './components/GameScreen';
import { useGameLogic, getCalculatedShipStats } from './hooks/useGameLogic';
import { Port, RationsSetting, CrewRole, CrewMember, ShipUpgradeType } from './types';
import { ALL_SHIP_TYPES } from './constants';
import ConfirmationModal from './components/ConfirmationModal';
import MapPortModal from './components/MapPortModal'; // Added import
import DelegatedCombatResultModal from './components/DelegatedCombatResultModal'; // Added

const App: React.FC = () => {
  const {
    gameState,
    gamePhase,
    initializeGame,
    sail,
    trade,
    restAtPort,
    investInPort,
    repairShip,
    upgradeShipPart,
    handleCombatAction,
    delegateCombat, 
    confirmDelegatedCombat, // Added
    isDelegatedCombatResultModalOpen, // Added
    resupplyFood,
    purchaseShip,
    hireCrewMember,
    dismissCrewMember,
    assignOfficer,
    setRationsSetting,
    assignCrewRole,
    refreshTavernCrew,
    exploreNearbyWaters, 
    resetGameAndClearSave, 
    isResetConfirmationModalOpen,
    confirmGameReset,
    cancelGameReset,
  } = useGameLogic();

  const [selectedMapPort, setSelectedMapPort] = useState<Port | null>(null);
  const [isMapPortModalOpen, setIsMapPortModalOpen] = useState(false);
  
  const calculatedPlayerShipStats = getCalculatedShipStats(gameState.playerShip, ALL_SHIP_TYPES);


  const handleOpenMapPortModal = useCallback((port: Port) => {
    setSelectedMapPort(port);
    setIsMapPortModalOpen(true);
  }, []);

  const handleCloseMapPortModal = useCallback(() => {
    setIsMapPortModalOpen(false);
    setSelectedMapPort(null); // Clear selected port when closing
  }, []);


  useEffect(() => {
    if (gameState.currentPortId) {
      const currentPort = gameState.ports.find(p => p.id === gameState.currentPortId);
      if (currentPort && currentPort.isDiscovered) {
        // Tavern refresh is handled within initializeGame and discoverPort, potentially also sail
      }
    }
  }, [gameState.currentPortId, gameState.ports, gameState.gameTime, refreshTavernCrew]);


  const handleEndCombatVictory = () => {
    // Placeholder or can be removed if specific logic isn't needed here
  };
  


  return (
    <>
      <GameScreen
        gameState={gameState}
        calculatedPlayerShipStats={calculatedPlayerShipStats}
        gamePhase={gamePhase}
        onSail={sail}
        onTrade={trade}
        onRest={restAtPort}
        onRestart={initializeGame} 
        onResetGame={resetGameAndClearSave} 
        onOpenMapPortModal={handleOpenMapPortModal}
        onInvest={investInPort}
        onRepairShip={repairShip}
        onUpgradeShipPart={upgradeShipPart}
        onCombatAction={handleCombatAction}
        onDelegateCombat={delegateCombat} 
        onEndCombatVictory={handleEndCombatVictory}
        onResupplyFood={resupplyFood}
        onPurchaseShip={purchaseShip}
        onHireCrew={hireCrewMember}
        onDismissCrew={dismissCrewMember}
        onAssignOfficer={assignOfficer}
        onSetRations={setRationsSetting}
        onAssignCrewRole={assignCrewRole}
        onExploreNearbyWaters={exploreNearbyWaters} 
      />
      <ConfirmationModal
        isOpen={isResetConfirmationModalOpen}
        title="게임 초기화 확인"
        message="정말로 게임을 초기화하고 모든 저장된 진행 상황을 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다."
        onConfirm={confirmGameReset}
        onCancel={cancelGameReset}
        confirmText="초기화"
        cancelText="취소"
      />
      <MapPortModal 
        isOpen={isMapPortModalOpen}
        port={selectedMapPort}
        onClose={handleCloseMapPortModal}
        isPlayerAtSea={gameState.currentPortId === null}
        onSailRequest={sail}
        playerShip={gameState.playerShip}
        calculatedPlayerShipStats={calculatedPlayerShipStats}
      />
      <DelegatedCombatResultModal
        isOpen={isDelegatedCombatResultModalOpen}
        result={gameState.delegatedCombatOutcomeForModal}
        onConfirm={confirmDelegatedCombat}
      />
    </>
  );
};

export default App;
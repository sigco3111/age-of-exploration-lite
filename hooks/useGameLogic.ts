

import React, { useState, useCallback, useEffect, useRef } from 'react';
import { GameState, Port, PlayerShip, LogMessage, Good, PortGood, GamePhase, EconomicEvent, PirateShipCombatData, ShipTypeData, AllShipTypes, ShipUpgradeType, CrewMember, CrewRole, RationsSetting, TavernCrew, Faction, DelegatedCombatOutcome } from '../types';
import { 
    AUTOSAVE_KEY, 
    INITIAL_GAME_STATE, INITIAL_PORTS, ALL_GOODS, ALL_SHIP_TYPES, ALL_FACTIONS,
    FOOD_COST_PER_UNIT, FOOD_CONSUMPTION_PER_CREW_PER_DAY, MIN_CREW_FOR_SAILING,
    MAX_PORT_INVESTMENT_LEVEL, BASE_INVESTMENT_COST_PER_LEVEL, 
    INVESTMENT_STOCK_INCREASE_PER_LEVEL_SPECIALTY, INVESTMENT_STOCK_INCREASE_PER_LEVEL_OTHER,
    REPUTATION_TIERS, INVESTMENT_REPUTATION_THRESHOLD, INVESTMENT_MAX_REPUTATION_PER_PORT,
    DISCOVERY_REPUTATION_GAIN, TRADE_VALUE_REPUTATION_THRESHOLD, TRADE_REPUTATION_GAIN,
    MIN_REPUTATION, MAX_REPUTATION, MIN_CREW_FOR_SCURVY_EVENT,
    ECONOMIC_EVENT_CHANCE, ECONOMIC_EVENT_DURATION_MIN, ECONOMIC_EVENT_DURATION_MAX,
    SHIPYARD_REPAIR_COST_PER_HULL_POINT, SHIP_UPGRADE_COST_CONFIG, SHIP_UPGRADE_INCREMENTS,
    MORALE_TIERS, MAX_MORALE, MIN_MORALE, MORALE_GAIN_REST,
    MORALE_LOSS_COMBAT_DEFEAT, MORALE_GAIN_COMBAT_VICTORY, MORALE_LOSS_PIRATE_LOOTED, MORALE_LOSS_CREW_DEATH as MORALE_LOSS_CREW_DEATH_CONST,
    PIRATE_ENCOUNTER_CHANCE_BASE, COMBAT_CANNON_STRENGTH_FACTOR, COMBAT_MORALE_STRENGTH_BONUS_HIGH,
    COMBAT_MORALE_STRENGTH_PENALTY_LOW, // PIRATE_BASE_STRENGTH_PER_DAY, // Replaced
    DISTANCE_FROM_LISBON_PIRATE_STRENGTH_MODIFIER, INITIAL_PIRATE_GRACE_DISTANCE, INITIAL_PIRATE_GRACE_STRENGTH_FACTOR,
    FLEE_SUCCESS_BASE_CHANCE,
    LONG_VOYAGE_DAYS_THRESHOLD, MORALE_LOSS_LONG_VOYAGE, COMBAT_CANNON_ACCURACY,
    COMBAT_CANNON_DAMAGE_MIN_FACTOR, COMBAT_CANNON_DAMAGE_MAX_FACTOR,
    PIRATE_NAME_ADJECTIVES, PIRATE_SHIP_TYPES, PIRATE_TACTICS_TYPES,
    PIRATE_LOOT_GOLD_PER_STRENGTH, PIRATE_LOOT_GOOD_CHANCE_PER_STRENGTH,
    PIRATE_LOOT_MAX_GOOD_TYPES, PIRATE_LOOT_MAX_QUANTITY_PER_GOOD_TYPE,
    MIN_CREW_FOR_BOARDING, BOARDING_SUCCESS_BASE_CHANCE, BOARDING_CREW_ADVANTAGE_FACTOR,
    BOARDING_MORALE_ADVANTAGE_FACTOR, BOARDING_MANEUVER_ADVANTAGE_FACTOR,
    BOARDING_PLAYER_CREW_LOSS_ON_FAILURE_MIN, BOARDING_PLAYER_CREW_LOSS_ON_FAILURE_MAX,
    BOARDING_PIRATE_CREW_LOSS_ON_SUCCESS_MIN, BOARDING_PIRATE_CREW_LOSS_ON_SUCCESS_MAX,
    MORALE_GAIN_BOARDING_SUCCESS, MORALE_LOSS_BOARDING_FAILURE,
    BOARDING_VICTORY_GOLD_BONUS_MULTIPLIER, BOARDING_VICTORY_LOOT_CHANCE_MULTIPLIER,
    BOARDING_DIRECT_DAMAGE_ON_FAILURE_FACTOR_MIN, BOARDING_DIRECT_DAMAGE_ON_FAILURE_FACTOR_MAX,
    CREW_ROLES_DATA, RATIONS_SETTINGS_CONFIG, TAVERN_REFRESH_DAYS, MAX_CREW_IN_TAVERN,
    generateRandomCrewMember, generateTavernCrew, ensureMinCrew, OFFICER_CANDIDATE_CHANCE,
    MIN_FACTION_REPUTATION, MAX_FACTION_REPUTATION, FACTION_REPUTATION_TIERS,
    FACTION_TRADE_VALUE_REPUTATION_THRESHOLD, FACTION_TRADE_REPUTATION_GAIN,
    FACTION_INVESTMENT_REPUTATION_GAIN_PER_1000G, getFactionReputationTier,
    CRITICAL_HIT_CHANCE_BASE, CRITICAL_HIT_DAMAGE_MULTIPLIER, MORALE_CRIT_CHANCE_BONUS_HIGH, MORALE_CRIT_CHANCE_PENALTY_LOW,
    FUMBLE_CHANCE_BASE, FUMBLE_SELF_DAMAGE, MORALE_FUMBLE_CHANCE_BONUS_LOW, MORALE_FUMBLE_CHANCE_PENALTY_HIGH,
    EXPLORE_NEARBY_DURATION_MIN, EXPLORE_NEARBY_DURATION_MAX, EXPLORE_NEARBY_GOLD_REWARD_MIN, EXPLORE_NEARBY_GOLD_REWARD_MAX,
    EXPLORE_NEARBY_PIRATE_ENCOUNTER_CHANCE, EXPLORE_NEARBY_PIRATE_STRENGTH_MODIFIER, EXPLORE_NEARBY_DISCOVERY_CHANCE,
    EXPLORE_NEARBY_MORALE_CHANGE_SUCCESS, EXPLORE_NEARBY_MORALE_CHANGE_FAIL, EXPLORE_NEARBY_REPUTATION_GAIN_MINOR_DISCOVERY, EXPLORE_NEARBY_TREASURE_CHANCE,
    WAGE_DIVISOR
} from '../constants';
import { generatePortDescription } from '../services/geminiService';

const CRITICAL_HULL_PERCENT = 0.3; 


export const getCalculatedShipStats = (playerShip: PlayerShip, shipTypesData: AllShipTypes) => {
    const baseShip = shipTypesData[playerShip.shipType];
    if (!baseShip) throw new Error(`Invalid ship type: ${playerShip.shipType}`);
    const upgrades = playerShip.upgrades;

    const maxHull = baseShip.baseMaxHull + (upgrades.hull * SHIP_UPGRADE_INCREMENTS.hull);
    const maxCargo = baseShip.baseMaxCargo + (upgrades.cargo * SHIP_UPGRADE_INCREMENTS.cargo);
    const cannons = baseShip.baseCannons + (upgrades.cannons * SHIP_UPGRADE_INCREMENTS.cannons);
    const sailingSpeed = parseFloat((baseShip.baseSailingSpeed + (upgrades.speed * SHIP_UPGRADE_INCREMENTS.speed)).toFixed(1));
    const combatManeuverability = baseShip.baseCombatManeuverability + (upgrades.maneuverability * SHIP_UPGRADE_INCREMENTS.maneuverability);
    const discoveryRange = parseFloat((baseShip.baseDiscoveryRange + (upgrades.discovery * SHIP_UPGRADE_INCREMENTS.discovery)).toFixed(1));
    const maxCrew = baseShip.baseMaxCrew + (upgrades.crewQuarters * SHIP_UPGRADE_INCREMENTS.crewQuarters);
    const maxFood = baseShip.baseMaxFood; 

    let effectiveSpeed = sailingSpeed;
    let effectiveManeuverability = combatManeuverability;
    let effectiveDiscoveryRange = discoveryRange;
    let effectiveCannons = cannons; 
    
    playerShip.crewMembers.forEach(crew => {
        if(crew.role === 'Navigator' && crew.skillLevel > 2) effectiveSpeed *= (1 + (crew.skillLevel - 2) * 0.02);
        if(crew.role === 'Sailor' && crew.skillLevel > 2) effectiveManeuverability += Math.floor((crew.skillLevel -2) * 0.5);
    });
    
    return {
        maxHull, maxCargo, cannons: effectiveCannons,
        sailingSpeed: parseFloat(effectiveSpeed.toFixed(1)),
        combatManeuverability: Math.round(effectiveManeuverability),
        discoveryRange: parseFloat(effectiveDiscoveryRange.toFixed(1)),
        maxCrew, maxFood, officerSlots: baseShip.officerSlots,
    };
};


export const useGameLogic = () => {
    const [gameState, setGameState] = useState<GameState>(INITIAL_GAME_STATE);
    const [gamePhase, setGamePhase] = useState<GamePhase>(GamePhase.Playing);
    const [reputationFromInvestmentByPort, setReputationFromInvestmentByPort] = useState<Record<string, number>>({});
    const [daysAtSea, setDaysAtSea] = useState(0); 
    const [lastOriginPortIdWhileSailing, setLastOriginPortIdWhileSailing] = useState<string | null>(null);
    const [isResetConfirmationModalOpen, setIsResetConfirmationModalOpen] = useState(false);
    const [isDelegatedCombatResultModalOpen, setIsDelegatedCombatResultModalOpen] = useState(false);


    const gameStateRef = useRef(gameState);
    useEffect(() => { gameStateRef.current = gameState; }, [gameState]);

    const gamePhaseRef = useRef(gamePhase);
    useEffect(() => { gamePhaseRef.current = gamePhase; }, [gamePhase]);

    const lastOriginPortIdWhileSailingRef = useRef(lastOriginPortIdWhileSailing);
    useEffect(() => { lastOriginPortIdWhileSailingRef.current = lastOriginPortIdWhileSailing; }, [lastOriginPortIdWhileSailing]);
    
    const delegatedCombatOutcomeForModalRef = useRef(gameState.delegatedCombatOutcomeForModal);
    useEffect(() => { delegatedCombatOutcomeForModalRef.current = gameState.delegatedCombatOutcomeForModal; }, [gameState.delegatedCombatOutcomeForModal]);

    const isDelegatedCombatResultModalOpenRef = useRef(isDelegatedCombatResultModalOpen);
    useEffect(() => { isDelegatedCombatResultModalOpenRef.current = isDelegatedCombatResultModalOpen; }, [isDelegatedCombatResultModalOpen]);


    const addLog = useCallback((text: string, type: LogMessage['type']) => {
      setGameState(prev => ({
        ...prev,
        logMessages: [{ id: Date.now().toString() + Math.random(), text, type, timestamp: Date.now() }, ...prev.logMessages.slice(0, 99)],
      }));
    }, []);

    const saveGameStateToLocalStorage = useCallback((stateToSave: GameState) => {
      try {
        if (stateToSave.gameOverMessage || stateToSave.victoryMessage) {
            return;
        }
        const storableState: GameState = {
          ...stateToSave,
          isLoading: false,
          isLoadingMessage: '',
          isCombatActive: false, 
          pirateShip: null,
          combatLog: stateToSave.combatLog.slice(0, 20), 
          logMessages: stateToSave.logMessages.slice(0, 50),
          delegatedCombatOutcomeForModal: null, // Don't save modal state
        };
        localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(storableState));
      } catch (error) {
        console.error("Error saving game state:", error);
        addLog("자동 저장에 실패했습니다.", 'error');
      }
    }, [addLog]);
    
    const addCombatLog = useCallback((text: string) => {
      setGameState(prev => ({ ...prev, combatLog: [text, ...prev.combatLog].slice(0, 20) })); 
    }, []);

    const updateMorale = useCallback((change: number, reason?: string) => {
      setGameState(prev => {
          const newMorale = Math.max(MIN_MORALE, Math.min(MAX_MORALE, prev.playerShip.morale + change));
          if (newMorale !== prev.playerShip.morale && reason) {
               addLog(`사기 변경: ${reason} (${change > 0 ? '+' : ''}${change.toFixed(0)}). 현재 사기: ${newMorale.toFixed(0)}`, 'crew');
          }
           return { ...prev, playerShip: { ...prev.playerShip, morale: newMorale }};
      });
    }, [addLog]);

    const updateReputation = useCallback((change: number, reason?: string) => { 
      setGameState(prev => {
          const newReputation = Math.max(MIN_REPUTATION, Math.min(MAX_REPUTATION, prev.playerShip.reputation + change));
          if (newReputation !== prev.playerShip.reputation) {
              const diff = newReputation - prev.playerShip.reputation;
              addLog(`일반 평판이 ${diff.toFixed(1)}만큼 ${diff > 0 ? '상승' : '하락'}했습니다.${reason ? ` 이유: ${reason}.` : ''} (현재: ${newReputation.toFixed(1)})`, 'reputation');
          }
          return { ...prev, playerShip: { ...prev.playerShip, reputation: newReputation } };
      });
    }, [addLog]);

    const updateFactionReputation = useCallback((factionId: string, change: number, reason: string) => {
      setGameState(prev => {
          const faction = prev.allFactions.find(f => f.id === factionId);
          if (!faction) return prev;

          const oldRep = prev.playerShip.factionReputations[factionId] || 0;
          const newRep = Math.max(MIN_FACTION_REPUTATION, Math.min(MAX_FACTION_REPUTATION, oldRep + change));
          
          if (newRep !== oldRep) {
              const diff = newRep - oldRep;
              const factionName = faction.name;
              const oldTier = getFactionReputationTier(oldRep).name;
              const newTier = getFactionReputationTier(newRep).name;
              let logText = `${factionName} 평판 ${diff.toFixed(1)} ${diff > 0 ? '상승' : '하락'}. 이유: ${reason}. 현재: ${newRep.toFixed(1)} (${newTier})`;
              if(oldTier !== newTier) logText += ` (관계 단계 변경: ${oldTier} -> ${newTier})`;
              addLog(logText, 'faction');

              const updatedReputations = { ...prev.playerShip.factionReputations, [factionId]: newRep };
              return { ...prev, playerShip: { ...prev.playerShip, factionReputations: updatedReputations }};
          }
          return prev;
      });
    }, [addLog]);

    const getFactionPriceAdjustment = useCallback((factionId: string | null, playerFactionReputations: Record<string, number>): number => {
      if (!factionId) return 1.0; 
      const reputation = playerFactionReputations[factionId] || 0;

      if (reputation >= 76) return 0.90; 
      if (reputation >= 26) return 0.95; 
      if (reputation <= -76) return 1.25; 
      if (reputation <= -26) return 1.15; 
      if (reputation <= -1) return 1.07;  
      
      return 1.0; 
    }, []);

    const updatePortPrices = useCallback((portId: string) => {
      setGameState(prev => {
          const port = prev.ports.find(p => p.id === portId);
          if (!port) return prev;

          const generalReputation = prev.playerShip.reputation;
          let generalPriceAdjFactor = 1.0;
          if (generalReputation > 50) generalPriceAdjFactor = 0.98; 
          else if (generalReputation < -20) generalPriceAdjFactor = 1.02; 
          
          const factionPriceAdjFactor = getFactionPriceAdjustment(port.factionId, prev.playerShip.factionReputations);

          const newPorts = prev.ports.map(p => {
              if (p.id === portId) {
                  const updatedGoods = p.goods.map(pg => {
                      let baseCalcPrice = pg.basePrice;
                      const activeEvent = p.activeEconomicEvents.find(event => event.goodId === pg.id);
                      let eventPriceMod = 1.0, eventStockMod = 1.0, eventDemandFactorMod = 1.0;

                      if (activeEvent) {
                          if (activeEvent.priceModifier) eventPriceMod = activeEvent.priceModifier;
                          if (activeEvent.stockModifier) eventStockMod = activeEvent.stockModifier;
                          if (activeEvent.demandFactorModifier) eventDemandFactorMod = activeEvent.demandFactorModifier;
                      }

                      let newPrice = pg.basePrice;
                      let newStock = pg.stock; 
                      let newDemandFactor = pg.demandFactor; 

                      if (pg.isSelling) { 
                          newPrice = baseCalcPrice * (1 + (Math.max(10, 50 - pg.stock)) / 200); 
                          newPrice *= eventPriceMod;
                          newPrice *= generalPriceAdjFactor;
                          newPrice *= factionPriceAdjFactor; 
                          newStock = Math.round(pg.stock * eventStockMod); 
                      } else { 
                          newDemandFactor = pg.demandFactor * eventDemandFactorMod; 
                          newPrice = baseCalcPrice * newDemandFactor * (1 + (Math.max(10, 50 - pg.stock))/100); 
                          newPrice *= eventPriceMod; 
                          newPrice *= generalPriceAdjFactor; 
                          newPrice *= factionPriceAdjFactor; 
                      }
                      return { ...pg, currentPrice: Math.max(1, Math.round(newPrice)), stock: Math.max(0, newStock), demandFactor: newDemandFactor };
                  });
                  return { ...p, goods: updatedGoods };
              }
              return p;
          });
          return { ...prev, ports: newPorts };
      });
    }, [getFactionPriceAdjustment]); 

    const refreshTavernCrew = useCallback((portId: string, gameTimeParam: number) => { 
      setGameState(prev => {
          const portIndex = prev.ports.findIndex(p => p.id === portId);
          if (portIndex === -1) return prev;
          const port = prev.ports[portIndex];
          if (gameTimeParam < port.tavern.lastRefreshedDay + TAVERN_REFRESH_DAYS && port.tavern.availableCrew.length > 0) return prev;
          
          const newTavernCrew = generateTavernCrew(portId, MAX_CREW_IN_TAVERN);
          const newPorts = [...prev.ports];
          newPorts[portIndex] = { ...port, tavern: { ...port.tavern, availableCrew: newTavernCrew, lastRefreshedDay: gameTimeParam } };
          addLog(`${port.name}의 선술집에 새로운 선원들이 도착했습니다.`, 'info');
          return { ...prev, ports: newPorts };
      });
    }, [addLog]);

    const advanceDayAndManageEvents = useCallback(() => {
        let wasGameOverSetInThisCall = false;
        setGameState(prev => {
            if (prev.gameOverMessage || prev.victoryMessage) {
                return prev;
            }
    
            let { playerShip, gameTime, ports: prevPorts, currentPortId } = { ...prev };
            let newPlayerShipState = { ...playerShip };
            let newGameOverMessage: string | null = prev.gameOverMessage; 
            let moraleChangeTotal = 0;
            let moraleReasons: string[] = [];
    
            const totalDailyWage = newPlayerShipState.crewMembers.reduce((sum, crew) => sum + crew.wage, 0) / WAGE_DIVISOR;
    
            if (!newGameOverMessage) {
                if (totalDailyWage > 0) {
                    if (newPlayerShipState.gold < totalDailyWage) { 
                        if (newPlayerShipState.gold > 0) {
                             addLog(`선원 급여 ${totalDailyWage.toFixed(0)}G 지불에 금화가 부족합니다. ${newPlayerShipState.gold.toFixed(0)}G만 지불 후 금화 소진.`, 'error');
                        } else { 
                             addLog(`금화가 ${newPlayerShipState.gold.toFixed(0)}G인 상태에서 선원 급여 ${totalDailyWage.toFixed(0)}G를 지불할 수 없습니다.`, 'error');
                        }
                        moraleChangeTotal -= 10;
                        moraleReasons.push("급여 일부/미지급");
                        newPlayerShipState.gold = 0; 
                        newGameOverMessage = "항해 자원이 부족하여 게임오버 (금화 부족)";
                        if (!prev.gameOverMessage) wasGameOverSetInThisCall = true;
                    } else { 
                        newPlayerShipState.gold -= totalDailyWage;
                        // addLog(`선원 급여 ${totalDailyWage.toFixed(0)}G 지불. 남은 금화: ${newPlayerShipState.gold.toFixed(0)}G`, 'info'); // Too verbose for every day
                    }
                }
            }
    
            if (!newGameOverMessage) {
                const rationsConfig = RATIONS_SETTINGS_CONFIG[newPlayerShipState.rationsSetting];
                const dailyCrewFoodConsumption = newPlayerShipState.crewMembers.length * FOOD_CONSUMPTION_PER_CREW_PER_DAY * rationsConfig.foodModifier;
                let foodAfterConsumption = newPlayerShipState.food - dailyCrewFoodConsumption;
    
                if (newPlayerShipState.food <= 0 && rationsConfig.foodModifier > 0 && dailyCrewFoodConsumption > 0) {
                    moraleChangeTotal += RATIONS_SETTINGS_CONFIG['None'].moraleModifierPerDay; 
                    moraleReasons.push("식량 없음 (배급 시도)");
                    foodAfterConsumption = 0;
                } else if (newPlayerShipState.food < dailyCrewFoodConsumption && rationsConfig.foodModifier > 0 && dailyCrewFoodConsumption > 0) {
                    moraleChangeTotal += rationsConfig.moraleModifierPerDay; 
                    moraleReasons.push("식량 부족");
                } else if (rationsConfig.foodModifier > 0 || dailyCrewFoodConsumption > 0) { 
                    moraleChangeTotal += rationsConfig.moraleModifierPerDay;
                    if (rationsConfig.moraleModifierPerDay !== 0) moraleReasons.push(`배급 (${newPlayerShipState.rationsSetting})`);
                } else { 
                    moraleChangeTotal += rationsConfig.moraleModifierPerDay;
                    moraleReasons.push(`배급 (${newPlayerShipState.rationsSetting})`);
                }
                newPlayerShipState.food = Math.max(0, foodAfterConsumption);

                 if (newPlayerShipState.food <= 0 && newPlayerShipState.crewMembers.length > 0 && (rationsConfig.foodModifier > 0 && dailyCrewFoodConsumption > 0)) {
                    // addLog("식량이 모두 떨어졌습니다! 선원들이 굶주리고 있습니다!", 'error'); // Logged once usually
                     if(!newGameOverMessage && gameTime > 3) { 
                       let daysWithoutFood = prev.playerShip.customData?.daysWithoutFood || 0;
                       daysWithoutFood = newPlayerShipState.food <= 0 ? daysWithoutFood + 1 : 1; 
                       newPlayerShipState.customData = {...(newPlayerShipState.customData || {}), daysWithoutFood };
                       if (daysWithoutFood > 3) {
                         newGameOverMessage = "선원들이 굶주림으로 사망하여 게임 오버";
                         if (!prev.gameOverMessage) wasGameOverSetInThisCall = true;
                       }
                     }
                } else if (newPlayerShipState.food > 0) {
                     if(newPlayerShipState.customData?.daysWithoutFood) {
                        const { daysWithoutFood, ...restCustomData } = newPlayerShipState.customData;
                        newPlayerShipState.customData = Object.keys(restCustomData).length > 0 ? restCustomData : undefined;
                     }
                }
            }
    
            if (!newGameOverMessage) {
                if (daysAtSea > LONG_VOYAGE_DAYS_THRESHOLD) {
                    moraleChangeTotal -= MORALE_LOSS_LONG_VOYAGE;
                    moraleReasons.push("긴 항해");
                }
    
                let finalCrewMembers = [...newPlayerShipState.crewMembers];
                if ((newPlayerShipState.rationsSetting === 'Half' || newPlayerShipState.rationsSetting === 'None' || newPlayerShipState.food <= 0)) {
                    finalCrewMembers.forEach((crew, index) => {
                        if (crew.status === 'healthy' && Math.random() < 0.02) { 
                            finalCrewMembers[index] = { ...crew, status: 'sick_scurvy' };
                            addLog(`${crew.name}이(가) 괴혈병에 걸렸습니다!`, 'crew');
                            moraleChangeTotal -= 1;
                            moraleReasons.push("선원 괴혈병 발생");
                        }
                    });
                }
                const doctor = finalCrewMembers.find(c => c.role === 'Doctor' && c.status === 'healthy');
                if (doctor) {
                    finalCrewMembers.forEach((crew, index) => {
                        if (crew.status !== 'healthy' && Math.random() < (0.1 + doctor.skillLevel * 0.05)) { 
                            addLog(`${doctor.name}의 보살핌으로 ${crew.name}이(가) 회복되었습니다! (${crew.status} -> healthy)`, 'crew');
                            finalCrewMembers[index] = { ...crew, status: 'healthy' };
                        }
                    });
                }
                finalCrewMembers = finalCrewMembers.filter(crew => {
                    if (crew.status === 'sick_fever' || crew.status === 'sick_scurvy') {
                        if (Math.random() < 0.015) { 
                            addLog(`${crew.name}이(가) 병으로 사망했습니다... (${crew.status})`, 'error');
                            moraleChangeTotal += MORALE_LOSS_CREW_DEATH_CONST;
                            moraleReasons.push(`${crew.name} 병사`);
                            return false; 
                        }
                    }
                    return true;
                });

                newPlayerShipState.crewMembers = finalCrewMembers;
                if (newPlayerShipState.crewMembers.length < MIN_CREW_FOR_SAILING && newPlayerShipState.crewMembers.length > 0 && !newGameOverMessage) {
                    // addLog("선원 수가 최소 항해 인원 미만이 되었습니다!", "error"); // Can be spammy
                } else if (newPlayerShipState.crewMembers.length === 0 && !newGameOverMessage) {
                    addLog("모든 선원을 잃었습니다!", "error");
                    newGameOverMessage = "모든 선원을 잃어 항해 불가";
                    if (!prev.gameOverMessage) wasGameOverSetInThisCall = true;
                }
            }
    
            const newMorale = Math.max(MIN_MORALE, Math.min(MAX_MORALE, newPlayerShipState.morale + moraleChangeTotal));
            newPlayerShipState.morale = newMorale;
            if (moraleChangeTotal !== 0 && moraleReasons.length > 0 && !newGameOverMessage) {
                 const loggedMoraleChangeValue = moraleReasons.reduce((acc, reason) => {
                    if (reason.includes("급여 일부/미지급")) return acc -10;
                    if (reason.includes("식량 없음")) return acc + RATIONS_SETTINGS_CONFIG['None'].moraleModifierPerDay;
                    if (reason.includes("식량 부족") || reason.includes("배급")) return acc + RATIONS_SETTINGS_CONFIG[playerShip.rationsSetting].moraleModifierPerDay;
                    if (reason.includes("긴 항해")) return acc - MORALE_LOSS_LONG_VOYAGE;
                    if (reason.includes("선원 괴혈병 발생")) return acc -1;
                    if (reason.includes("병사")) return acc + MORALE_LOSS_CREW_DEATH_CONST;
                    return acc; 
                }, 0);
                if (loggedMoraleChangeValue !== 0) { // Only log if there's an actual change due to these reasons
                    addLog(`사기 변경: ${moraleReasons.join(', ')} (총 효과 ${loggedMoraleChangeValue > 0 ? '+' : ''}${loggedMoraleChangeValue.toFixed(0)}). 현재 사기: ${newPlayerShipState.morale.toFixed(0)}`, 'crew');
                }
            }
    
            const updatedPorts = prevPorts.map(port => {
                const updatedEvents = port.activeEconomicEvents.map(event => ({ ...event, turnsRemaining: event.turnsRemaining - 1 })).filter(event => event.turnsRemaining > 0);
                if (port.activeEconomicEvents.length > updatedEvents.length && !newGameOverMessage) {
                    const expiredEvent = port.activeEconomicEvents.find(oe => !updatedEvents.some(ne => ne.goodId === oe.goodId && oe.eventType === ne.eventType));
                    if (expiredEvent && currentPortId === port.id) { 
                        addLog(`${port.name}의 ${ALL_GOODS.find(g => g.id === expiredEvent.goodId)?.name} 관련 경제 이벤트가 종료되었습니다.`, 'event');
                    }
                }
                return { ...port, activeEconomicEvents: updatedEvents };
            });
    
            if (newPlayerShipState.gold < 0 && !newGameOverMessage) { 
                 addLog(`금화 부족으로 파산했습니다. (${newPlayerShipState.gold.toFixed(0)}G)`, 'error');
                 newGameOverMessage = "항해 자원이 부족하여 게임오버 (금화 부족)";
                 if (!prev.gameOverMessage) wasGameOverSetInThisCall = true;
            }
    
            if (newGameOverMessage && newPlayerShipState.gold < 0) { 
                newPlayerShipState.gold = 0;
            }
    
            return { ...prev, playerShip: newPlayerShipState, ports: updatedPorts, gameTime: gameTime + 1, gameOverMessage: newGameOverMessage };
        });
    
        if (wasGameOverSetInThisCall && gamePhaseRef.current !== GamePhase.GameOver) { 
            // Game over was set, phase will update in useEffect
        }
    
        if (gamePhaseRef.current === GamePhase.Playing && !gameStateRef.current.gameOverMessage) {
             setDaysAtSea(prevVal => prevVal + 1);
             const currentPortIdFromState = gameStateRef.current.currentPortId; 
             if (currentPortIdFromState) {
                 updatePortPrices(currentPortIdFromState);
             }
        }
    }, [addLog, updatePortPrices, daysAtSea]); 

    useEffect(() => {
        if (gameState.gameOverMessage && gamePhaseRef.current !== GamePhase.GameOver && gamePhaseRef.current !== GamePhase.Victory) {
            setGamePhase(GamePhase.GameOver);
        }
    }, [gameState.gameOverMessage]);


    const initializeGame = useCallback(() => {
      let loadedState: GameState | null = null;
      try {
        const savedGameJson = localStorage.getItem(AUTOSAVE_KEY);
        if (savedGameJson) {
          loadedState = JSON.parse(savedGameJson) as GameState;
          if (!loadedState || !loadedState.playerShip || !loadedState.ports || loadedState.ports.length === 0) {
              addLog("저장된 게임 데이터가 유효하지 않아 새 게임을 시작합니다.", "error");
              loadedState = null;
              localStorage.removeItem(AUTOSAVE_KEY); 
          } else {
              loadedState.playerShip.crewMembers = loadedState.playerShip.crewMembers || [];
              const shipDataForLoaded = ALL_SHIP_TYPES[loadedState.playerShip.shipType] || ALL_SHIP_TYPES['starter_caravel'];
              loadedState.playerShip.officers = loadedState.playerShip.officers || Array(shipDataForLoaded.officerSlots).fill(null);
              loadedState.playerShip.cargo = loadedState.playerShip.cargo || [];
              loadedState.logMessages = loadedState.logMessages || [];
              loadedState.allFactions = ALL_FACTIONS; 
              loadedState.ports = loadedState.ports.map(p => ({
                  ...p,
                  tavern: p.tavern || { availableCrew: [], rumors: [], lastRefreshedDay: 0 }
              }));
              loadedState.playerShip.customData = loadedState.playerShip.customData || {}; 
              loadedState.delegatedCombatOutcomeForModal = null; // Ensure this is not loaded
          }
        }
      } catch (error) {
        console.error("Error loading saved game:", error);
        addLog("저장된 게임을 불러오는 중 오류가 발생했습니다. 새 게임을 시작합니다.", 'error');
        loadedState = null;
        localStorage.removeItem(AUTOSAVE_KEY); 
      }

      if (loadedState) {
        setReputationFromInvestmentByPort({}); 
        setDaysAtSea(0); 
        setLastOriginPortIdWhileSailing(null); 
        const finalLoadedState: GameState = {
          ...loadedState,
          isLoading: false,
          isLoadingMessage: '',
          isCombatActive: false, 
          pirateShip: null,    
          combatLog: [],       
          gameOverMessage: null, 
          victoryMessage: null,  
          delegatedCombatOutcomeForModal: null,
        };
        setGameState(finalLoadedState);
        
        const dailyWageIfAny = (finalLoadedState.playerShip.crewMembers.reduce((s,c)=>s+c.wage,0) / WAGE_DIVISOR);
        if (finalLoadedState.playerShip.gold <= 0 && dailyWageIfAny > 0) {
            setGameState(prev => ({...prev, playerShip: {...prev.playerShip, gold: 0}, gameOverMessage: "항해 자원이 부족하여 게임오버 (금화 부족)"}));
            addLog("불러온 게임에서 금화가 0이하이고 지불할 급여가 있어 게임 오버 처리됩니다.", "error");
        } else {
           setGamePhase(GamePhase.Playing); 
           if (finalLoadedState.currentPortId) {
             updatePortPrices(finalLoadedState.currentPortId);
             refreshTavernCrew(finalLoadedState.currentPortId, finalLoadedState.gameTime);
           }
           addLog("저장된 게임을 성공적으로 불러왔습니다. 모험을 계속하세요!", 'success');
        }
      } else {
        const initialShipType = INITIAL_GAME_STATE.playerShip.shipType;
        const initialShipData = ALL_SHIP_TYPES[initialShipType];
        const initialFactionReputations: Record<string, number> = {};
        ALL_FACTIONS.forEach(faction => {
            initialFactionReputations[faction.id] = faction.defaultReputation;
        });
        const initialPlayerShip: PlayerShip = {
            ...INITIAL_GAME_STATE.playerShip,
            shipType: initialShipType, name: "모험호", cargo: [],
            upgrades: { hull: 0, cargo: 0, cannons: 0, speed: 0, maneuverability: 0, discovery: 0, crewQuarters: 0 },
            crewMembers: ensureMinCrew([...INITIAL_GAME_STATE.playerShip.crewMembers], initialShipData.baseMaxCrew),
            officers: Array(initialShipData.officerSlots).fill(null),
            food: initialShipData.baseMaxFood, currentHull: initialShipData.baseMaxHull,
            factionReputations: initialFactionReputations,
            gold: INITIAL_GAME_STATE.playerShip.gold, 
            morale: INITIAL_GAME_STATE.playerShip.morale,
            rationsSetting: INITIAL_GAME_STATE.playerShip.rationsSetting,
            customData: {}, 
        };
        const initializedPorts: Port[] = INITIAL_PORTS.map(p => ({
            ...p, originalDescription: p.originalDescription || p.description,
            description: p.isDiscovered ? (p.originalDescription || p.description) : "미지의 항구. 어떤 보물과 위험이 기다리고 있을지 아무도 모릅니다.",
            investmentLevel: 0, currentInvestment: 0, investmentRequiredForNextLevel: BASE_INVESTMENT_COST_PER_LEVEL,
            maxInvestmentLevel: MAX_PORT_INVESTMENT_LEVEL, goods: p.goods.map(g => ({...g})),
            specialtyGoods: p.specialtyGoods || [], activeEconomicEvents: [], hasShipyard: p.hasShipyard || false,
            tavern: { ...p.tavern, availableCrew: generateTavernCrew(p.id, MAX_CREW_IN_TAVERN), lastRefreshedDay: 0 },
            factionId: p.factionId || null,
        }));
        setReputationFromInvestmentByPort({}); setDaysAtSea(0); setLastOriginPortIdWhileSailing(null);
        const initialGameStateWithCorrectPorts: GameState = { 
            ...INITIAL_GAME_STATE, playerShip: initialPlayerShip, ports: initializedPorts, allFactions: ALL_FACTIONS,
            logMessages: [{ id: 'start', text: `리스본에서 모험이 시작됩니다! 드넓은 세계를 탐험하고, 부를 쌓고, 알려진 ${initializedPorts.length}개의 항구를 모두 발견하세요!`, type: 'info' as const, timestamp: Date.now() }],
            currentPortId: INITIAL_GAME_STATE.currentPortId, gameTime: 0, isLoading: false, isLoadingMessage: '',
            gameOverMessage: null, victoryMessage: null, targetGold: INITIAL_GAME_STATE.targetGold, targetDiscoveries: initializedPorts.length, 
            isCombatActive: false, combatLog: [], pirateShip: null, delegatedCombatOutcomeForModal: null,
        };
        setGameState(initialGameStateWithCorrectPorts);
        setGamePhase(GamePhase.Playing);
        if (initialGameStateWithCorrectPorts.currentPortId) {
            updatePortPrices(initialGameStateWithCorrectPorts.currentPortId);
            refreshTavernCrew(initialGameStateWithCorrectPorts.currentPortId, 0);
        }
        addLog('새로운 게임이 시작되었습니다. 환영합니다, 선장님!', 'success');
        saveGameStateToLocalStorage(initialGameStateWithCorrectPorts); 
      }
    }, [updatePortPrices, addLog, refreshTavernCrew, saveGameStateToLocalStorage]); 
    
    useEffect(() => { initializeGame(); }, [initializeGame]); 

    const requestGameReset = useCallback(() => {
      setIsResetConfirmationModalOpen(true);
    }, []);

    const confirmGameReset = useCallback(() => {
      try {
          localStorage.removeItem(AUTOSAVE_KEY);
          addLog("자동 저장된 데이터가 삭제되었습니다.", 'event');
      } catch (error) {
          console.error("Error clearing saved game:", error);
          addLog("저장된 데이터 삭제 중 오류 발생.", 'error');
      }
      initializeGame(); 
      addLog("게임이 초기화되었습니다. 새로운 모험을 시작하세요!", 'success');
      setIsResetConfirmationModalOpen(false);
    }, [initializeGame, addLog]);

    const cancelGameReset = useCallback(() => {
      setIsResetConfirmationModalOpen(false);
    }, []);

    useEffect(() => {
      const handleBeforeUnload = () => {
        const currentGameStateForSave = gameStateRef.current; 
        if (gamePhaseRef.current === GamePhase.Playing && !currentGameStateForSave.isLoading && !currentGameStateForSave.gameOverMessage && !currentGameStateForSave.victoryMessage) {
             saveGameStateToLocalStorage(currentGameStateForSave);
        }
      };
      window.addEventListener('beforeunload', handleBeforeUnload);
      return () => {
        window.removeEventListener('beforeunload', handleBeforeUnload);
        const currentGameStateForSave = gameStateRef.current;
        if (gamePhaseRef.current === GamePhase.Playing && !currentGameStateForSave.isLoading && !currentGameStateForSave.gameOverMessage && !currentGameStateForSave.victoryMessage) {
            saveGameStateToLocalStorage(currentGameStateForSave); 
        }
      };
    }, [saveGameStateToLocalStorage]); 

    const discoverPort = useCallback(async (portId: string) => {
      const currentGameState = gameStateRef.current; 
      const portToDiscover = currentGameState.ports.find(p => p.id === portId);
      if (portToDiscover && !portToDiscover.isDiscovered) {
          const discoveryGoldBonus = 150;
          let discoveredPortUpdated = { ...portToDiscover, isDiscovered: true, description: "항구 정보를 생성 중입니다..." };
          setGameState(prev => ({ ...prev, playerShip: { ...prev.playerShip, gold: prev.playerShip.gold + discoveryGoldBonus, }, ports: prev.ports.map(p => p.id === portId ? discoveredPortUpdated : p), isLoadingMessage: `${portToDiscover.name} 발견! 항구 정보를 가져오는 중...` }));
          addLog(`${portToDiscover.name} 항구를 발견했습니다! 보너스 ${discoveryGoldBonus} 금화를 획득했습니다!`, 'discovery');
          updateReputation(DISCOVERY_REPUTATION_GAIN, `${portToDiscover.name} 발견`); 
          if (portToDiscover.factionId) {
              updateFactionReputation(portToDiscover.factionId, 5, `${portToDiscover.name} 발견`); 
          }

          let finalDescription = portToDiscover.originalDescription || "새롭게 발견된 항구입니다.";
          try {
              addLog(`${portToDiscover.name}의 상세 정보를 생성합니다...`, 'info'); 
              const generatedDesc = await generatePortDescription(portToDiscover.name, portToDiscover.originalDescription || "새로운 항구");
              finalDescription = generatedDesc; 
              addLog(`${portToDiscover.name}의 새로운 정보 획득 완료!`, 'event');
          } catch (error) { 
              addLog(`${portToDiscover.name}의 상세 정보 생성 중 오류 발생. 기본 정보를 사용합니다.`, 'error'); 
          }
          
          discoveredPortUpdated = { ...discoveredPortUpdated, description: finalDescription };
          
          setGameState(prev => {
              const newState = { ...prev, ports: prev.ports.map(p => p.id === portId ? discoveredPortUpdated : p), isLoadingMessage: '', };
              if (!(newState.ports.filter(p => p.isDiscovered).length >= newState.targetDiscoveries && newState.playerShip.gold >= newState.targetGold) && !newState.gameOverMessage && !newState.victoryMessage) {
                  saveGameStateToLocalStorage(newState);
              }
              return newState;
          });
          
          updatePortPrices(portId); refreshTavernCrew(portId, currentGameState.gameTime); 
          const discoveredCount = gameStateRef.current.ports.filter(p => p.isDiscovered).length; 
          const currentGold = gameStateRef.current.playerShip.gold; 
          const targetDiscoveries = gameStateRef.current.targetDiscoveries; 
          const targetGold = gameStateRef.current.targetGold;

          if (discoveredCount >= targetDiscoveries && currentGold >= targetGold) {
              setGameState(prev => ({ ...prev, victoryMessage: `축하합니다! 알려진 모든 ${targetDiscoveries}개 주요 항구를 발견하고 ${currentGold.toFixed(0)} 골드의 재산을 모았습니다!` }));
          } else if (discoveredCount >= targetDiscoveries) { addLog(`알려진 ${targetDiscoveries}개의 주요 항구를 모두 발견했습니다! 이제 ${targetGold} 골드를 모아 당신의 유산을 확보하세요!`, 'event'); }
      } else if (portToDiscover && portToDiscover.isDiscovered) { updatePortPrices(portId); refreshTavernCrew(portId, currentGameState.gameTime); } 
    }, [addLog, updatePortPrices, updateReputation, updateFactionReputation, refreshTavernCrew, saveGameStateToLocalStorage]); 

    useEffect(() => { 
        if (gameState.victoryMessage && gamePhaseRef.current !== GamePhase.Victory && gamePhaseRef.current !== GamePhase.GameOver) {
            setGamePhase(GamePhase.Victory);
        }
    }, [gameState.victoryMessage]);

    const triggerEconomicEvent = useCallback((portId: string) => { 
      if (Math.random() > ECONOMIC_EVENT_CHANCE) return;
      setGameState(prev => {
          const portIndex = prev.ports.findIndex(p => p.id === portId); if (portIndex === -1) return prev;
          const port = prev.ports[portIndex]; if (port.goods.length === 0) return prev;
          const goodForEvent = port.goods[Math.floor(Math.random() * port.goods.length)];
          const eventTypeRoll = Math.random(); let newEvent: EconomicEvent | null = null;
          const duration = Math.floor(Math.random() * (ECONOMIC_EVENT_DURATION_MAX - ECONOMIC_EVENT_DURATION_MIN + 1)) + ECONOMIC_EVENT_DURATION_MIN;
          if (eventTypeRoll < 0.25) { newEvent = { goodId: goodForEvent.id, eventType: 'boom', priceModifier: 0.7 + Math.random() * 0.1, stockModifier: 1.5 + Math.random() * 0.5, turnsRemaining: duration, description: `${goodForEvent.name} 공급 과잉! 가격 하락 및 재고 증가.` }; }
          else if (eventTypeRoll < 0.5) { newEvent = { goodId: goodForEvent.id, eventType: 'shortage', priceModifier: 1.3 + Math.random() * 0.2, stockModifier: 0.5 + Math.random() * 0.2, turnsRemaining: duration, description: `${goodForEvent.name} 부족 사태! 가격 급등 및 재고 감소.` }; }
          else if (eventTypeRoll < 0.75 && goodForEvent.isBuying) { newEvent = { goodId: goodForEvent.id, eventType: 'demand_surge', demandFactorModifier: 1.2 + Math.random() * 0.3, turnsRemaining: duration, description: `${port.name}에서 ${goodForEvent.name} 수요 급증! 더 높은 가격에 매입.` }; }
          else if (goodForEvent.isSelling) { newEvent = { goodId: goodForEvent.id, eventType: 'boom', priceModifier: 0.7 + Math.random() * 0.1, stockModifier: 1.5 + Math.random() * 0.5, turnsRemaining: duration, description: `${goodForEvent.name} 공급 과잉! 가격 하락 및 재고 증가.` }; }
          if (newEvent) { const existingEventIndex = port.activeEconomicEvents.findIndex(e => e.goodId === newEvent!.goodId); let updatedEvents = [...port.activeEconomicEvents]; if (existingEventIndex !== -1) { updatedEvents[existingEventIndex] = newEvent; } else { updatedEvents.push(newEvent); } const newPorts = [...prev.ports]; newPorts[portIndex] = { ...port, activeEconomicEvents: updatedEvents }; addLog(`${port.name} 경제 변동: ${newEvent.description}`, 'event'); 
          const newState = { ...prev, ports: newPorts }; 
          return newState; } return prev;
      }); if(portId) updatePortPrices(portId);
    }, [addLog, updatePortPrices]);

    const startCombat = useCallback((pirateStrengthModifierOverride: number = 1.0) => {  
      const currentGameStateValue = gameStateRef.current; 
      const { playerShip, gameTime, currentPortId, ports } = currentGameStateValue; 
      const playerStats = getCalculatedShipStats(playerShip, ALL_SHIP_TYPES);
      
      const pirateAdj = PIRATE_NAME_ADJECTIVES[Math.floor(Math.random() * PIRATE_NAME_ADJECTIVES.length)];
      const pirateType = PIRATE_SHIP_TYPES[Math.floor(Math.random() * PIRATE_SHIP_TYPES.length)];
      const pirateName = `${pirateAdj} ${pirateType}`; 
      const pirateTactic = PIRATE_TACTICS_TYPES[Math.floor(Math.random() * PIRATE_TACTICS_TYPES.length)];

      let encounterX = 0; let encounterY = 0;
      const currentPortForEncounter = currentPortId ? ports.find(p=>p.id === currentPortId) : null;
      if (currentPortForEncounter) {
        encounterX = currentPortForEncounter.x; encounterY = currentPortForEncounter.y;
      } else {
        const lastSailedFromPort = lastOriginPortIdWhileSailingRef.current ? ports.find(p => p.id === lastOriginPortIdWhileSailingRef.current) : null;
        if (lastSailedFromPort) {
          encounterX = lastSailedFromPort.x; encounterY = lastSailedFromPort.y;
        } 
      }
      const distanceFromLisbon = Math.hypot(encounterX - 0, encounterY - 0); 
      
      let distanceFactor = 1.0 + (distanceFromLisbon * DISTANCE_FROM_LISBON_PIRATE_STRENGTH_MODIFIER);
      if (distanceFromLisbon < INITIAL_PIRATE_GRACE_DISTANCE) {
        distanceFactor *= INITIAL_PIRATE_GRACE_STRENGTH_FACTOR;
      }
      distanceFactor = Math.min(distanceFactor, 5.0); 

      const playerStrengthFactor = 1 + (playerStats.maxHull / 250) + (playerStats.cannons / 25); 
      
      let basePirateHull = (40 + Math.random() * 40); 
      let pirateMaxHull = Math.floor(basePirateHull * distanceFactor * playerStrengthFactor * (0.8 + Math.random() * 0.4));
      
      let basePirateCannons = (1 + Math.random() * 2); 
      let pirateCannons = Math.min(15, Math.floor(basePirateCannons * distanceFactor * playerStrengthFactor * (0.7 + Math.random() * 0.6)));
      
      let basePirateCrew = (8 + Math.random() * 8); 
      let pirateCrewCount = Math.floor(basePirateCrew * distanceFactor * (0.8 + Math.random() * 0.4));
      
      pirateMaxHull = Math.floor(pirateMaxHull * pirateStrengthModifierOverride);
      pirateCannons = Math.floor(pirateCannons * pirateStrengthModifierOverride);
      pirateCrewCount = Math.floor(pirateCrewCount * pirateStrengthModifierOverride);

      const pirateBaseStrength = pirateMaxHull / 10 + pirateCannons * COMBAT_CANNON_STRENGTH_FACTOR * 2 + pirateCrewCount / 2;
      const pirateManeuverability = 5 + Math.floor(Math.random() * 6); 
      
      const newPirateShip: PirateShipCombatData = { 
          name: pirateName, 
          currentHull: Math.max(20, pirateMaxHull), 
          maxHull: Math.max(20, pirateMaxHull), 
          cannons: Math.max(1, pirateCannons), 
          crew: Math.max(MIN_CREW_FOR_SAILING, pirateCrewCount), 
          baseStrength: Math.floor(pirateBaseStrength), 
          tactics: pirateTactic, 
          maneuverability: pirateManeuverability, 
      };
      
      setGameState(prev => ({ ...prev, isCombatActive: true, combatLog: [], pirateShip: newPirateShip, delegatedCombatOutcomeForModal: null })); 
      addCombatLog(`"${newPirateShip.name}"(이)가 나타났다! (내구도: ${newPirateShip.currentHull}/${newPirateShip.maxHull}, 대포: ${newPirateShip.cannons}문, 기동성: ${newPirateShip.maneuverability})`);
      setGamePhase(GamePhase.InCombat); 
    }, [addCombatLog]);

    const endCombat = useCallback((victory: boolean, escaped: boolean = false, boardedSuccessfully: boolean = false, directPlayerHullValue?: number) => {
      const currentGameStateValue = gameStateRef.current; 
      const currentPirateShip = currentGameStateValue.pirateShip;
      let portToDiscoverAfterCombat: string | null = null;
      let logPortReturnMessage: string | null = null;
      
      setGameState(prev => {
          let tempPlayerShip = { ...prev.playerShip };
          if (directPlayerHullValue !== undefined) {
              tempPlayerShip.currentHull = Math.max(0, directPlayerHullValue); // Ensure hull doesn't go below 0
          }

          let newPlayerShipGold = tempPlayerShip.gold; 
          let newPlayerShipCrewMembers = [...tempPlayerShip.crewMembers];
          let newPlayerShipCargo = [...tempPlayerShip.cargo]; 
          let currentCargoLoad = newPlayerShipCargo.reduce((sum, item) => sum + item.quantity, 0);
          let tempGameOverMessageFromCombat = prev.gameOverMessage; 
          
          // Use playerStats based on the potentially updated hull from tempPlayerShip
          const playerStats = getCalculatedShipStats(tempPlayerShip, ALL_SHIP_TYPES);


          if (victory && currentPirateShip) {
              const portAtCombatEnd = prev.ports.find(p => p.id === lastOriginPortIdWhileSailingRef.current || p.id === prev.currentPortId);
               if (portAtCombatEnd && portAtCombatEnd.factionId && portAtCombatEnd.factionId !== 'pirates') {
                  const repGain = boardedSuccessfully ? 0.7 : 0.4;
                  updateFactionReputation(portAtCombatEnd.factionId, repGain, `근해에서 해적(${currentPirateShip.name}) 소탕`);
              }

              let goldWonMultiplier = boardedSuccessfully ? BOARDING_VICTORY_GOLD_BONUS_MULTIPLIER : 1.0;
              let lootChanceMultiplier = boardedSuccessfully ? BOARDING_VICTORY_LOOT_CHANCE_MULTIPLIER : 1.0;
              const goldWon = Math.floor(currentPirateShip.baseStrength * PIRATE_LOOT_GOLD_PER_STRENGTH * goldWonMultiplier);
              newPlayerShipGold += goldWon;
              addLog(`해적을 물리치고 ${goldWon} 금화를 획득했습니다!`, 'success');
              updateMorale(MORALE_GAIN_COMBAT_VICTORY, "해적 격퇴");
              
              let lootedGoodsCount = 0;
              const potentialLootGoods = ALL_GOODS.filter(g => g.basePrice < 80); 
              for (let i = 0; i < PIRATE_LOOT_MAX_GOOD_TYPES; i++) {
                  if (Math.random() < PIRATE_LOOT_GOOD_CHANCE_PER_STRENGTH * currentPirateShip.baseStrength * lootChanceMultiplier && potentialLootGoods.length > 0) {
                      const randomGoodIndex = Math.floor(Math.random() * potentialLootGoods.length);
                      const lootedGood = potentialLootGoods[randomGoodIndex];
                      potentialLootGoods.splice(randomGoodIndex, 1); 
                      const quantityLooted = Math.floor(Math.random() * PIRATE_LOOT_MAX_QUANTITY_PER_GOOD_TYPE) + 1;
                      if (currentCargoLoad + quantityLooted <= playerStats.maxCargo) {
                          const existingCargoIndex = newPlayerShipCargo.findIndex(item => item.goodId === lootedGood.id);
                          if (existingCargoIndex !== -1) { newPlayerShipCargo[existingCargoIndex].quantity += quantityLooted; } 
                          else { newPlayerShipCargo.push({ goodId: lootedGood.id, quantity: quantityLooted }); }
                          currentCargoLoad += quantityLooted;
                          addLog(`${lootedGood.name} ${quantityLooted} 단위를 약탈했습니다!`, 'trade');
                          lootedGoodsCount++;
                      } else { addLog(`${lootedGood.name}을 약탈하려 했으나, 적재 공간이 부족합니다.`, 'info'); }
                  }
              }
              if (lootedGoodsCount === 0 && Math.random() < 0.3) { addLog("해적선에서 약탈할 만한 물건을 찾지 못했습니다.", 'info'); }

          } else if (!escaped) { // Player lost (not victory, not escaped)
              const goldLost = Math.floor(tempPlayerShip.gold * (0.1 + Math.random() * 0.2));
              addLog(`해적에게 패배하여 ${goldLost} 금화를 빼앗겼습니다...`, 'error');
              newPlayerShipGold -= goldLost;
              updateMorale(MORALE_LOSS_COMBAT_DEFEAT, "해적에게 패배");
              if (newPlayerShipCargo.length > 0 && Math.random() < 0.5) {
                  const cargoLostIndex = Math.floor(Math.random() * newPlayerShipCargo.length);
                  const lostGood = newPlayerShipCargo[cargoLostIndex];
                  const goodDetails = ALL_GOODS.find(g => g.id === lostGood.goodId);
                  addLog(`${goodDetails?.name || '상품'} ${lostGood.quantity} 단위를 모두 빼앗겼습니다!`, 'error');
                  newPlayerShipCargo.splice(cargoLostIndex, 1);
              }
              const crewLostCount = Math.floor(Math.random() * 3) + 1; 
              if (newPlayerShipCrewMembers.length > crewLostCount) {
                  for(let i=0; i<crewLostCount; i++) { if(newPlayerShipCrewMembers.length > MIN_CREW_FOR_SAILING) { const removedCrew = newPlayerShipCrewMembers.pop(); if (removedCrew) { updateMorale(MORALE_LOSS_CREW_DEATH_CONST, `${removedCrew.name} 사망`);} } }
                  addLog(`전투에서 선원 ${crewLostCount}명을 잃었습니다...`, 'error');
              } else if (newPlayerShipCrewMembers.length > 0) {
                  const numLost = newPlayerShipCrewMembers.length;
                  newPlayerShipCrewMembers = [];
                   addLog(`전투에서 선원 ${numLost}명을 모두 잃었습니다...`, 'error');
                   updateMorale(MORALE_LOSS_CREW_DEATH_CONST * numLost, `선원 ${numLost}명 사망`);
              }
              if(newPlayerShipCrewMembers.length === 0 && !tempGameOverMessageFromCombat) tempGameOverMessageFromCombat = "모든 선원을 잃어 항해 불가";
          } else if (escaped && !victory) { // Player escaped, but it wasn't a "victory" (e.g. from delegate combat stalemate)
              if (!boardedSuccessfully) { // Ensure this isn't a successful boarding escape
                  addLog("무사히 도망쳤습니다!", (victory && escaped) ? 'success' : 'info'); // If somehow victory and escaped, still success
              }
          }


          let nextCurrentPortId = prev.currentPortId;
          if (prev.currentPortId === null && lastOriginPortIdWhileSailingRef.current) { 
              if (victory || escaped) { 
                  nextCurrentPortId = null; 
              } else { 
                  nextCurrentPortId = lastOriginPortIdWhileSailingRef.current; 
                  const originPortName = prev.ports.find(p => p.id === nextCurrentPortId)?.name || '원래 항구';
                  logPortReturnMessage = `${originPortName}(으)로 후퇴합니다.`;
                  portToDiscoverAfterCombat = nextCurrentPortId; 
              }
          } else if (prev.currentPortId !== null) { 
              nextCurrentPortId = prev.currentPortId; 
              if (victory || escaped) portToDiscoverAfterCombat = nextCurrentPortId; 
          } else { 
              if (victory || escaped) {
                  nextCurrentPortId = null; 
              } else { 
                  nextCurrentPortId = 'lisbon'; 
                  logPortReturnMessage = '리스본으로 후퇴합니다.';
                  portToDiscoverAfterCombat = nextCurrentPortId;
              }
          }
          
          if (newPlayerShipGold < 0) newPlayerShipGold = 0; 
          let finalPlayerShipState = { ...tempPlayerShip, gold: newPlayerShipGold, cargo: newPlayerShipCargo, crewMembers: newPlayerShipCrewMembers };
          
          const totalDailyWage = finalPlayerShipState.crewMembers.reduce((sum, crew) => sum + crew.wage, 0) / WAGE_DIVISOR;

          if (finalPlayerShipState.currentHull <= 0 && !tempGameOverMessageFromCombat) {
              tempGameOverMessageFromCombat = "함선이 파괴되었습니다...";
          }
          if (finalPlayerShipState.gold <= 0 && totalDailyWage > 0 && !tempGameOverMessageFromCombat) { 
              tempGameOverMessageFromCombat = "항해 자원이 부족하여 게임오버 (금화 부족)";
              finalPlayerShipState.gold = 0; 
          }
           if(finalPlayerShipState.crewMembers.length === 0 && !tempGameOverMessageFromCombat) tempGameOverMessageFromCombat = "모든 선원을 잃어 항해 불가";
          
          return { ...prev, playerShip: finalPlayerShipState, isCombatActive: false, pirateShip: null, currentPortId: nextCurrentPortId, gameOverMessage: tempGameOverMessageFromCombat, delegatedCombatOutcomeForModal: null };
      });
      
      if (logPortReturnMessage) {
          addLog(logPortReturnMessage, 'travel');
      }

      if (portToDiscoverAfterCombat && gameStateRef.current.ports.find(p => p.id === portToDiscoverAfterCombat)) { 
          discoverPort(portToDiscoverAfterCombat); 
      } 
      
      const finalState = gameStateRef.current;
      if (!finalState.gameOverMessage && !finalState.victoryMessage) {
        setGamePhase(GamePhase.Playing);
      }

    }, [addLog, updateMorale, updateFactionReputation, discoverPort]);


    const handleCombatAction = useCallback((action: 'fight' | 'flee' | 'board') => {
        let combatOverFlag = false; 
        setGameState(prev => {
            if (!prev.isCombatActive || !prev.pirateShip || prev.gameOverMessage || prev.victoryMessage) { 
                if (prev.isCombatActive && (prev.gameOverMessage || prev.victoryMessage)) { 
                     endCombat(false, false); 
                }
                return prev;
            }

            let { playerShip, pirateShip, combatLog: newCombatLog } = { ...prev };
            const playerStats = getCalculatedShipStats(playerShip, ALL_SHIP_TYPES);
            
            const addInternalCombatLog = (text: string) => { newCombatLog = [text, ...newCombatLog].slice(0, 20); };

            if (action === 'flee') {
                let fleeChance = FLEE_SUCCESS_BASE_CHANCE;
                fleeChance += (playerStats.sailingSpeed - (pirateShip.maneuverability / 10)) * 0.1; 
                fleeChance += (playerShip.morale - 50) * 0.002; 
                if (Math.random() < fleeChance) {
                    addInternalCombatLog("성공적으로 도망쳤습니다!");
                    endCombat(false, true); combatOverFlag = true;
                } else {
                    addInternalCombatLog("도주 실패! 해적의 공격을 받습니다!");
                    const pirateAccuracy = COMBAT_CANNON_ACCURACY * (pirateShip.tactics === 'aggressive' ? 1.1 : 1) - (playerStats.combatManeuverability / 50);
                    if (Math.random() < pirateAccuracy) {
                        const damage = Math.floor(pirateShip.cannons * COMBAT_CANNON_STRENGTH_FACTOR * (COMBAT_CANNON_DAMAGE_MIN_FACTOR + Math.random() * (COMBAT_CANNON_DAMAGE_MAX_FACTOR - COMBAT_CANNON_DAMAGE_MIN_FACTOR)));
                        const newHull = Math.max(0, playerShip.currentHull - damage);
                        playerShip = { ...playerShip, currentHull: newHull };
                        addInternalCombatLog(`해적의 포탄에 맞아 ${damage}의 피해를 입었습니다! (남은 내구도: ${playerShip.currentHull})`);
                        if (playerShip.currentHull <= 0) {
                             addInternalCombatLog("함선이 파괴되었습니다!"); endCombat(false, false, false, newHull); combatOverFlag = true;
                        }
                    } else { addInternalCombatLog("해적의 포탄이 빗나갔습니다!"); }
                }
            } else if (action === 'board') {
                if (playerShip.crewMembers.length < MIN_CREW_FOR_BOARDING) {
                    addInternalCombatLog("나포 시도 실패: 선원 부족!");
                } else {
                    let boardChance = BOARDING_SUCCESS_BASE_CHANCE;
                    boardChance += (playerShip.crewMembers.length - pirateShip.crew) * BOARDING_CREW_ADVANTAGE_FACTOR;
                    boardChance += (playerShip.morale - 50) * BOARDING_MORALE_ADVANTAGE_FACTOR;
                    boardChance += (playerStats.combatManeuverability - pirateShip.maneuverability) * BOARDING_MANEUVER_ADVANTAGE_FACTOR;
                    boardChance = Math.max(0.1, Math.min(0.9, boardChance));

                    if (Math.random() < boardChance) {
                        addInternalCombatLog("나포 성공! 해적선을 제압했습니다!");
                        const pirateCrewLoss = Math.floor(Math.random() * (BOARDING_PIRATE_CREW_LOSS_ON_SUCCESS_MAX - BOARDING_PIRATE_CREW_LOSS_ON_SUCCESS_MIN + 1)) + BOARDING_PIRATE_CREW_LOSS_ON_SUCCESS_MIN;
                        pirateShip = { ...pirateShip, crew: Math.max(0, pirateShip.crew - pirateCrewLoss), currentHull: Math.max(0, pirateShip.currentHull - Math.floor(pirateShip.maxHull * 0.1)) }; 
                        updateMorale(MORALE_GAIN_BOARDING_SUCCESS, "나포 성공");
                        endCombat(true, false, true); combatOverFlag = true;
                    } else {
                        addInternalCombatLog("나포 실패! 교전 중 피해 발생!");
                        const playerCrewLossCount = Math.floor(Math.random() * (BOARDING_PLAYER_CREW_LOSS_ON_FAILURE_MAX - BOARDING_PLAYER_CREW_LOSS_ON_FAILURE_MIN + 1)) + BOARDING_PLAYER_CREW_LOSS_ON_FAILURE_MIN;
                        let newCrew = [...playerShip.crewMembers];
                        for (let i = 0; i < playerCrewLossCount; i++) { if (newCrew.length > MIN_CREW_FOR_SAILING) {const removed = newCrew.pop(); if(removed) updateMorale(MORALE_LOSS_CREW_DEATH_CONST, `${removed.name} 나포 중 사망`);} }
                        playerShip = { ...playerShip, crewMembers: newCrew };
                        addInternalCombatLog(`나포 시도 중 선원 ${playerCrewLossCount}명을 잃었습니다.`);
                        
                        const directDamage = Math.floor(pirateShip.maxHull * (BOARDING_DIRECT_DAMAGE_ON_FAILURE_FACTOR_MIN + Math.random() * (BOARDING_DIRECT_DAMAGE_ON_FAILURE_FACTOR_MAX - BOARDING_DIRECT_DAMAGE_ON_FAILURE_FACTOR_MIN)));
                        const newHull = Math.max(0, playerShip.currentHull - directDamage);
                        playerShip = { ...playerShip, currentHull: newHull };
                        addInternalCombatLog(`함선이 ${directDamage}의 직접 피해를 입었습니다! (남은 내구도: ${playerShip.currentHull})`);
                        updateMorale(MORALE_LOSS_BOARDING_FAILURE, "나포 실패");
                        if (playerShip.currentHull <= 0) {
                            addInternalCombatLog("함선이 파괴되었습니다!"); endCombat(false, false, false, newHull); combatOverFlag = true;
                        } else if (playerShip.crewMembers.length === 0 && !combatOverFlag) {
                            addInternalCombatLog("모든 선원을 잃었습니다!"); endCombat(false, false, false, newHull); combatOverFlag = true;
                        }
                    }
                }
            } else if (action === 'fight') {
                let playerHitMessage = "";
                let playerCrit = false; let playerFumble = false;
                const playerMoraleEffect = playerShip.morale > 70 ? MORALE_CRIT_CHANCE_BONUS_HIGH : playerShip.morale < 30 ? MORALE_CRIT_CHANCE_PENALTY_LOW : 0;
                if (Math.random() < CRITICAL_HIT_CHANCE_BASE + playerMoraleEffect) playerCrit = true;
                else if (Math.random() < FUMBLE_CHANCE_BASE + (playerShip.morale < 30 ? MORALE_FUMBLE_CHANCE_BONUS_LOW : playerShip.morale > 70 ? MORALE_FUMBLE_CHANCE_PENALTY_HIGH: 0 ) ) playerFumble = true;
                let newPlayerHullAfterFight = playerShip.currentHull;

                if(playerFumble){
                    const selfDamage = FUMBLE_SELF_DAMAGE * playerStats.cannons;
                    newPlayerHullAfterFight = Math.max(0, playerShip.currentHull - selfDamage);
                    playerShip = { ...playerShip, currentHull: newPlayerHullAfterFight };
                    playerHitMessage = `아군 대포 오작동! 스스로 ${selfDamage} 피해! (플레이어 내구도: ${playerShip.currentHull})`;
                } else {
                    const playerAccuracy = COMBAT_CANNON_ACCURACY + (playerShip.morale > 70 ? 0.1 : playerShip.morale < 30 ? -0.1 : 0) - (pirateShip.maneuverability / 100);
                    if (Math.random() < playerAccuracy) {
                        let damage = Math.floor(playerStats.cannons * COMBAT_CANNON_STRENGTH_FACTOR * (COMBAT_CANNON_DAMAGE_MIN_FACTOR + Math.random() * (COMBAT_CANNON_DAMAGE_MAX_FACTOR - COMBAT_CANNON_DAMAGE_MIN_FACTOR)));
                        if(playerCrit) damage = Math.floor(damage * CRITICAL_HIT_DAMAGE_MULTIPLIER);
                        pirateShip = { ...pirateShip, currentHull: Math.max(0, pirateShip.currentHull - damage) };
                        playerHitMessage = `플레이어의 포탄 명중! ${playerCrit ? "치명타! " : ""}해적선에 ${damage}의 피해! (해적선 내구도: ${pirateShip.currentHull})`;
                    } else { playerHitMessage = "플레이어의 포탄이 빗나갔습니다!"; }
                }
                addInternalCombatLog(playerHitMessage);

                if (newPlayerHullAfterFight <= 0 && !combatOverFlag) { addInternalCombatLog("함선이 파괴되었습니다!"); endCombat(false, false, false, newPlayerHullAfterFight); combatOverFlag = true; }
                if (pirateShip.currentHull <= 0 && !combatOverFlag) { addInternalCombatLog("해적선을 격침시켰습니다!"); endCombat(true, false, false, newPlayerHullAfterFight); combatOverFlag = true; }

                if (!combatOverFlag) {
                    let pirateHitMessage = "";
                    let pirateCrit = false; let pirateFumble = false;
                    if (Math.random() < CRITICAL_HIT_CHANCE_BASE) pirateCrit = true;
                    else if (Math.random() < FUMBLE_CHANCE_BASE ) pirateFumble = true;

                    if(pirateFumble){
                        const selfDamage = FUMBLE_SELF_DAMAGE * pirateShip.cannons;
                        pirateShip = { ...pirateShip, currentHull: Math.max(0, pirateShip.currentHull - selfDamage) };
                        pirateHitMessage = `해적 대포 오작동! 스스로 ${selfDamage} 피해! (해적선 내구도: ${pirateShip.currentHull})`;
                    } else {
                        const pirateAccuracy = COMBAT_CANNON_ACCURACY * (pirateShip.tactics === 'aggressive' ? 1.1 : pirateShip.tactics === 'defensive' ? 0.9 : 1) - (playerStats.combatManeuverability / 100);
                        if (Math.random() < pirateAccuracy) {
                            let damage = Math.floor(pirateShip.cannons * COMBAT_CANNON_STRENGTH_FACTOR * (COMBAT_CANNON_DAMAGE_MIN_FACTOR + Math.random() * (COMBAT_CANNON_DAMAGE_MAX_FACTOR - COMBAT_CANNON_DAMAGE_MIN_FACTOR)));
                            if(pirateCrit) damage = Math.floor(damage * CRITICAL_HIT_DAMAGE_MULTIPLIER);
                            newPlayerHullAfterFight = Math.max(0, playerShip.currentHull - damage);
                            playerShip = { ...playerShip, currentHull: newPlayerHullAfterFight };
                            pirateHitMessage = `해적의 포탄 명중! ${pirateCrit ? "치명타! " : ""}플레이어 함선에 ${damage}의 피해! (플레이어 내구도: ${playerShip.currentHull})`;
                        } else { pirateHitMessage = "해적의 포탄이 빗나갔습니다!"; }
                    }
                    addInternalCombatLog(pirateHitMessage);

                    if (newPlayerHullAfterFight <= 0 && !combatOverFlag) { addInternalCombatLog("함선이 파괴되었습니다!"); endCombat(false, false, false, newPlayerHullAfterFight); combatOverFlag = true; }
                    if (pirateShip.currentHull <= 0 && !combatOverFlag) { addInternalCombatLog("해적선을 격침시켰습니다!"); endCombat(true, false, false, newPlayerHullAfterFight); combatOverFlag = true; }
                }
            }
            if (!combatOverFlag && (prev.playerShip.currentHull !== playerShip.currentHull || prev.pirateShip?.currentHull !== pirateShip.currentHull)) {
            }
            return { ...prev, playerShip, pirateShip, combatLog: newCombatLog };
        });
    }, [endCombat, updateMorale, addCombatLog]); 

    const delegateCombat = useCallback(() => {
        const currentGameState = gameStateRef.current;
        if (!currentGameState.isCombatActive || !currentGameState.pirateShip || currentGameState.gameOverMessage || currentGameState.victoryMessage) {
            return;
        }
        
        let modalLogSummary: string[] = [];
        modalLogSummary.push("전투 위임을 시도합니다...");
    
        const { playerShip: currentPlayerShip, pirateShip: currentPirateShip } = currentGameState;
        const playerStats = getCalculatedShipStats(currentPlayerShip, ALL_SHIP_TYPES);
    
        let playerPower = (playerStats.cannons * 2) + currentPlayerShip.crewMembers.length + (currentPlayerShip.morale / 5) + (currentPlayerShip.currentHull / 10);
        let piratePower = (currentPirateShip.cannons * 2) + currentPirateShip.crew + (currentPirateShip.maxHull / 10);
        
        const luck = Math.random();
        if (luck < 0.15) playerPower *= 0.8; 
        else if (luck > 0.85) playerPower *= 1.2; 
        piratePower *= (0.85 + Math.random() * 0.3); 
    
        let outcomeType: 'decisive_win' | 'win' | 'loss' | 'decisive_loss' | 'stalemate';
        if (playerPower > piratePower * 1.4) outcomeType = 'decisive_win';
        else if (playerPower > piratePower * 1.1) outcomeType = 'win';
        else if (piratePower > playerPower * 1.4) outcomeType = 'decisive_loss';
        else if (piratePower > playerPower * 1.1) outcomeType = 'loss';
        else outcomeType = 'stalemate';
        
        let damageToPlayer = 0;
        let combatVictory = false;
        let combatEscaped = false;
        let outcomeString = "";
    
        switch (outcomeType) {
            case 'decisive_win':
                outcomeString = "압도적인 승리!";
                damageToPlayer = Math.floor(currentPirateShip.cannons * (0.3 + Math.random() * 0.4));
                combatVictory = true;
                break;
            case 'win':
                outcomeString = "아슬아슬하게 승리했습니다!";
                damageToPlayer = Math.floor(currentPirateShip.cannons * (0.8 + Math.random() * 0.7));
                combatVictory = true;
                break;
            case 'decisive_loss':
                outcomeString = "처참하게 패배했습니다...";
                damageToPlayer = Math.floor(currentPirateShip.cannons * (2.5 + Math.random() * 1.5));
                combatVictory = false;
                break;
            case 'loss':
                outcomeString = "패배하여 피해를 입었습니다.";
                damageToPlayer = Math.floor(currentPirateShip.cannons * (1.5 + Math.random() * 1.0));
                combatVictory = false;
                break;
            case 'stalemate':
                outcomeString = "양측 모두 큰 피해 없이 물러났습니다.";
                damageToPlayer = Math.floor(currentPirateShip.cannons * (0.4 + Math.random() * 0.4));
                combatVictory = false;
                combatEscaped = true;
                break;
        }
        modalLogSummary.push(`위임 전투 결과: ${outcomeString}`);
    
        const newPlayerHull = Math.max(0, currentPlayerShip.currentHull - damageToPlayer);
        if (damageToPlayer > 0) {
            modalLogSummary.push(`플레이어 함선이 ${damageToPlayer}의 피해를 입었습니다. (남은 내구도: ${newPlayerHull})`);
        } else {
            modalLogSummary.push(`플레이어 함선은 피해를 입지 않았습니다.`);
        }
        
        const delegatedOutcomeData: DelegatedCombatOutcome = {
            pirateShipName: currentPirateShip.name,
            outcomeString: outcomeString,
            playerDamageTaken: damageToPlayer,
            playerCurrentHullAfterDamage: newPlayerHull,
            logSummary: modalLogSummary.slice(0,3), // Show top 3 lines in modal
            victory: combatVictory,
            escaped: combatEscaped,
            boardedSuccessfully: false, // Boarding not part of delegation
        };

        setGameState(prev => ({
            ...prev,
            delegatedCombatOutcomeForModal: delegatedOutcomeData,
        }));
        setIsDelegatedCombatResultModalOpen(true);
        // endCombat will be called by confirmDelegatedCombat
    
    }, [addCombatLog, endCombat, gameStateRef]);

    const confirmDelegatedCombat = useCallback(() => {
        const outcome = delegatedCombatOutcomeForModalRef.current;
        if (outcome) {
            // Add the modal summary to the main combat log before ending combat
            outcome.logSummary.forEach(logLine => addCombatLog(logLine));
            endCombat(outcome.victory, outcome.escaped, outcome.boardedSuccessfully, outcome.playerCurrentHullAfterDamage);
        }
        setIsDelegatedCombatResultModalOpen(false);
        setGameState(prev => ({ ...prev, delegatedCombatOutcomeForModal: null }));
    }, [endCombat, addCombatLog]);


    const sail = useCallback(async (destinationPortId: string): Promise<boolean> => {
        const currentGameState = gameStateRef.current;
        if (currentGameState.gameOverMessage || currentGameState.victoryMessage) return false;
    
        const { playerShip, currentPortId: originPortId, ports, gameTime } = currentGameState;
        const originPort = ports.find(p => p.id === originPortId);
        const destinationPort = ports.find(p => p.id === destinationPortId);
        const stats = getCalculatedShipStats(playerShip, ALL_SHIP_TYPES);
    
        if (!destinationPort) { addLog("항해 오류: 목적지 항구를 찾을 수 없습니다.", 'error'); return false; }
        
        let currentX = 0;
        let currentY = 0;
        let currentOriginName = "바다 위";

        if (originPort) { // Sailing from a port
            currentX = originPort.x;
            currentY = originPort.y;
            currentOriginName = originPort.name;
        } else { // Sailing from at sea (currentPortId is null)
            currentX = playerShip.customData?.lastKnownX ?? 0;
            currentY = playerShip.customData?.lastKnownY ?? 0;
        }

        if (playerShip.crewMembers.length < MIN_CREW_FOR_SAILING) { addLog("최소 항해 인원 부족으로 출항할 수 없습니다!", 'error'); return false; }
        if (playerShip.currentHull <= 0) { addLog("함선이 파괴되어 항해할 수 없습니다!", 'error'); return false; }
    
        let travelSpeedFactor = stats.sailingSpeed;
        if (playerShip.morale > 80) travelSpeedFactor *= 1.05; else if (playerShip.morale < 30) travelSpeedFactor *= 0.95;
        const distance = Math.sqrt(Math.pow(destinationPort.x - currentX, 2) + Math.pow(destinationPort.y - currentY, 2));
        const travelDays = Math.max(1, Math.ceil(distance / travelSpeedFactor));
        const foodNeededForVoyage = playerShip.crewMembers.length * FOOD_CONSUMPTION_PER_CREW_PER_DAY * RATIONS_SETTINGS_CONFIG[playerShip.rationsSetting].foodModifier * travelDays;
        const wagesNeededForVoyage = (playerShip.crewMembers.reduce((sum, crew) => sum + crew.wage, 0) * travelDays) / WAGE_DIVISOR;
    
        if (playerShip.food < foodNeededForVoyage && foodNeededForVoyage > 0) { addLog(`식량 부족! ${destinationPort.name}까지 항해하려면 식량이 ${foodNeededForVoyage.toFixed(1)} 단위 필요합니다. (현재: ${playerShip.food.toFixed(1)})`, 'error'); return false; }
        if (playerShip.gold < wagesNeededForVoyage && travelDays > 1 && wagesNeededForVoyage > 0) { addLog(`금 부족! ${destinationPort.name}까지 항해 중 선원 급여로 ${wagesNeededForVoyage.toFixed(0)}G가 필요합니다.`, 'error'); return false; }
        
        addLog(`${currentOriginName}에서 ${destinationPort.name}(으)로 ${travelDays}일간 항해를 시작합니다...`, 'travel');
        
        let remainingTravelDays = travelDays;
        setGameState(prev => {
            let newCustomData = { ...prev.playerShip.customData };
            if (originPort) { 
                newCustomData.lastKnownX = originPort.x;
                newCustomData.lastKnownY = originPort.y;
            }
            return { 
                ...prev, 
                playerShip: { ...prev.playerShip, customData: newCustomData },
                isLoading: true, 
                isLoadingMessage: `${destinationPort.name}(으)로 항해 중... ${remainingTravelDays}일 소요`, 
                currentPortId: null 
            };
        });
        setDaysAtSea(0); 
        setLastOriginPortIdWhileSailing(originPortId || playerShip.customData?.lastPortIdBeforeSea || 'lisbon'); 
    
        while (remainingTravelDays > 0) {
            await new Promise(resolve => setTimeout(resolve, 300)); 
            advanceDayAndManageEvents();
            remainingTravelDays--;
            
            const currentGsAfterDayAdvance = gameStateRef.current;
            if (currentGsAfterDayAdvance.gameOverMessage || currentGsAfterDayAdvance.victoryMessage) {
                setGameState(prev => ({...prev, isLoading: false, isLoadingMessage: ''}));
                return false; 
            }

            // Update isLoadingMessage daily if not in combat and still sailing
            if (!currentGsAfterDayAdvance.isCombatActive && remainingTravelDays > 0) {
                setGameState(prev => ({
                    ...prev,
                    isLoadingMessage: `${destinationPort.name}(으)로 항해 중... ${remainingTravelDays}일 남음`
                }));
            }
    
            if (currentGsAfterDayAdvance.currentPortId === null && !currentGsAfterDayAdvance.isCombatActive && Math.random() < (PIRATE_ENCOUNTER_CHANCE_BASE + (daysAtSea * 0.002))) {
                addLog("해적 출현!", 'combat');
                startCombat(); 
                
                setGameState(prev => ({ ...prev, isLoading: false, isLoadingMessage: '전투 중...' })); 
                
                // Wait for combat to resolve (either by player action or delegation modal confirmation)
                while (gameStateRef.current.isCombatActive && !isDelegatedCombatResultModalOpenRef.current && !gameStateRef.current.gameOverMessage && !gameStateRef.current.victoryMessage) {
                    await new Promise(resolve => setTimeout(resolve, 250)); 
                }
                // If delegated combat modal is open, wait for it to close
                while (isDelegatedCombatResultModalOpenRef.current && !gameStateRef.current.gameOverMessage && !gameStateRef.current.victoryMessage) {
                     await new Promise(resolve => setTimeout(resolve, 250));
                }
    
                const gsAfterCombatWait = gameStateRef.current;
                if (gsAfterCombatWait.gameOverMessage || gsAfterCombatWait.victoryMessage) {
                    setGameState(prev => ({...prev, isLoading: false, isLoadingMessage: ''}));
                    return false; 
                }
                
                // If combat ended and player was FORCED to a port (e.g., retreated because endCombat set currentPortId)
                if (gsAfterCombatWait.currentPortId !== null) { 
                    setGameState(prev => ({...prev, isLoading: false, isLoadingMessage: ''}));
                    // The sail journey is over because player is now at the port set by endCombat (e.g. retreat port).
                    // endCombat itself would have called discoverPort for the retreat port.
                    return false; // Stop original sailing journey.
                }
    
                // If combat ended, player won/escaped and is still at sea (gsAfterCombatWait.currentPortId is null)
                // Arrive immediately at the original destination.
                if (remainingTravelDays > 0) { 
                    addLog(`전투 후 ${destinationPort.name}(으)로 즉시 이동합니다!`, 'travel');
                    setGameState(prev => ({ 
                        ...prev, 
                        isLoading: false, // Turn off loading as we are about to arrive
                        isLoadingMessage: '' 
                    }));
                    remainingTravelDays = 0; // Force loop to end and trigger arrival logic
                }
            }
            
            if (remainingTravelDays % TAVERN_REFRESH_DAYS === 0 && !currentGsAfterDayAdvance.isCombatActive) { 
                 currentGsAfterDayAdvance.ports.forEach(p => { if (p.isDiscovered) refreshTavernCrew(p.id, currentGsAfterDayAdvance.gameTime); });
            }
        }
        
        const finalGsBeforeArrival = gameStateRef.current;
        if (finalGsBeforeArrival.gameOverMessage || finalGsBeforeArrival.victoryMessage) {
               setGameState(prev => ({...prev, isLoading: false, isLoadingMessage: ''})); return false; 
        }
    
        if (remainingTravelDays <= 0 && finalGsBeforeArrival.currentPortId === null && !finalGsBeforeArrival.isCombatActive) {
            addLog(`${destinationPort.name}에 도착했습니다. 총 항해 일수: ${daysAtSea}일.`, 'travel');
            
            setGameState(prev => ({
                ...prev,
                playerShip: {
                    ...prev.playerShip,
                    customData: {
                        ...prev.playerShip.customData,
                        lastKnownX: destinationPort.x, 
                        lastKnownY: destinationPort.y,
                        lastPortIdBeforeSea: destinationPort.id, 
                    }
                }
            }));
            await discoverPort(destinationPortId); 
            
            const finalGsAfterDiscovery = gameStateRef.current;
            if (finalGsAfterDiscovery.gameOverMessage || finalGsAfterDiscovery.victoryMessage) {
                setGameState(prev => ({...prev, isLoading: false, isLoadingMessage: '', currentPortId: destinationPortId })); 
                return true; 
            }
    
            setGameState(prev => ({ ...prev, isLoading: false, isLoadingMessage: '', currentPortId: destinationPortId }));
            triggerEconomicEvent(destinationPortId); 
            
            const finalGameState = gameStateRef.current; 
            if (!finalGameState.gameOverMessage) {
                const discoveredCount = finalGameState.ports.filter(p => p.isDiscovered).length;
                if (discoveredCount >= finalGameState.targetDiscoveries && finalGameState.playerShip.gold >= finalGameState.targetGold && !finalGameState.victoryMessage) {
                    setGameState(prev => ({ ...prev, victoryMessage: `축하합니다! 알려진 모든 ${finalGameState.targetDiscoveries}개 주요 항구를 발견하고 ${finalGameState.playerShip.gold.toFixed(0)} 골드의 재산을 모았습니다!` }));
                }
            }
            return true;
        } else {
            setGameState(prev => ({...prev, isLoading: false, isLoadingMessage: ''}));
            return false; 
        }
    }, [addLog, advanceDayAndManageEvents, startCombat, discoverPort, triggerEconomicEvent, updatePortPrices, refreshTavernCrew, daysAtSea]);

    const trade = useCallback((goodId: string, quantity: number, type: 'buy' | 'sell'): boolean => {
      const currentGameState = gameStateRef.current;
      if (currentGameState.gameOverMessage || currentGameState.victoryMessage) return false;

      const { playerShip, currentPortId, ports } = currentGameState;
      const port = ports.find(p => p.id === currentPortId);
      if (!port) { addLog("거래 오류: 현재 항구 정보를 찾을 수 없습니다.", 'error'); return false; }
      const portGood = port.goods.find(g => g.id === goodId);
      if (!portGood) { addLog("거래 오류: 해당 상품을 찾을 수 없습니다.", 'error'); return false; }
      const stats = getCalculatedShipStats(playerShip, ALL_SHIP_TYPES);
      const currentCargoLoad = playerShip.cargo.reduce((sum, item) => sum + item.quantity, 0);

      const playerRepWithPortFaction = port.factionId ? playerShip.factionReputations[port.factionId] || 0 : 0;
      if (port.factionId && playerRepWithPortFaction <= MIN_FACTION_REPUTATION + 24) { 
          addLog(`${port.name}의 지배 세력 ${ALL_FACTIONS.find(f=>f.id===port.factionId)?.name}과의 관계가 너무 나빠 거래할 수 없습니다.`, 'error');
          return false;
      }


      if (type === 'buy') {
          if (!portGood.isSelling) { addLog("이 항구는 해당 상품을 판매하지 않습니다.", 'error'); return false; }
          if (portGood.stock < quantity) { addLog("재고 부족!", 'error'); return false; }
          if (playerShip.gold < portGood.currentPrice * quantity) { addLog("금 부족!", 'error'); return false; }
          if (currentCargoLoad + quantity > stats.maxCargo) { addLog("적재량 초과!", 'error'); return false; }
          
          setGameState(prev => {
              const newCargo = [...prev.playerShip.cargo];
              const existingGoodIndex = newCargo.findIndex(item => item.goodId === goodId);
              if (existingGoodIndex !== -1) { newCargo[existingGoodIndex].quantity += quantity; } 
              else { newCargo.push({ goodId, quantity }); }
              const newPorts = prev.ports.map(p => p.id === currentPortId ? { ...p, goods: p.goods.map(g => g.id === goodId ? { ...g, stock: g.stock - quantity } : g) } : p);
              const cost = portGood.currentPrice * quantity;
              const newPlayerShip = { ...prev.playerShip, gold: prev.playerShip.gold - cost, cargo: newCargo };
              addLog(`${portGood.name} ${quantity} 단위를 ${cost}G에 구매했습니다.`, 'trade');
              if (port.factionId && cost >= FACTION_TRADE_VALUE_REPUTATION_THRESHOLD) { updateFactionReputation(port.factionId, FACTION_TRADE_REPUTATION_GAIN, `${portGood.name} 대량 구매`); }
              updatePortPrices(currentPortId); 
              return { ...prev, playerShip: newPlayerShip, ports: newPorts };
          });
          return true;
      } else { 
          if (!portGood.isBuying) { addLog("이 항구는 해당 상품을 구매하지 않습니다.", 'error'); return false; }
          const playerGoodIndex = playerShip.cargo.findIndex(item => item.goodId === goodId);
          if (playerGoodIndex === -1 || playerShip.cargo[playerGoodIndex].quantity < quantity) { addLog("판매할 상품이 부족합니다!", 'error'); return false; }
          
          setGameState(prev => {
              const newCargo = [...prev.playerShip.cargo];
              if (newCargo[playerGoodIndex].quantity === quantity) { newCargo.splice(playerGoodIndex, 1); } 
              else { newCargo[playerGoodIndex].quantity -= quantity; }
              const profit = portGood.currentPrice * quantity;
              const newPlayerShip = { ...prev.playerShip, gold: prev.playerShip.gold + profit, cargo: newCargo };
              addLog(`${portGood.name} ${quantity} 단위를 ${profit}G에 판매했습니다.`, 'trade');
              if (port.factionId && profit >= FACTION_TRADE_VALUE_REPUTATION_THRESHOLD) { updateFactionReputation(port.factionId, FACTION_TRADE_REPUTATION_GAIN, `${portGood.name} 대량 판매`); }
              updatePortPrices(currentPortId); 
              return { ...prev, playerShip: newPlayerShip };
          });
          return true;
      }
    }, [addLog, updatePortPrices, updateFactionReputation]);

    const restAtPort = useCallback((): boolean => {
      const currentGameState = gameStateRef.current;
      if (currentGameState.gameOverMessage || currentGameState.victoryMessage) {
        addLog("게임 종료 상태, 휴식 불가.", 'info');
        return false;
      }

      const { playerShip, currentPortId, ports } = currentGameState; 
      const port = ports.find(p => p.id === currentPortId); 
       if (port && port.factionId) {
          const rep = playerShip.factionReputations[port.factionId] || 0;
          if (rep <= MIN_FACTION_REPUTATION + 24) { 
              addLog(`${port.name}과의 관계가 너무 나빠 휴식할 수 없습니다.`, 'error');
              return false;
          }
      }

      const dailyWage = playerShip.crewMembers.reduce((sum, crew) => sum + crew.wage, 0) / WAGE_DIVISOR;
      if (playerShip.gold < dailyWage && dailyWage > 0) {
        addLog(`하루 휴식에 필요한 선원 급여가 부족합니다. (${playerShip.gold.toFixed(0)}G / ${dailyWage.toFixed(0)}G)`, 'error');
        return false;
      }
      
      addLog("항구에서 하루 휴식을 취합니다...", 'event');
      advanceDayAndManageEvents(); 
      
      const afterRestState = gameStateRef.current; 
      if (!afterRestState.gameOverMessage && !afterRestState.victoryMessage) { 
          updateMorale(MORALE_GAIN_REST, "항구 휴식");
          const currentPortIdFromState = afterRestState.currentPortId; 
          if (currentPortIdFromState) { 
              triggerEconomicEvent(currentPortIdFromState); updatePortPrices(currentPortIdFromState); 
              refreshTavernCrew(currentPortIdFromState, afterRestState.gameTime); 
          }
          saveGameStateToLocalStorage(afterRestState); 
          return true; // Rest was successful in advancing time and not ending game
      }
      return false; // Game ended during rest
    }, [addLog, advanceDayAndManageEvents, updateMorale, triggerEconomicEvent, updatePortPrices, refreshTavernCrew, saveGameStateToLocalStorage]);

    const investInPort = useCallback((portId: string, amount: number): boolean => {
      const currentGameState = gameStateRef.current;
      if (currentGameState.gameOverMessage || currentGameState.victoryMessage) return false;

      const port = currentGameState.ports.find(p => p.id === portId);
      if (!port) { addLog("투자 오류: 항구를 찾을 수 없습니다.", 'error'); return false;}

      if (port.factionId) {
          const rep = currentGameState.playerShip.factionReputations[port.factionId] || 0;
          if (rep <= MIN_FACTION_REPUTATION + 24) { 
               addLog(`${port.name}과의 관계가 너무 나빠 투자할 수 없습니다.`, 'error');
               return false;
          }
      }

      if (port.investmentLevel >= port.maxInvestmentLevel) { addLog(`${port.name}은(는) 이미 최대 투자 레벨입니다.`, 'info'); return false; }
      if (currentGameState.playerShip.gold < amount) { addLog("자금 부족!", 'error'); return false; }
      if (amount <= 0) { addLog("투자 금액은 0보다 커야 합니다.", "error"); return false; }

      setGameState(prev => {
          let newPorts = [...prev.ports];
          const portIndex = newPorts.findIndex(p => p.id === portId);
          let targetPort = { ...newPorts[portIndex] };
          let newPlayerGold = prev.playerShip.gold - amount;
          targetPort.currentInvestment += amount;
          addLog(`${port.name}에 ${amount}G 투자했습니다. (총 투자금: ${targetPort.currentInvestment}/${targetPort.investmentRequiredForNextLevel})`, 'success');
          
          let reputationGainedFromThisInvestment = 0;

          if (targetPort.currentInvestment >= targetPort.investmentRequiredForNextLevel) {
              targetPort.investmentLevel += 1;
              targetPort.currentInvestment -= targetPort.investmentRequiredForNextLevel; 
              targetPort.investmentRequiredForNextLevel = Math.floor(BASE_INVESTMENT_COST_PER_LEVEL * Math.pow(1.5, targetPort.investmentLevel));
              addLog(`${port.name}의 투자 레벨이 ${targetPort.investmentLevel}(으)로 상승했습니다! 항구의 상품 재고와 다양성이 증가할 수 있습니다.`, 'event');
              reputationGainedFromThisInvestment += 5; 
              targetPort.goods = targetPort.goods.map(good => {
                  const stockIncrease = targetPort.specialtyGoods.includes(good.id) ? INVESTMENT_STOCK_INCREASE_PER_LEVEL_SPECIALTY : INVESTMENT_STOCK_INCREASE_PER_LEVEL_OTHER;
                  return { ...good, stock: good.stock + stockIncrease };
              });
              if(targetPort.investmentLevel % 2 === 0 && targetPort.goods.length < ALL_GOODS.length && targetPort.goods.length < 8) { 
                const availableNewGoods = ALL_GOODS.filter(ag => !targetPort.goods.some(pg => pg.id === ag.id));
                if (availableNewGoods.length > 0) {
                    const newGoodToAdd = availableNewGoods[Math.floor(Math.random() * availableNewGoods.length)];
                    targetPort.goods.push({
                        ...newGoodToAdd, isSelling: Math.random() > 0.3, isBuying: Math.random() > 0.3,
                        currentPrice: newGoodToAdd.basePrice, stock: Math.floor(Math.random() * 50) + 20, demandFactor: 1.1 + Math.random() * 0.2,
                    });
                    addLog(`${port.name}에 새로운 교역품 ${newGoodToAdd.name}이(가) 등장했습니다!`, 'event');
                }
              }
          }
          newPorts[portIndex] = targetPort;
          updatePortPrices(portId); 

          const totalRepFromPortInvestment = (reputationFromInvestmentByPort[portId] || 0) + amount;
          if (totalRepFromPortInvestment >= INVESTMENT_REPUTATION_THRESHOLD) {
              const repGainCycles = Math.floor(totalRepFromPortInvestment / INVESTMENT_REPUTATION_THRESHOLD);
              reputationGainedFromThisInvestment += repGainCycles * 1;
              setReputationFromInvestmentByPort(prevRep => ({...prevRep, [portId]: totalRepFromPortInvestment % INVESTMENT_REPUTATION_THRESHOLD }));
          } else {
              setReputationFromInvestmentByPort(prevRep => ({...prevRep, [portId]: totalRepFromPortInvestment }));
          }
          if (reputationGainedFromThisInvestment > 0) {
            updateReputation(Math.min(INVESTMENT_MAX_REPUTATION_PER_PORT, reputationGainedFromThisInvestment), `${port.name} 투자`);
          }
          if (port.factionId && amount > 0) {
            const factionRepGain = (amount / 1000) * FACTION_INVESTMENT_REPUTATION_GAIN_PER_1000G;
            if (factionRepGain > 0) updateFactionReputation(port.factionId, factionRepGain, `${port.name}에 투자`);
          }
          const finalState = { ...prev, playerShip: { ...prev.playerShip, gold: newPlayerGold }, ports: newPorts };
          if (!finalState.gameOverMessage && !finalState.victoryMessage) {
            saveGameStateToLocalStorage(finalState);
          }
          return finalState;
      });
      return true;
    }, [addLog, updatePortPrices, updateReputation, updateFactionReputation, reputationFromInvestmentByPort, saveGameStateToLocalStorage]);

    const repairShip = useCallback((): boolean => {
      const currentGameState = gameStateRef.current;
      if (currentGameState.gameOverMessage || currentGameState.victoryMessage) return false;

      const { playerShip, currentPortId, ports } = currentGameState;
      const port = ports.find(p => p.id === currentPortId);
      if (!port || !port.hasShipyard) { addLog("수리 오류: 현재 항구에 조선소가 없습니다.", 'error'); return false; }
      const stats = getCalculatedShipStats(playerShip, ALL_SHIP_TYPES);
      const damageToRepair = stats.maxHull - playerShip.currentHull;
      if (damageToRepair <= 0) { addLog("함선은 이미 완벽한 상태입니다.", 'info'); return false; }

      let serviceCostMultiplier = 1.0;
      if (port.factionId) {
          const rep = playerShip.factionReputations[port.factionId] || 0;
          if (rep <= MIN_FACTION_REPUTATION + 24) { 
              addLog(`${port.name}과의 관계가 너무 나빠 조선소를 이용할 수 없습니다.`, 'error'); return false; 
          }
          if (rep <= MIN_FACTION_REPUTATION + 49) serviceCostMultiplier = 1.5; 
          else if (rep >= MAX_FACTION_REPUTATION - 24) serviceCostMultiplier = 0.8; 
          else if (rep >= MAX_FACTION_REPUTATION - 49) serviceCostMultiplier = 0.9; 
      }
      const repairCost = Math.floor(damageToRepair * SHIPYARD_REPAIR_COST_PER_HULL_POINT * serviceCostMultiplier);
      if (playerShip.gold < repairCost) { addLog(`수리 자금 부족! (${repairCost}G 필요)`, 'error'); return false; }
      setGameState(prev => {
        const finalState = { ...prev, playerShip: { ...prev.playerShip, gold: prev.playerShip.gold - repairCost, currentHull: stats.maxHull } };
        addLog(`함선을 ${repairCost}G를 들여 수리했습니다. (내구도: ${stats.maxHull}/${stats.maxHull})`, 'success');
        if (!finalState.gameOverMessage && !finalState.victoryMessage) {
            saveGameStateToLocalStorage(finalState);
        }
        return finalState;
      });
      return true;
    }, [addLog, saveGameStateToLocalStorage]);
    
    const upgradeShipPart = useCallback((part: ShipUpgradeType): boolean => {
      const currentGameState = gameStateRef.current;
      if (currentGameState.gameOverMessage || currentGameState.victoryMessage) return false;

      const { playerShip, currentPortId, ports } = currentGameState;
      const port = ports.find(p => p.id === currentPortId);
      if (!port || !port.hasShipyard) { addLog("개조 오류: 현재 항구에 조선소가 없습니다.", 'error'); return false; }

      const shipTypeData = ALL_SHIP_TYPES[playerShip.shipType];
      if (!shipTypeData) { addLog("개조 오류: 함선 데이터를 찾을 수 없습니다.", 'error'); return false; }
      const currentLevel = playerShip.upgrades[part];
      if (currentLevel >= shipTypeData.maxIndividualUpgrades[part]) { addLog(`${part} 부분은 이미 최대 레벨입니다.`, 'info'); return false; }
      
      let serviceCostMultiplier = 1.0;
      if (port.factionId) {
          const rep = playerShip.factionReputations[port.factionId] || 0;
          if (rep <= MIN_FACTION_REPUTATION + 24) { addLog(`${port.name}과의 관계가 너무 나빠 조선소를 이용할 수 없습니다.`, 'error'); return false; }
          if (rep <= MIN_FACTION_REPUTATION + 49) serviceCostMultiplier = 1.5;
          else if (rep >= MAX_FACTION_REPUTATION - 24) serviceCostMultiplier = 0.8;
          else if (rep >= MAX_FACTION_REPUTATION - 49) serviceCostMultiplier = 0.9;
      }
      const costConfig = SHIP_UPGRADE_COST_CONFIG[part];
      const upgradeCost = Math.floor(costConfig.baseCost * Math.pow(costConfig.levelMultiplier, currentLevel) * serviceCostMultiplier);

      if (playerShip.gold < upgradeCost) { addLog(`개조 자금 부족! (${upgradeCost}G 필요)`, 'error'); return false; }
      setGameState(prev => {
          const newPlayerShip = { ...prev.playerShip, gold: prev.playerShip.gold - upgradeCost, upgrades: { ...prev.playerShip.upgrades, [part]: currentLevel + 1 }, };
          if (part === 'hull') newPlayerShip.currentHull += SHIP_UPGRADE_INCREMENTS.hull; 
          addLog(`${part} 부분을 ${upgradeCost}G를 들여 ${currentLevel + 1}레벨로 개조했습니다.`, 'success');
          const finalState = { ...prev, playerShip: newPlayerShip };
           if (!finalState.gameOverMessage && !finalState.victoryMessage) {
            saveGameStateToLocalStorage(finalState);
          }
          return finalState;
      });
      return true;
    }, [addLog, saveGameStateToLocalStorage]);
    
    const purchaseShip = useCallback((shipTypeId: string): boolean => {
      const currentGameState = gameStateRef.current;
      if (currentGameState.gameOverMessage || currentGameState.victoryMessage) return false;

      const { playerShip, currentPortId, ports } = currentGameState;
      const port = ports.find(p => p.id === currentPortId);
      if (!port || !port.hasShipyard) { addLog("함선 구매 오류: 현재 항구에 조선소가 없습니다.", 'error'); return false; }
      const newShipTypeData = ALL_SHIP_TYPES[shipTypeId];
      if (!newShipTypeData) { addLog("함선 구매 오류: 해당 함선 종류를 찾을 수 없습니다.", 'error'); return false; }
      if (playerShip.shipType === shipTypeId) { addLog("이미 해당 종류의 함선을 보유하고 있습니다.", 'info'); return false; }

      let serviceCostMultiplier = 1.0;
      if (port.factionId) {
          const rep = playerShip.factionReputations[port.factionId] || 0;
           if (rep <= MIN_FACTION_REPUTATION + 24) { addLog(`${port.name}과의 관계가 너무 나빠 조선소를 이용할 수 없습니다.`, 'error'); return false; }
           if (rep <= MIN_FACTION_REPUTATION + 49) serviceCostMultiplier = 1.5; 
      }
      const finalShipCost = Math.floor(newShipTypeData.cost * serviceCostMultiplier);

      if (playerShip.gold < finalShipCost) { addLog(`함선 구매 자금 부족! (${finalShipCost}G 필요)`, 'error'); return false; }
      
      const oldShipResaleValue = Math.floor(ALL_SHIP_TYPES[playerShip.shipType].cost * 0.3); 
      const netCost = finalShipCost - oldShipResaleValue;

      setGameState(prev => {
          const goldAfterTransaction = prev.playerShip.gold - netCost;
          let transferredCrew = prev.playerShip.officers.map(id => prev.playerShip.crewMembers.find(c => c.id === id)).filter(Boolean) as CrewMember[];
          prev.playerShip.crewMembers.forEach(c => {
              if (!transferredCrew.some(tc => tc.id === c.id) && transferredCrew.length < newShipTypeData.baseMaxCrew) {
                  transferredCrew.push(c);
              }
          });
          transferredCrew = transferredCrew.slice(0, newShipTypeData.baseMaxCrew);

          const newOfficers = Array(newShipTypeData.officerSlots).fill(null);
          let officerIdx = 0;
          transferredCrew.forEach(c => {
              if (c.isOfficer && officerIdx < newShipTypeData.officerSlots) {
                  newOfficers[officerIdx++] = c.id;
              }
          });
          
          const newPlayerShip: PlayerShip = {
              ...prev.playerShip,
              shipType: shipTypeId,
              name: newShipTypeData.name, 
              gold: goldAfterTransaction,
              upgrades: { hull: 0, cargo: 0, cannons: 0, speed: 0, maneuverability: 0, discovery: 0, crewQuarters: 0 }, 
              currentHull: newShipTypeData.baseMaxHull,
              food: Math.min(prev.playerShip.food, newShipTypeData.baseMaxFood), 
              crewMembers: transferredCrew,
              officers: newOfficers,
              cargo: [], 
          };
          addLog(`${newShipTypeData.name}(으)로 함선을 교체했습니다! (순 비용: ${netCost}G)`, 'success');
          const finalState = { ...prev, playerShip: newPlayerShip };
          if (!finalState.gameOverMessage && !finalState.victoryMessage) {
            saveGameStateToLocalStorage(finalState);
          }
          return finalState;
      });
      return true;
    }, [addLog, saveGameStateToLocalStorage]);

    const resupplyFood = useCallback((): boolean => {
      const currentGameState = gameStateRef.current;
      if (currentGameState.gameOverMessage || currentGameState.victoryMessage) return false;

      const { playerShip, currentPortId, ports } = currentGameState;
      const port = ports.find(p => p.id === currentPortId);
      if (!port) { addLog("식량 보급 오류: 현재 항구 정보를 찾을 수 없습니다.", 'error'); return false; }
      const stats = getCalculatedShipStats(playerShip, ALL_SHIP_TYPES);
      const foodToFill = stats.maxFood - playerShip.food;
      if (foodToFill <= 0) { addLog("식량이 이미 가득 찼습니다.", 'info'); return false; }
      
      let serviceCostMultiplier = 1.0;
      if (port.factionId) {
          const rep = playerShip.factionReputations[port.factionId] || 0;
          if (rep <= MIN_FACTION_REPUTATION + 24) { addLog(`${port.name}과의 관계가 너무 나빠 식량을 보급받을 수 없습니다.`, 'error'); return false; }
          if (rep <= MIN_FACTION_REPUTATION + 49) serviceCostMultiplier = 1.5;
      }
      const cost = Math.floor(foodToFill * FOOD_COST_PER_UNIT * serviceCostMultiplier);
      if (playerShip.gold < cost) { addLog(`식량 보급 자금 부족! (${cost}G 필요)`, 'error'); return false; }
      setGameState(prev => {
        const finalState = { ...prev, playerShip: { ...prev.playerShip, gold: prev.playerShip.gold - cost, food: stats.maxFood } };
        addLog(`식량 ${foodToFill.toFixed(1)} 단위를 ${cost}G에 보급했습니다.`, 'success');
         if (!finalState.gameOverMessage && !finalState.victoryMessage) {
            saveGameStateToLocalStorage(finalState);
          }
        return finalState;
      });
      return true;
    }, [addLog, saveGameStateToLocalStorage]);

    const hireCrewMember = useCallback((portId: string, crewToHireId: string): boolean => {
      const currentGameState = gameStateRef.current;
      if (currentGameState.gameOverMessage || currentGameState.victoryMessage) return false;

      const { playerShip, ports } = currentGameState;
      const port = ports.find(p => p.id === portId);
      if (!port) { addLog("고용 오류: 항구를 찾을 수 없습니다.", "error"); return false; }
      const crewToHire = port.tavern.availableCrew.find(c => c.id === crewToHireId);
      if (!crewToHire) { addLog("고용 오류: 해당 선원을 찾을 수 없습니다.", "error"); return false; }
      const stats = getCalculatedShipStats(playerShip, ALL_SHIP_TYPES);
      if (playerShip.crewMembers.length >= stats.maxCrew) { addLog("선실이 가득 찼습니다!", "error"); return false; }

      let serviceCostMultiplier = 1.0;
      if (port.factionId) {
          const rep = playerShip.factionReputations[port.factionId] || 0;
          if (rep <= MIN_FACTION_REPUTATION + 24) { addLog(`${port.name}과의 관계가 너무 나빠 선원을 고용할 수 없습니다.`, 'error'); return false; }
          if (rep <= MIN_FACTION_REPUTATION + 49) serviceCostMultiplier = 1.5;
      }
      const finalHireCost = Math.floor(crewToHire.hireCost * serviceCostMultiplier);
      if (playerShip.gold < finalHireCost) { addLog(`고용 자금 부족! (${finalHireCost}G 필요)`, "error"); return false; }

      const { hireCost, ...newCrewMember } = crewToHire; 
      setGameState(prev => {
          const updatedPorts = prev.ports.map(p => p.id === portId ? { ...p, tavern: { ...p.tavern, availableCrew: p.tavern.availableCrew.filter(c => c.id !== crewToHireId) } } : p );
          const finalState = { ...prev, playerShip: { ...prev.playerShip, gold: prev.playerShip.gold - finalHireCost, crewMembers: [...prev.playerShip.crewMembers, newCrewMember] }, ports: updatedPorts };
          addLog(`${newCrewMember.name}(${newCrewMember.role})을(를) ${finalHireCost}G에 고용했습니다.`, 'crew');
           if (!finalState.gameOverMessage && !finalState.victoryMessage) {
            saveGameStateToLocalStorage(finalState);
          }
          return finalState;
      });
      return true;
    }, [addLog, saveGameStateToLocalStorage]);

    const dismissCrewMember = useCallback((crewId: string): boolean => {
      const currentGameState = gameStateRef.current;
      if (currentGameState.gameOverMessage || currentGameState.victoryMessage) return false;

      const { playerShip } = currentGameState;
      if (playerShip.crewMembers.length <= MIN_CREW_FOR_SAILING && playerShip.crewMembers.find(c => c.id === crewId)) {
          addLog("최소 항해 인원 미만으로는 해고할 수 없습니다.", 'error'); return false;
      }
      const crewToDismiss = playerShip.crewMembers.find(c => c.id === crewId);
      if (!crewToDismiss) { addLog("해고 오류: 해당 선원을 찾을 수 없습니다.", 'error'); return false;}
      
      setGameState(prev => {
          let newOfficers = [...prev.playerShip.officers];
          const officerIndex = newOfficers.indexOf(crewId);
          if (officerIndex !== -1) newOfficers[officerIndex] = null; 
          const finalState = { ...prev, playerShip: { ...prev.playerShip, crewMembers: prev.playerShip.crewMembers.filter(c => c.id !== crewId), officers: newOfficers } };
          addLog(`${crewToDismiss.name}을(를) 해고했습니다.`, 'crew');
          updateMorale(-2, `${crewToDismiss.name} 해고`);
          if (!finalState.gameOverMessage && !finalState.victoryMessage) {
            saveGameStateToLocalStorage(finalState);
          }
          return finalState;
      });
      return true;
    }, [addLog, updateMorale, saveGameStateToLocalStorage]);

    const assignOfficer = useCallback((crewId: string, slotIndex: number): boolean => {
      const currentGameState = gameStateRef.current;
      if (currentGameState.gameOverMessage || currentGameState.victoryMessage) return false;

      const { playerShip } = currentGameState;
      const stats = getCalculatedShipStats(playerShip, ALL_SHIP_TYPES);
      if (slotIndex < 0 || slotIndex >= stats.officerSlots) { addLog("장교 임명 오류: 유효하지 않은 슬롯입니다.", 'error'); return false;}
      const crewToAssign = playerShip.crewMembers.find(c => c.id === crewId);
      if (!crewToAssign) { addLog("장교 임명 오류: 해당 선원을 찾을 수 없습니다.", 'error'); return false; }

      setGameState(prev => {
          const newOfficers = [...prev.playerShip.officers];
          const currentOfficerInSlot = newOfficers[slotIndex];
          const isAssigningSameCrewToSameSlot = currentOfficerInSlot === crewId; 
          const isCrewAlreadyAnOfficerElsewhere = newOfficers.includes(crewId) && newOfficers[slotIndex] !== crewId;

          if (isAssigningSameCrewToSameSlot) { 
              newOfficers[slotIndex] = null;
              addLog(`${crewToAssign.name}을(를) 장교 ${slotIndex + 1} 슬롯에서 해임했습니다.`, 'crew');
          } else {
              if (isCrewAlreadyAnOfficerElsewhere) { const oldSlot = newOfficers.indexOf(crewId); if(oldSlot !== -1) newOfficers[oldSlot] = null; } 
              if (currentOfficerInSlot) { const oldOfficer = prev.playerShip.crewMembers.find(c=>c.id === currentOfficerInSlot); if(oldOfficer) addLog(`${oldOfficer.name}을(를) 장교 ${slotIndex+1} 슬롯에서 해임하고 ${crewToAssign.name}을(를) 임명합니다.`, 'crew'); else addLog(`${crewToAssign.name}을(를) 장교 ${slotIndex + 1} 슬롯에 임명합니다.`, 'crew');} 
              else { addLog(`${crewToAssign.name}을(를) 장교 ${slotIndex + 1} 슬롯에 임명합니다.`, 'crew'); }
              newOfficers[slotIndex] = crewId;
          }
          const updatedCrewMembers = prev.playerShip.crewMembers.map(c => {
            if (newOfficers.includes(c.id)) return { ...c, isOfficer: true };
            return { ...c, isOfficer: false };
          });
          const finalState = { ...prev, playerShip: { ...prev.playerShip, officers: newOfficers, crewMembers: updatedCrewMembers } };
          if (!finalState.gameOverMessage && !finalState.victoryMessage) {
            saveGameStateToLocalStorage(finalState);
          }
          return finalState;
      });
      return true;
    }, [addLog, saveGameStateToLocalStorage]);

    const setRationsSetting = useCallback((setting: RationsSetting) => {
        setGameState(prev => {
            if (prev.gameOverMessage || prev.victoryMessage) return prev;
            addLog(`배급 설정을 ${RATIONS_SETTINGS_CONFIG[setting].description}(${setting})(으)로 변경했습니다.`, 'info');
            const newPlayerShip = { ...prev.playerShip, rationsSetting: setting };
            const finalState = { ...prev, playerShip: newPlayerShip };
            if (!finalState.gameOverMessage && !finalState.victoryMessage) {
                saveGameStateToLocalStorage(finalState);
            }
            return finalState;
        });
    }, [addLog, saveGameStateToLocalStorage]);

    const assignCrewRole = useCallback((crewId: string, newRole: CrewRole) => {
        setGameState(prev => {
            if (prev.gameOverMessage || prev.victoryMessage) return prev;
            const crewMemberIndex = prev.playerShip.crewMembers.findIndex(c => c.id === crewId);
            if (crewMemberIndex === -1) {
                addLog(`역할 변경 오류: ID ${crewId} 선원을 찾을 수 없습니다.`, 'error');
                return prev;
            }
            
            const oldCrewMember = prev.playerShip.crewMembers[crewMemberIndex];
            if (oldCrewMember.role === newRole) {
                return prev; 
            }

            const updatedCrewMember = { 
                ...oldCrewMember, 
                role: newRole,
                wage: Math.round(CREW_ROLES_DATA[newRole].baseWage * (1 + (oldCrewMember.skillLevel -1) * 0.2) * (oldCrewMember.isOfficer ? 1.2 : 1)),
            };
            const newCrewMembers = [...prev.playerShip.crewMembers];
            newCrewMembers[crewMemberIndex] = updatedCrewMember;

            addLog(`${oldCrewMember.name}의 역할을 ${oldCrewMember.role}에서 ${newRole}(으)로 변경했습니다. 급여가 ${updatedCrewMember.wage}G로 조정되었습니다.`, 'crew');
            const finalState = { ...prev, playerShip: { ...prev.playerShip, crewMembers: newCrewMembers }};
            if (!finalState.gameOverMessage && !finalState.victoryMessage) {
                saveGameStateToLocalStorage(finalState);
            }
            return finalState;
        });
    }, [addLog, saveGameStateToLocalStorage]);


    const exploreNearbyWaters = useCallback(async () => {
        const currentGameState = gameStateRef.current;
        if (currentGameState.gameOverMessage || currentGameState.victoryMessage || currentGameState.isCombatActive || currentGameState.isLoading || !currentGameState.currentPortId) {
            addLog("지금은 인근 해역을 탐험할 수 없습니다.", 'info');
            return;
        }

        const { playerShip, currentPortId, ports, gameTime } = currentGameState;
        const currentPort = ports.find(p => p.id === currentPortId);
        if (!currentPort) return;

        const stats = getCalculatedShipStats(playerShip, ALL_SHIP_TYPES);
        const durationDays = Math.floor(Math.random() * (EXPLORE_NEARBY_DURATION_MAX - EXPLORE_NEARBY_DURATION_MIN + 1)) + EXPLORE_NEARBY_DURATION_MIN;
        
        const foodNeeded = playerShip.crewMembers.length * FOOD_CONSUMPTION_PER_CREW_PER_DAY * RATIONS_SETTINGS_CONFIG[playerShip.rationsSetting].foodModifier * durationDays;
        const wagesNeeded = (playerShip.crewMembers.reduce((sum, crew) => sum + crew.wage, 0) / WAGE_DIVISOR) * durationDays;

        if (playerShip.crewMembers.length < MIN_CREW_FOR_SAILING) { addLog("최소 항해 인원 부족으로 탐험할 수 없습니다!", 'error'); return; }
        if (playerShip.food < foodNeeded && foodNeeded > 0) { addLog(`식량 부족! 탐험에 식량이 ${foodNeeded.toFixed(1)} 단위 필요합니다.`, 'error'); return; }
        if (playerShip.gold < wagesNeeded && wagesNeeded > 0) { addLog(`금 부족! 탐험 중 선원 급여로 ${wagesNeeded.toFixed(0)}G가 필요합니다.`, 'error'); return; }
        
        addLog(`${currentPort.name} 인근 해역 탐험을 시작합니다 (${durationDays}일 소요)...`, 'travel');
        setGameState(prev => ({ ...prev, isLoading: true, isLoadingMessage: `인근 해역 탐험 중... (${durationDays}일)`, currentPortId: null }));
        setDaysAtSea(0);
        setLastOriginPortIdWhileSailing(currentPortId); 

        let remainingExplorationDays = durationDays;
        while (remainingExplorationDays > 0) {
            await new Promise(resolve => setTimeout(resolve, 300));
            advanceDayAndManageEvents();
            remainingExplorationDays--;

            const gsAfterDay = gameStateRef.current;
            if (gsAfterDay.gameOverMessage || gsAfterDay.victoryMessage) {
                setGameState(prev => ({ ...prev, isLoading: false, isLoadingMessage: '' }));
                return;
            }
             // Update isLoadingMessage daily if not in combat and still exploring
            if (!gsAfterDay.isCombatActive && remainingExplorationDays > 0) {
                setGameState(prev => ({
                    ...prev,
                    isLoadingMessage: `${currentPort.name} 인근 해역 탐험 중... ${remainingExplorationDays}일 남음`
                }));
            }


            if (Math.random() < EXPLORE_NEARBY_PIRATE_ENCOUNTER_CHANCE && !gsAfterDay.isCombatActive) {
                addLog("탐험 중 해적 출현!", 'combat');
                startCombat(EXPLORE_NEARBY_PIRATE_STRENGTH_MODIFIER); 
                setGameState(prev => ({ ...prev, isLoading: false, isLoadingMessage: '전투 중...' }));
                 // Wait for combat to resolve (either by player action or delegation modal confirmation)
                while (gameStateRef.current.isCombatActive && !isDelegatedCombatResultModalOpenRef.current && !gameStateRef.current.gameOverMessage && !gameStateRef.current.victoryMessage) {
                    await new Promise(resolve => setTimeout(resolve, 250)); 
                }
                // If delegated combat modal is open, wait for it to close
                while (isDelegatedCombatResultModalOpenRef.current && !gameStateRef.current.gameOverMessage && !gameStateRef.current.victoryMessage) {
                     await new Promise(resolve => setTimeout(resolve, 250));
                }

                const gsAfterCombat = gameStateRef.current;
                if (gsAfterCombat.gameOverMessage || gsAfterCombat.victoryMessage || gsAfterCombat.currentPortId !== null) { 
                    setGameState(prev => ({ ...prev, isLoading: false, isLoadingMessage: '' })); 
                    return; 
                }
                if (remainingExplorationDays > 0) { 
                     addLog(`전투 종료. ${currentPort.name} 인근 해역 탐험을 계속합니다... 남은 ${remainingExplorationDays}일`, 'travel');
                    setGameState(prev => ({ ...prev, isLoading: true, isLoadingMessage: `${currentPort.name} 인근 해역 탐험 계속... 남은 일수 ${remainingExplorationDays}` }));
                }
            }
            if (remainingExplorationDays % TAVERN_REFRESH_DAYS === 0 && !gsAfterDay.isCombatActive) { 
                gsAfterDay.ports.forEach(p => { if (p.isDiscovered) refreshTavernCrew(p.id, gsAfterDay.gameTime); });
            }
        }
        
        const gsAfterExplorationLoop = gameStateRef.current;
        if (gsAfterExplorationLoop.gameOverMessage || gsAfterExplorationLoop.victoryMessage || gsAfterExplorationLoop.isCombatActive) {
            setGameState(prev => ({...prev, isLoading: false, isLoadingMessage: ''}));
            if(gsAfterExplorationLoop.isCombatActive && gsAfterExplorationLoop.currentPortId === null && currentPort) { 
                setGameState(prev => ({...prev, currentPortId: currentPort.id})); 
                 addLog(`${currentPort.name}(으)로 강제 복귀합니다.`, 'travel');
            }
            return;
        }

        let explorationSuccessful = false;
        let goldFound = 0;
        
        if (Math.random() < EXPLORE_NEARBY_DISCOVERY_CHANCE) {
            explorationSuccessful = true;
            addLog("인근 해역에서 작은 발견을 했습니다!", 'discovery');
            updateReputation(EXPLORE_NEARBY_REPUTATION_GAIN_MINOR_DISCOVERY, "인근 해역 탐험 중 발견");
            if (currentPort.factionId) {
                updateFactionReputation(currentPort.factionId, EXPLORE_NEARBY_REPUTATION_GAIN_MINOR_DISCOVERY * 0.5, "인근 해역 탐험 중 발견 (지역 기여)");
            }
        }

        if (Math.random() < EXPLORE_NEARBY_TREASURE_CHANCE) {
            explorationSuccessful = true;
            goldFound = Math.floor(Math.random() * (EXPLORE_NEARBY_GOLD_REWARD_MAX - EXPLORE_NEARBY_GOLD_REWARD_MIN + 1)) + EXPLORE_NEARBY_GOLD_REWARD_MIN;
            setGameState(prev => ({ ...prev, playerShip: { ...prev.playerShip, gold: prev.playerShip.gold + goldFound } }));
            addLog(`인근 해역에서 작은 보물(${goldFound}G)을 발견했습니다!`, 'success');
        }

        if (!explorationSuccessful && goldFound === 0) {
            addLog("인근 해역 탐험에서 특별한 것을 발견하지 못했습니다.", 'info');
            updateMorale(EXPLORE_NEARBY_MORALE_CHANGE_FAIL, "탐험 성과 없음");
        } else {
            updateMorale(EXPLORE_NEARBY_MORALE_CHANGE_SUCCESS, "탐험 성공");
        }

        addLog(`${currentPort.name}(으)로 복귀합니다.`, 'travel');
        setGameState(prev => ({ ...prev, isLoading: false, isLoadingMessage: '', currentPortId: currentPort.id }));
        
        const finalStatePostExploration = gameStateRef.current;
        refreshTavernCrew(currentPort.id, finalStatePostExploration.gameTime);
        updatePortPrices(currentPort.id);
        triggerEconomicEvent(currentPort.id);
        
        if (!finalStatePostExploration.gameOverMessage && !finalStatePostExploration.victoryMessage) {
            saveGameStateToLocalStorage(finalStatePostExploration);
        }

    }, [addLog, advanceDayAndManageEvents, startCombat, updateMorale, updateReputation, updateFactionReputation, refreshTavernCrew, updatePortPrices, triggerEconomicEvent, saveGameStateToLocalStorage]);

    return {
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
        endCombat, 
        resupplyFood,
        purchaseShip,
        hireCrewMember,
        dismissCrewMember,
        assignOfficer,
        setRationsSetting,
        assignCrewRole,
        refreshTavernCrew,
        exploreNearbyWaters,
        resetGameAndClearSave: confirmGameReset, 
        isResetConfirmationModalOpen,
        confirmGameReset, 
        cancelGameReset,
        addLog, 
        updateMorale, 
        updateReputation, 
        updateFactionReputation,
    };
};

export interface Good {
  id: string;
  name: string;
  icon: string;
  basePrice: number;
}

export interface PortGood extends Good {
  isSelling: boolean; // Port sells this good
  isBuying: boolean;  // Port buys this good
  currentPrice: number;
  stock: number; // For selling by port
  demandFactor: number; // Influences buying price by port
}

export interface EconomicEvent {
  goodId: string;
  eventType: 'boom' | 'bust' | 'demand_surge' | 'shortage';
  priceModifier?: number; 
  stockModifier?: number; 
  demandFactorModifier?: number;
  turnsRemaining: number;
  description: string;
}

export type ShipUpgradeType = 'hull' | 'cargo' | 'cannons' | 'speed' | 'maneuverability' | 'discovery' | 'crewQuarters';

export interface ShipTypeData {
  id: string;
  name: string;
  icon: string;
  cost: number;
  baseMaxCargo: number;
  baseMaxCrew: number;
  baseMaxFood: number;
  baseMaxHull: number;
  baseCannons: number; 
  baseSailingSpeed: number; 
  baseCombatManeuverability: number; 
  baseDiscoveryRange: number;
  maxIndividualUpgrades: Record<ShipUpgradeType, number>; // Max times each part can be upgraded
  baseMoraleConsumptionModifier?: number; // e.g., 0.9 for 10% less morale loss
  officerSlots: number;
}

export type AllShipTypes = Record<string, ShipTypeData>;

export type CrewRole = 'Sailor' | 'Gunner' | 'Navigator' | 'Carpenter' | 'Cook' | 'Doctor' | 'Quartermaster' | 'First Mate';
export type CrewStatus = 'healthy' | 'injured' | 'sick_scurvy' | 'sick_fever';

export interface CrewMember {
  id: string;
  name: string;
  role: CrewRole;
  skillLevel: number; // 1-5, generic skill for their role
  wage: number;
  status: CrewStatus;
  loyalty: number; // 0-100
  experience: number; // For potential leveling up
  isOfficer?: boolean; // If this crew member holds an officer position
  assignmentDescription?: string; // e.g. "Captain's Guard", "Lead Gunner"
}

export type RationsSetting = 'None' | 'Half' | 'Normal' | 'Double';

export interface Faction {
  id: string;
  name: string;
  icon: string; // Emoji
  description: string;
  color: string; // Hex color for UI
  defaultReputation: number; // Player's starting reputation
  hostileByDefaultTo: string[]; // IDs of factions they are initially hostile to
}

export type PlayerFactionReputations = Record<string, number>;

export interface PlayerShip {
  shipType: string; // ID of the ShipTypeData
  name?: string; // Player can name their ship
  cargo: { goodId: string; quantity: number }[];
  
  upgrades: Record<ShipUpgradeType, number>; // Current upgrade level for each part
  crewMembers: CrewMember[];
  officers: (string | null)[]; // Array of CrewMember IDs assigned to officer slots
  
  food: number; // Current food stock
  gold: number;
  reputation: number; // General, non-faction specific reputation (can be deprecated or kept for independent ports)
  factionReputations: PlayerFactionReputations; // Player's reputation with each faction
  currentHull: number; // Actual current hull, damage tracking
  morale: number; 
  rationsSetting: RationsSetting;
  customData?: { [key: string]: any; }; // Added for flexible custom data storage
}

export interface TavernCrew extends CrewMember {
  hireCost: number;
}
export interface TavernData {
  availableCrew: TavernCrew[];
  rumors: string[];
  lastRefreshedDay: number; // GameTime day of last refresh
}

export interface Port {
  id: string;
  name: string;
  description: string;
  goods: PortGood[];
  isDiscovered: boolean;
  x: number; 
  y: number; 
  originalDescription?: string; 
  investmentLevel: number;
  currentInvestment: number;
  investmentRequiredForNextLevel: number;
  maxInvestmentLevel: number;
  specialtyGoods: string[]; 
  activeEconomicEvents: EconomicEvent[];
  hasShipyard: boolean;
  tavern: TavernData;
  factionId: string | null; // ID of the faction controlling this port, null if independent
}

export interface LogMessage {
  id: string;
  text: string;
  type: 'info' | 'event' | 'trade' | 'error' | 'success' | 'travel' | 'reputation' | 'combat' | 'discovery' | 'crew' | 'faction';
  timestamp: number;
}

export interface PirateShipCombatData {
  name: string;
  currentHull: number;
  maxHull: number;
  cannons: number;
  crew: number;
  baseStrength: number; 
  tactics: 'aggressive' | 'standard' | 'defensive'; 
  maneuverability: number;
}

export interface DelegatedCombatOutcome {
  pirateShipName: string;
  outcomeString: string; 
  playerDamageTaken: number;
  playerCurrentHullAfterDamage: number;
  logSummary: string[]; 
  victory: boolean;
  escaped: boolean;
  boardedSuccessfully: boolean; 
}

export interface GameState {
  playerShip: PlayerShip;
  ports: Port[];
  currentPortId: string | null;
  logMessages: LogMessage[];
  gameTime: number; 
  isLoading: boolean;
  isLoadingMessage: string;
  gameOverMessage: string | null;
  victoryMessage: string | null;
  targetGold: number;
  targetDiscoveries: number;
  isCombatActive: boolean; 
  combatLog: string[]; 
  pirateShip: PirateShipCombatData | null; 
  allFactions: Faction[]; // Added all factions to game state for easy access
  delegatedCombatOutcomeForModal: DelegatedCombatOutcome | null; // For displaying delegated combat results
}

export enum GamePhase {
  Playing = 'PLAYING',
  GameOver = 'GAME_OVER',
  Victory = 'VICTORY',
  InCombat = 'IN_COMBAT',
}

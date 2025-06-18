

import { Good, Port, PlayerShip, GameState, PortGood, ShipTypeData, AllShipTypes, ShipUpgradeType, CrewMember, CrewRole, RationsSetting, TavernData, TavernCrew, Faction } from './types';

export const AUTOSAVE_KEY = 'geminiSeasAutoSave_v1'; // Added versioning to key

export const WAGE_DIVISOR = 40; // Daily wage is total wage / WAGE_DIVISOR

export const ALL_GOODS: Good[] = [
  { id: 'spices', name: '향신료', icon: '🌶️', basePrice: 50 },
  { id: 'silk', name: '비단', icon: '🧵', basePrice: 80 },
  { id: 'porcelain', name: '도자기', icon: '🏺', basePrice: 65 },
  { id: 'tea', name: '차', icon: '🍵', basePrice: 30 },
  { id: 'tools', name: '도구', icon: '🛠️', basePrice: 40 },
  { id: 'rum', name: '럼주', icon: '🍾', basePrice: 25 },
  { id: 'gold_ore', name: '금광석', icon: '💰', basePrice: 100 },
  { id: 'silver_ore', name: '은광석', icon: '🪙', basePrice: 70 },
  { id: 'ivory', name: '상아', icon: '🐘', basePrice: 90 },
  { id: 'timber', name: '목재', icon: '🌲', basePrice: 15 },
  { id: 'cotton', name: '면화', icon: '☁️', basePrice: 35 },
  { id: 'sugar', name: '설탕', icon: '🍬', basePrice: 45 },
  { id: 'wine', name: '포도주', icon: '🍷', basePrice: 30 },
  { id: 'copper_ore', name: '구리광석', icon: '🥉', basePrice: 55},
  { id: 'grain', name: '곡물', icon: '🌾', basePrice: 10},
  { id: 'glassware', name: '유리제품', icon: '💎', basePrice: 60 },
  { id: 'dates', name: '대추야자', icon: '🌴', basePrice: 20 },
  { id: 'gemstones', name: '보석', icon: '💎', basePrice: 120 },
  { id: 'slaves', name: '노예', icon: '🔗', basePrice: 70 }, 
  { id: 'emeralds', name: '에메랄드', icon: '💚', basePrice: 150 },
  { id: 'ginseng', name: '인삼', icon: '🌿', basePrice: 90 },
  { id: 'rice', name: '쌀', icon: '🍚', basePrice: 12 },
  { id: 'paper', name: '종이', icon: '📜', basePrice: 28 },
  { id: 'salt', name: '소금', icon: '🧂', basePrice: 18 },
  { id: 'fish', name: '생선', icon: '🐟', basePrice: 8 },
  { id: 'wool', name: '양모', icon: '🐑', basePrice: 22 },
  { id: 'carpets', name: '양탄자', icon: '🧶', basePrice: 75 },
  { id: 'coffee', name: '커피', icon: '☕', basePrice: 32 },
  { id: 'incense', name: '향료', icon: '🌸', basePrice: 40 },
  { id: 'pearls', name: '진주', icon: '⚪', basePrice: 110 },
  { id: 'horses', name: '말', icon: '🐎', basePrice: 85 },
  { id: 'textiles', name: '직물', icon: ' कपड़े', basePrice: 50 },
  { id: 'pepper', name: '후추', icon: '🌶️', basePrice: 60 },
  { id: 'ginger', name: '생강', icon: '🌶️', basePrice: 55 },
  { id: 'cloves', name: '정향', icon: '🌺', basePrice: 65 },
  { id: 'nutmeg', name: '육두구', icon: '🌰', basePrice: 70 },
  { id: 'tobacco', name: '담배', icon: '🚬', basePrice: 25 },
  { id: 'cigars', name: '시가', icon: '💨', basePrice: 35 },
  { id: 'furs', name: '모피', icon: '🧥', basePrice: 80 },
  { id: 'unknown_mineral', name: '미지의 광물', icon: '❓', basePrice: 50},
];

export const ALL_FACTIONS: Faction[] = [
  { 
    id: 'portuguese', name: '포르투갈 왕국', icon: '🇵🇹', 
    description: '초기 해양 탐험과 무역로 개척에 앞장서는 세력입니다.', 
    color: '#006600', defaultReputation: 20, hostileByDefaultTo: [] 
  },
  { 
    id: 'spanish', name: '스페인 제국', icon: '🇪🇸', 
    description: '신대륙과 동방 무역에서 포르투갈과 경쟁하는 강력한 해상 제국입니다.', 
    color: '#FFC400', defaultReputation: 0, hostileByDefaultTo: ['ottoman'] 
  },
  { 
    id: 'dutch', name: '네덜란드 공화국', icon: '🇳🇱', 
    description: '상업과 무역에 능하며, 점차 해상 세력을 확장하고 있습니다.', 
    color: '#FF6600', defaultReputation: -10, hostileByDefaultTo: [] 
  },
  { 
    id: 'english', name: '잉글랜드 왕국', icon: '🇬🇧', 
    description: '후발주자이지만 빠르게 성장하며 해상 지배권을 노리고 있습니다.', 
    color: '#CC0000', defaultReputation: -5, hostileByDefaultTo: ['spanish'] 
  },
  { 
    id: 'ottoman', name: '오스만 술탄국', icon: '🇹🇷', 
    description: '지중해 동부와 북아프리카에서 강력한 영향력을 행사하는 제국입니다.', 
    color: '#008080', defaultReputation: -15, hostileByDefaultTo: ['spanish', 'portuguese'] 
  },
  { 
    id: 'pirates', name: '해적 클랜', icon: '🏴‍☠️', 
    description: '어떤 깃발 아래도 속하지 않고, 약탈과 자유를 추구하는 무법자들입니다.', 
    color: '#5A5A5A', defaultReputation: -50, hostileByDefaultTo: ['portuguese', 'spanish', 'dutch', 'english', 'ottoman'] 
  },
  {
    id: 'joseon', name: '조선 왕조', icon: '🇰🇷',
    description: '동방의 고요한 왕국으로, 주변 해역의 안정을 중시합니다.',
    color: '#0047A0', defaultReputation: 0, hostileByDefaultTo: [] // Updated color to a more traditional Korean blue
  },
  {
    id: 'ming', name: '대명 제국', icon: '🇨🇳',
    description: '광대한 영토와 강력한 해군력을 바탕으로 동아시아 질서를 유지하려 합니다.',
    color: '#DE2910', defaultReputation: 0, hostileByDefaultTo: [] // Updated color to a Chinese red
  },
  {
    id: 'japan', name: '일본 (센고쿠 시대)', icon: '🇯🇵',
    description: '내부 분열기이지만, 일부 다이묘들은 해외로 눈을 돌리고 있습니다.',
    color: '#BC002D', defaultReputation: -10, hostileByDefaultTo: []
  }
];

export const MIN_FACTION_REPUTATION = -100;
export const MAX_FACTION_REPUTATION = 100;

export const FACTION_REPUTATION_TIERS: { [key: number]: {name: string, colorClass: string } } = {
  [-101]: {name: "Error", colorClass: "text-gray-500"}, // Should not happen with clamping
  [-100]: {name: "숙적", colorClass: "text-red-700"},
  [-75]: {name: "적대적", colorClass: "text-red-500"},
  [-25]: {name: "불편함", colorClass: "text-orange-400"},
  [0]: {name: "중립", colorClass: "text-slate-300"},
  [26]: {name: "우호적", colorClass: "text-sky-400"},
  [51]: {name: "동맹 직전", colorClass: "text-blue-400"},
  [76]: {name: "확고한 동맹", colorClass: "text-green-400"},
};

export const getFactionReputationTier = (reputation: number): {name: string, colorClass: string} => {
    if (reputation <= -76) return FACTION_REPUTATION_TIERS[-100];
    if (reputation <= -26) return FACTION_REPUTATION_TIERS[-75];
    if (reputation <= -1) return FACTION_REPUTATION_TIERS[-25];
    if (reputation <= 25) return FACTION_REPUTATION_TIERS[0];
    if (reputation <= 50) return FACTION_REPUTATION_TIERS[26];
    if (reputation <= 75) return FACTION_REPUTATION_TIERS[51];
    return FACTION_REPUTATION_TIERS[76];
};


export const SHIP_UPGRADE_INCREMENTS: Record<ShipUpgradeType, number> = {
  hull: 20, cargo: 20, cannons: 2, speed: 0.1, maneuverability: 1, discovery: 0.2, crewQuarters: 5,
};
export const SHIP_UPGRADE_COST_CONFIG: Record<ShipUpgradeType, { baseCost: number, levelMultiplier: number }> = {
  hull: { baseCost: 400, levelMultiplier: 1.5 }, cargo: { baseCost: 500, levelMultiplier: 1.4 },
  cannons: { baseCost: 300, levelMultiplier: 1.6 }, speed: { baseCost: 700, levelMultiplier: 1.8 },
  maneuverability: { baseCost: 600, levelMultiplier: 1.7 }, discovery: { baseCost: 1000, levelMultiplier: 2.0 },
  crewQuarters: { baseCost: 450, levelMultiplier: 1.3 },
};

export const ALL_SHIP_TYPES: AllShipTypes = {
  'starter_caravel': { id: 'starter_caravel', name: '스타터 카라벨', icon: '⛵', cost: 0, baseMaxCargo: 100, baseMaxCrew: 20, baseMaxFood: 200, baseMaxHull: 100, baseCannons: 4, baseSailingSpeed: 1.0, baseCombatManeuverability: 8, baseDiscoveryRange: 1.0, officerSlots: 2, maxIndividualUpgrades: { hull: 3, cargo: 4, cannons: 2, speed: 2, maneuverability: 2, discovery: 1, crewQuarters: 2 }, },
  'sloop': { id: 'sloop', name: '슬루프', icon: '🚤', cost: 3000, baseMaxCargo: 60, baseMaxCrew: 15, baseMaxFood: 150, baseMaxHull: 80, baseCannons: 2, baseSailingSpeed: 1.3, baseCombatManeuverability: 12, baseDiscoveryRange: 1.5, officerSlots: 1, maxIndividualUpgrades: { hull: 2, cargo: 3, cannons: 2, speed: 3, maneuverability: 3, discovery: 2, crewQuarters: 1 }, },
  'brigantine': { id: 'brigantine', name: '브리간틴', icon: '🛥️', cost: 5000, baseMaxCargo: 80, baseMaxCrew: 25, baseMaxFood: 220, baseMaxHull: 100, baseCannons: 6, baseSailingSpeed: 1.2, baseCombatManeuverability: 10, baseDiscoveryRange: 1.3, officerSlots: 2, maxIndividualUpgrades: { hull: 3, cargo: 3, cannons: 3, speed: 3, maneuverability: 3, discovery: 2, crewQuarters: 2 }, },
  'merchantman': { id: 'merchantman', name: '상선', icon: '🚢', cost: 7500, baseMaxCargo: 250, baseMaxCrew: 30, baseMaxFood: 300, baseMaxHull: 120, baseCannons: 6, baseSailingSpeed: 0.9, baseCombatManeuverability: 6, baseDiscoveryRange: 1.0, officerSlots: 3, maxIndividualUpgrades: { hull: 5, cargo: 6, cannons: 3, speed: 1, maneuverability: 1, discovery: 1, crewQuarters: 4 }, },
  'xebec': { id: 'xebec', name: '제벡', icon: '🛶', cost: 9000, baseMaxCargo: 70, baseMaxCrew: 30, baseMaxFood: 180, baseMaxHull: 120, baseCannons: 8, baseSailingSpeed: 1.4, baseCombatManeuverability: 14, baseDiscoveryRange: 1.2, officerSlots: 2, maxIndividualUpgrades: { hull: 3, cargo: 2, cannons: 4, speed: 4, maneuverability: 4, discovery: 1, crewQuarters: 2 }, },
  'east_indiaman': { id: 'east_indiaman', name: '동인도선', icon: '🌏', cost: 10000, baseMaxCargo: 400, baseMaxCrew: 35, baseMaxFood: 500, baseMaxHull: 150, baseCannons: 5, baseSailingSpeed: 0.7, baseCombatManeuverability: 4, baseDiscoveryRange: 1.0, officerSlots: 3, maxIndividualUpgrades: { hull: 4, cargo: 8, cannons: 2, speed: 1, maneuverability: 1, discovery: 1, crewQuarters: 3 }, },
  'frigate': { id: 'frigate', name: '프리깃', icon: '⚓', cost: 12000, baseMaxCargo: 150, baseMaxCrew: 40, baseMaxFood: 250, baseMaxHull: 200, baseCannons: 10, baseSailingSpeed: 1.1, baseCombatManeuverability: 10, baseDiscoveryRange: 2.0, officerSlots: 4, maxIndividualUpgrades: { hull: 4, cargo: 4, cannons: 5, speed: 3, maneuverability: 3, discovery: 3, crewQuarters: 3 }, },
  'galleon': { id: 'galleon', name: '갤리온', icon: '🛳️', cost: 18000, baseMaxCargo: 300, baseMaxCrew: 50, baseMaxFood: 400, baseMaxHull: 250, baseCannons: 14, baseSailingSpeed: 0.8, baseCombatManeuverability: 5, baseDiscoveryRange: 1.5, officerSlots: 4, maxIndividualUpgrades: { hull: 6, cargo: 7, cannons: 6, speed: 1, maneuverability: 1, discovery: 2, crewQuarters: 5 }, },
};

export const CREW_ROLES: CrewRole[] = ['Sailor', 'Gunner', 'Navigator', 'Carpenter', 'Cook', 'Doctor', 'Quartermaster', 'First Mate'];
export const CREW_ROLES_DATA: Record<CrewRole, { baseWage: number; description: string; skillBonusDescription?: string; icon: string; }> = {
  'Sailor': { baseWage: 5, description: "함선의 기본적인 운영과 항해를 돕습니다.", skillBonusDescription: "항해 속도 및 기동성에 약간의 보너스", icon: '💪' },
  'Gunner': { baseWage: 8, description: "전투 시 대포의 장전과 발사를 담당합니다.", skillBonusDescription: "대포 명중률 및 재장전 속도 향상", icon: '💣' },
  'Navigator': { baseWage: 12, description: "항로를 계획하고 폭풍우를 피하는 데 도움을 줍니다.", skillBonusDescription: "항해 중 위험 요소 발견 확률 증가, 항해일수 단축 가능성", icon: '🗺️' },
  'Carpenter': { baseWage: 10, description: "함선의 손상을 수리하고 유지보수합니다.", skillBonusDescription: "항해 중 경미한 선체 손상 자동 수리, 수리 비용 감소", icon: '🔨' },
  'Cook': { baseWage: 6, description: "선원들의 식사를 준비하여 사기를 유지합니다.", skillBonusDescription: "식량 소비 효율 증가, 사기 진작 효과", icon: '🍳' },
  'Doctor': { baseWage: 14, description: "부상당하거나 병든 선원을 치료합니다.", skillBonusDescription: "질병 발생률 감소, 부상 회복 속도 증가", icon: '⚕️' },
  'Quartermaster': { baseWage: 16, description: "보급품을 관리하고 선원들의 규율을 유지합니다.", skillBonusDescription: "물자 소비 감소, 선원 불만 감소", icon: '📊' },
  'First Mate': { baseWage: 18, description: "선장을 보좌하여 함선 전체를 통솔합니다.", skillBonusDescription: "전반적인 선박 운영 효율 및 선원 사기 증가", icon: '🧑‍✈️' },
};

export const RATIONS_SETTINGS: RationsSetting[] = ['None', 'Half', 'Normal', 'Double'];
export const RATIONS_SETTINGS_CONFIG: Record<RationsSetting, { foodModifier: number, moraleModifierPerDay: number, description: string }> = {
  'None': { foodModifier: 0, moraleModifierPerDay: -15, description: "식량 배급 없음 (사기 급감, 아사 위험)" },
  'Half': { foodModifier: 0.6, moraleModifierPerDay: -5, description: "절반 배급 (사기 소폭 하락)" },
  'Normal': { foodModifier: 1.0, moraleModifierPerDay: 0, description: "정상 배급" },
  'Double': { foodModifier: 1.8, moraleModifierPerDay: 5, description: "두 배 배급 (사기 상승)" },
};

export const CREW_NAMES_MALE = ["Ragnar", "Finn", "Bjorn", "Liam", "Marco", "Diego", "Antonio", "Chen", "Kenji", "Yusuf", "Omar", "Hans", "Pierre", "Ivan", "Jack", "William", "Thomas", "David", "James", "John", "김민준", "이서준", "박도윤", "최지호"];
export const CREW_NAMES_FEMALE = ["Astrid", "Freya", "Isabella", "Sofia", "Maria", "Aisha", "Fatima", "Hana", "Mei", "Eliza", "Anne", "Mary", "Sarah", "Emily", "Jane", "김서아", "이하윤", "박지아", "최수현"];
export const CREW_SURNAMES = ["Lodbrok", "Ironhand", "Swiftcurrent", "Blackwood", "Silvertongue", "Stormblade", "Redbeard", "Volkov", "Silva", "Costa", "Rossi", "Schmidt", "Dubois", "Smith", "Jones", "김", "이", "박", "최", "정"];

export const OFFICER_CANDIDATE_CHANCE = 0.1; 

export const generateRandomCrewMember = (idSuffix: string, isOfficerCandidate: boolean = false): CrewMember => {
  const isMale = Math.random() > 0.3;
  const firstName = isMale ? CREW_NAMES_MALE[Math.floor(Math.random() * CREW_NAMES_MALE.length)] : CREW_NAMES_FEMALE[Math.floor(Math.random() * CREW_NAMES_FEMALE.length)];
  const lastName = CREW_SURNAMES[Math.floor(Math.random() * CREW_SURNAMES.length)];
  const role = CREW_ROLES[Math.floor(Math.random() * CREW_ROLES.length)];
  const skillLevel = Math.floor(Math.random() * 3) + 1 + (isOfficerCandidate ? 1 : 0);
  return {
    id: `crew_${firstName.toLowerCase()}_${Date.now()}_${idSuffix}`, name: `${firstName} ${lastName}`, role: role,
    skillLevel: Math.min(5, skillLevel), 
    wage: Math.round(CREW_ROLES_DATA[role].baseWage * (1 + (skillLevel -1) * 0.2) * (isOfficerCandidate ? 1.2 : 1)),
    status: 'healthy', loyalty: Math.floor(Math.random() * 40) + 60, experience: 0, isOfficer: false,
  };
};

export const generateTavernCrew = (portId: string, count: number): TavernCrew[] => {
  const tavernCrew: TavernCrew[] = [];
  for (let i = 0; i < count; i++) {
    const isOfficerCand = Math.random() < OFFICER_CANDIDATE_CHANCE;
    const crewMember = generateRandomCrewMember(`${portId}_tavern_${i}`, isOfficerCand);
    tavernCrew.push({
      ...crewMember,
      hireCost: Math.round(crewMember.wage * (8 + Math.random() * 7)), 
    });
  }
  return tavernCrew;
};

const getDefaultGoodsForPort = (portName: string): PortGood[] => {
    // Simple hash function to get somewhat consistent but varied goods
    let hash = 0;
    for (let i = 0; i < portName.length; i++) {
        hash = (hash << 5) - hash + portName.charCodeAt(i);
        hash |= 0; // Convert to 32bit integer
    }

    const numGoods = 3 + (Math.abs(hash) % 3); // 3 to 5 goods
    const selectedGoods: PortGood[] = [];
    const availableGoods = [...ALL_GOODS];

    for (let i = 0; i < numGoods; i++) {
        if (availableGoods.length === 0) break;
        const goodIndex = Math.abs(hash + i) % availableGoods.length;
        const good = availableGoods.splice(goodIndex, 1)[0];
        selectedGoods.push({
            ...good,
            isSelling: (Math.abs(hash + i * 2) % 2 === 0),
            isBuying: (Math.abs(hash + i * 3) % 2 !== 0),
            currentPrice: good.basePrice,
            stock: 50 + (Math.abs(hash + i * 4) % 50),
            demandFactor: 1.0 + (Math.abs(hash + i * 5) % 20) / 100,
        });
    }
     // Ensure at least one selling and one buying if possible
    if (selectedGoods.length > 1 && !selectedGoods.some(g => g.isSelling)) {
        selectedGoods[0].isSelling = true;
    }
    if (selectedGoods.length > 1 && !selectedGoods.some(g => g.isBuying)) {
        selectedGoods[selectedGoods.length -1].isBuying = true;
    }
    if (selectedGoods.length === 1) { // If only one good, make it both buy & sell for simplicity
        selectedGoods[0].isSelling = true;
        selectedGoods[0].isBuying = true;
    }
    return selectedGoods;
};


export const INITIAL_PORTS: Port[] = [
    // Europe (Existing + New)
    { 
        id: 'lisbon', name: '리스본', 
        description: '모험이 시작되는 항구. 활기찬 분위기와 다양한 기회가 넘실거린다.', 
        originalDescription: '포르투갈의 수도이자 대항해시대의 중심지. 동방으로 향하는 탐험가들의 주요 출항지이며, 다양한 문화와 상품이 교차하는 곳입니다. 왕궁에서는 새로운 항로 개척과 해외 영토 확장에 대한 관심이 높습니다.',
        goods: ALL_GOODS.slice(0, 5).map((g,i) => ({ ...g, isSelling: i % 2 === 0, isBuying: i % 2 !== 0, currentPrice: g.basePrice, stock: 50 + Math.floor(Math.random()*50), demandFactor: 1.0 + Math.random()*0.2 })),
        isDiscovered: true, x: 0, y: 0, 
        investmentLevel: 0, currentInvestment: 0, investmentRequiredForNextLevel: 1000, maxInvestmentLevel: 5, 
        specialtyGoods: ['wine', 'tools'], activeEconomicEvents: [], hasShipyard: true,
        tavern: { availableCrew: [], rumors: ["새로운 땅에 대한 소문이 들려온다."], lastRefreshedDay: 0},
        factionId: 'portuguese',
    },
    { 
        id: 'seville', name: '세비야', 
        description: '과달키비르 강변의 아름다운 항구 도시. 신대륙으로 향하는 관문이다.', 
        originalDescription: '스페인 남부의 주요 항구로, 신대륙과의 무역을 통해 번영하고 있습니다. 대성당과 알카사르 궁전이 도시의 위용을 자랑하며, 투우와 플라멩코의 열정이 넘치는 곳입니다.',
        goods: ALL_GOODS.slice(3, 8).map((g,i) => ({ ...g, isSelling: i % 2 === 0, isBuying: i % 2 !== 0, currentPrice: g.basePrice, stock: 40 + Math.floor(Math.random()*40), demandFactor: 1.1 + Math.random()*0.1 })),
        isDiscovered: true, x: -5.98, y: 3.0, 
        investmentLevel: 0, currentInvestment: 0, investmentRequiredForNextLevel: 1200, maxInvestmentLevel: 5, 
        specialtyGoods: ['silver_ore', 'wine'], activeEconomicEvents: [], hasShipyard: true,
        tavern: { availableCrew: [], rumors: ["신대륙에서 황금이 발견되었다는 이야기가 있다."], lastRefreshedDay: 0},
        factionId: 'spanish',
    },
    {
        id: 'amsterdam', name: '암스테르담',
        description: '운하와 무역으로 번성하는 북해의 중심 항구.',
        originalDescription: '네덜란드의 주요 항구 도시로, 발트해 무역과 동인도 회사 활동의 중심지입니다. 금융과 상업이 발달했으며, 다양한 국적의 상인들이 모여듭니다.',
        goods: ALL_GOODS.filter(g => ['timber', 'grain', 'rum', 'tools', 'copper_ore'].includes(g.id)).map((g,i) => ({ ...g, isSelling: i % 2 === 0, isBuying: i % 2 !== 0, currentPrice: g.basePrice, stock: 60 + Math.floor(Math.random()*60), demandFactor: 1.0 + Math.random()*0.3 })),
        isDiscovered: true, x: -10, y: 20, // Changed isDiscovered to true
        investmentLevel: 0, currentInvestment: 0, investmentRequiredForNextLevel: 1500, maxInvestmentLevel: 5,
        specialtyGoods: ['timber', 'grain'], activeEconomicEvents: [], hasShipyard: true,
        tavern: { availableCrew: [], rumors: ["북해에는 아직 발견되지 않은 어장이 많다고 한다."], lastRefreshedDay: 0},
        factionId: 'dutch',
    },
    {
        id: 'marseille', name: '마르세유',
        description: '지중해 무역의 오랜 역사를 간직한 프랑스 남부의 항구.',
        originalDescription: '프랑스에서 가장 오래된 도시이자 지중해의 주요 항구입니다. 레반트 및 북아프리카와의 교역이 활발하며, 다양한 문화가 공존합니다.',
        goods: ALL_GOODS.filter(g => ['wine', 'silk', 'spices', 'ivory', 'dates'].includes(g.id)).map((g,i) => ({ ...g, isSelling: i % 2 === 0, isBuying: i % 2 !== 0, currentPrice: g.basePrice, stock: 45 + Math.floor(Math.random()*40), demandFactor: 1.1 + Math.random()*0.2 })),
        isDiscovered: false, x: 5, y: 15,
        investmentLevel: 0, currentInvestment: 0, investmentRequiredForNextLevel: 1300, maxInvestmentLevel: 5,
        specialtyGoods: ['wine', 'silk'], activeEconomicEvents: [], hasShipyard: true,
        tavern: { availableCrew: [], rumors: ["지중해 어딘가에 고대 유적이 숨겨져 있다는 전설이 있다."], lastRefreshedDay: 0},
        factionId: 'english', // Placeholder, ideally French faction if added
    },
    {
        id: 'genoa', name: '제노바',
        description: '강력한 해상 공화국의 역사를 지닌 이탈리아의 항구 도시.',
        originalDescription: '이탈리아 북서부의 주요 항구로, 과거 해상 공화국으로서 지중해 무역을 주름잡았습니다. 금융업이 발달했으며, 용병과 상인들의 활동이 활발합니다.',
        goods: ALL_GOODS.filter(g => ['silk', 'porcelain', 'gemstones', 'tools', 'wine'].includes(g.id)).map((g,i) => ({ ...g, isSelling: i % 2 === 0, isBuying: i % 2 !== 0, currentPrice: g.basePrice, stock: 50 + Math.floor(Math.random()*45), demandFactor: 1.05 + Math.random()*0.25 })),
        isDiscovered: false, x: 10, y: 12,
        investmentLevel: 0, currentInvestment: 0, investmentRequiredForNextLevel: 1400, maxInvestmentLevel: 5,
        specialtyGoods: ['silk', 'gemstones'], activeEconomicEvents: [], hasShipyard: true,
        tavern: { availableCrew: [], rumors: ["유명한 제노바 상인 가문이 비밀 무역로를 알고 있다고 한다."], lastRefreshedDay: 0},
        factionId: null, // Independent
    },
    {
        id: 'venice', name: '베네치아',
        description: '물의 도시, 동방과의 향신료 무역으로 막대한 부를 쌓은 공화국.',
        originalDescription: '아드리아해의 여왕으로 불리는 도시로, 동방 무역, 특히 향신료 무역을 통해 번영했습니다. 독특한 운하와 화려한 건축물로 유명하며, 예술과 문화의 중심지이기도 합니다.',
        goods: ALL_GOODS.filter(g => ['spices', 'glassware', 'silk', 'sugar', 'emeralds'].includes(g.id)).map((g,i) => ({ ...g, isSelling: i % 2 === 0, isBuying: i % 2 !== 0, currentPrice: g.basePrice, stock: 55 + Math.floor(Math.random()*50), demandFactor: 1.15 + Math.random()*0.15 })),
        isDiscovered: false, x: 15, y: 10,
        investmentLevel: 0, currentInvestment: 0, investmentRequiredForNextLevel: 1600, maxInvestmentLevel: 5,
        specialtyGoods: ['spices', 'glassware'], activeEconomicEvents: [], hasShipyard: true,
        tavern: { availableCrew: [], rumors: ["베네치아의 가면 축제 기간에는 특별한 거래가 이루어진다고 한다."], lastRefreshedDay: 0},
        factionId: 'ottoman', // Placeholder, ideally Venetian Republic if added
    },
    { id: 'london', name: '런던', description: '템즈 강변의 떠오르는 무역 중심지.', originalDescription: '잉글랜드의 수도로, 점차 국제 무역의 중심으로 성장하고 있습니다.', goods: getDefaultGoodsForPort('london'), isDiscovered: false, x: -15, y: 25, investmentLevel: 0, currentInvestment: 0, investmentRequiredForNextLevel: 1400, maxInvestmentLevel: 5, specialtyGoods: ['wool', 'tools'], activeEconomicEvents: [], hasShipyard: true, tavern: { availableCrew: [], rumors: ["북해 너머 새로운 항로에 대한 소문이 있습니다."], lastRefreshedDay: 0 }, factionId: 'english' },
    { id: 'hamburg', name: '함부르크', description: '북독일 한자 동맹의 주요 항구 도시.', originalDescription: '한자 동맹의 강력한 일원으로, 발트해와 북해 무역을 장악하고 있습니다.', goods: getDefaultGoodsForPort('hamburg'), isDiscovered: false, x: -5, y: 28, investmentLevel: 0, currentInvestment: 0, investmentRequiredForNextLevel: 1300, maxInvestmentLevel: 5, specialtyGoods: ['grain', 'timber'], activeEconomicEvents: [], hasShipyard: true, tavern: { availableCrew: [], rumors: ["한자 동맹 상인들은 비밀스러운 정보를 공유한다고 합니다."], lastRefreshedDay: 0 }, factionId: null },
    { id: 'constantinople', name: '콘스탄티노플', description: '동서양을 잇는 오스만 제국의 수도.', originalDescription: '과거 비잔티움 제국의 수도였으며, 현재는 오스만 술탄국의 심장부입니다. 동서양 문명의 교차로입니다.', goods: getDefaultGoodsForPort('constantinople'), isDiscovered: false, x: 30, y: 5, investmentLevel: 0, currentInvestment: 0, investmentRequiredForNextLevel: 2000, maxInvestmentLevel: 5, specialtyGoods: ['carpets', 'spices'], activeEconomicEvents: [], hasShipyard: true, tavern: { availableCrew: [], rumors: ["술탄의 궁정에서는 값비싼 보석을 찾는다는 소문이 있습니다."], lastRefreshedDay: 0 }, factionId: 'ottoman' },
    { id: 'alexandria', name: '알렉산드리아', description: '고대 도서관의 명성을 간직한 이집트의 항구.', originalDescription: '나일강 삼각주에 위치한 유서 깊은 항구로, 지중해 무역의 중요한 거점입니다.', goods: getDefaultGoodsForPort('alexandria'), isDiscovered: false, x: 32, y: -5, investmentLevel: 0, currentInvestment: 0, investmentRequiredForNextLevel: 1500, maxInvestmentLevel: 5, specialtyGoods: ['cotton', 'grain'], activeEconomicEvents: [], hasShipyard: true, tavern: { availableCrew: [], rumors: ["사막 너머에는 고대 유적이 잠들어 있다고 합니다."], lastRefreshedDay: 0 }, factionId: 'ottoman' },
    { id: 'tripoli', name: '트리폴리', description: '북아프리카 바르바리 해적의 근거지 중 하나.', originalDescription: '북아프리카 해안의 주요 도시로, 때로는 해적들의 활동 무대가 되기도 합니다.', goods: getDefaultGoodsForPort('tripoli'), isDiscovered: false, x: 20, y: -2, investmentLevel: 0, currentInvestment: 0, investmentRequiredForNextLevel: 1000, maxInvestmentLevel: 5, specialtyGoods: ['dates', 'slaves'], activeEconomicEvents: [], hasShipyard: false, tavern: { availableCrew: [], rumors: ["바르바리 해적들이 새로운 공격을 계획 중이라는 소문이 있습니다."], lastRefreshedDay: 0 }, factionId: 'pirates' },
    { id: 'algiers', name: '알제', description: '지중해의 악명 높은 해적 항구.', originalDescription: '바르바리 해적의 주요 근거지로, 유럽 상선들에게 공포의 대상입니다.', goods: getDefaultGoodsForPort('algiers'), isDiscovered: false, x: 10, y: 2, investmentLevel: 0, currentInvestment: 0, investmentRequiredForNextLevel: 1100, maxInvestmentLevel: 5, specialtyGoods: ['slaves', 'rum'], activeEconomicEvents: [], hasShipyard: true, tavern: { availableCrew: [], rumors: ["유명한 해적 선장이 이곳에 숨어있다는 소문이 있습니다."], lastRefreshedDay: 0 }, factionId: 'pirates' },
    { id: 'cape_verde', name: '카보베르데', description: '대서양 항해의 중요한 중간 기착지.', originalDescription: '아프리카 서쪽 끝에 위치한 섬들로, 대서양을 건너는 배들의 중요한 보급항입니다.', goods: getDefaultGoodsForPort('cape_verde'), isDiscovered: false, x: -25, y: -15, investmentLevel: 0, currentInvestment: 0, investmentRequiredForNextLevel: 800, maxInvestmentLevel: 5, specialtyGoods: ['salt', 'fish'], activeEconomicEvents: [], hasShipyard: false, tavern: { availableCrew: [], rumors: ["대서양 건너편에 대한 소문이 들려옵니다."], lastRefreshedDay: 0 }, factionId: 'portuguese' },
    { id: 'elmina', name: '엘미나', description: '황금 해안의 주요 교역소.', originalDescription: '서아프리카 황금 해안에 위치하며, 금, 상아, 노예 무역의 중심지입니다.', goods: getDefaultGoodsForPort('elmina'), isDiscovered: false, x: -20, y: -25, investmentLevel: 0, currentInvestment: 0, investmentRequiredForNextLevel: 1200, maxInvestmentLevel: 5, specialtyGoods: ['gold_ore', 'ivory'], activeEconomicEvents: [], hasShipyard: true, tavern: { availableCrew: [], rumors: ["내륙 깊숙한 곳에 거대한 금광이 있다는 소문이 있습니다."], lastRefreshedDay: 0 }, factionId: 'dutch' },
    { id: 'sao_tome', name: '상투메', description: '적도 부근의 설탕 생산지.', originalDescription: '아프리카 서해안 적도 부근의 섬으로, 설탕 플랜테이션 농업이 발달했습니다.', goods: getDefaultGoodsForPort('sao_tome'), isDiscovered: false, x: -10, y: -30, investmentLevel: 0, currentInvestment: 0, investmentRequiredForNextLevel: 900, maxInvestmentLevel: 5, specialtyGoods: ['sugar', 'timber'], activeEconomicEvents: [], hasShipyard: false, tavern: { availableCrew: [], rumors: ["이 섬에는 희귀한 열대 과일이 자란다고 합니다."], lastRefreshedDay: 0 }, factionId: 'portuguese' },
    { id: 'mombasa', name: '몸바사', description: '동아프리카의 향료 무역항.', originalDescription: '인도양에 면한 동아프리카의 주요 항구로, 향신료와 상아 무역이 활발합니다.', goods: getDefaultGoodsForPort('mombasa'), isDiscovered: false, x: 40, y: -35, investmentLevel: 0, currentInvestment: 0, investmentRequiredForNextLevel: 1300, maxInvestmentLevel: 5, specialtyGoods: ['ivory', 'spices'], activeEconomicEvents: [], hasShipyard: true, tavern: { availableCrew: [], rumors: ["인도양 건너편의 부유한 왕국에 대한 이야기가 전해집니다."], lastRefreshedDay: 0 }, factionId: 'ottoman' },
    { id: 'sofala', name: '소팔라', description: '전설적인 황금 산지로 향하는 관문.', originalDescription: '동남아프리카의 항구로, 내륙의 금광 지대와 연결되어 있다고 알려져 있습니다.', goods: getDefaultGoodsForPort('sofala'), isDiscovered: false, x: 35, y: -45, investmentLevel: 0, currentInvestment: 0, investmentRequiredForNextLevel: 1100, maxInvestmentLevel: 5, specialtyGoods: ['gold_ore', 'slaves'], activeEconomicEvents: [], hasShipyard: false, tavern: { availableCrew: [], rumors: ["소팔라 내륙에는  Ophir의 금이 숨겨져 있다는 전설이 있습니다."], lastRefreshedDay: 0 }, factionId: 'portuguese' },
    { id: 'aden', name: '아덴', description: '홍해와 인도양을 잇는 전략적 요충지.', originalDescription: '아라비아 반도 남단에 위치하여 홍해와 인도양 무역을 통제하는 중요한 항구입니다.', goods: getDefaultGoodsForPort('aden'), isDiscovered: false, x: 48, y: -10, investmentLevel: 0, currentInvestment: 0, investmentRequiredForNextLevel: 1400, maxInvestmentLevel: 5, specialtyGoods: ['coffee', 'incense'], activeEconomicEvents: [], hasShipyard: true, tavern: { availableCrew: [], rumors: ["동방에서 오는 값진 향신료들이 이곳을 거쳐간다고 합니다."], lastRefreshedDay: 0 }, factionId: 'ottoman' },
    { id: 'hormuz', name: '호르무즈', description: '페르시아 만의 열쇠, 부유한 무역항.', originalDescription: '페르시아 만 입구에 위치한 섬 항구로, 인도 및 동방과의 무역으로 막대한 부를 쌓았습니다.', goods: getDefaultGoodsForPort('hormuz'), isDiscovered: false, x: 58, y: 0, investmentLevel: 0, currentInvestment: 0, investmentRequiredForNextLevel: 1600, maxInvestmentLevel: 5, specialtyGoods: ['pearls', 'horses'], activeEconomicEvents: [], hasShipyard: true, tavern: { availableCrew: [], rumors: ["호르무즈의 시장에는 세상의 모든 진귀한 물건이 모인다고 합니다."], lastRefreshedDay: 0 }, factionId: 'portuguese' },
    { id: 'goa', name: '고아', description: '인도에 세워진 포르투갈의 동방 거점.', originalDescription: '인도 서해안에 위치한 포르투갈의 동방 식민지 수도로, 향신료 무역의 중심지입니다.', goods: getDefaultGoodsForPort('goa'), isDiscovered: false, x: 75, y: -15, investmentLevel: 0, currentInvestment: 0, investmentRequiredForNextLevel: 1700, maxInvestmentLevel: 5, specialtyGoods: ['spices', 'textiles'], activeEconomicEvents: [], hasShipyard: true, tavern: { availableCrew: [], rumors: ["인도의 마하라자들은 유럽인들과의 교역에 관심이 많다고 합니다."], lastRefreshedDay: 0 }, factionId: 'portuguese' },
    { id: 'calicut', name: '캘리컷', description: '향신료의 본고장, 인도의 유서 깊은 항구.', originalDescription: '인도 남부 말라바르 해안의 주요 항구로, 후추를 비롯한 각종 향신료 생산지로 유명합니다.', goods: getDefaultGoodsForPort('calicut'), isDiscovered: false, x: 78, y: -20, investmentLevel: 0, currentInvestment: 0, investmentRequiredForNextLevel: 1500, maxInvestmentLevel: 5, specialtyGoods: ['pepper', 'ginger'], activeEconomicEvents: [], hasShipyard: true, tavern: { availableCrew: [], rumors: ["캘리컷의 향신료는 금보다 비싸게 팔린다고 합니다."], lastRefreshedDay: 0 }, factionId: null },
    { id: 'malacca', name: '말라카', description: '동남아시아 해상 무역의 교차로.', originalDescription: '말레이 반도에 위치한 해협의 도시로, 동서양 향신료 무역의 핵심 중계지입니다.', goods: getDefaultGoodsForPort('malacca'), isDiscovered: false, x: 100, y: -25, investmentLevel: 0, currentInvestment: 0, investmentRequiredForNextLevel: 1800, maxInvestmentLevel: 5, specialtyGoods: ['cloves', 'nutmeg'], activeEconomicEvents: [], hasShipyard: true, tavern: { availableCrew: [], rumors: ["말라카 해협에는 해적들이 출몰한다는 소문이 있습니다."], lastRefreshedDay: 0 }, factionId: 'dutch' },
    { id: 'macau', name: '마카오', description: '중국 대륙과의 교역 창구.', originalDescription: '명나라와 포르투갈 상인들 간의 교역을 위해 개방된 항구입니다.', goods: getDefaultGoodsForPort('macau'), isDiscovered: false, x: 115, y: -5, investmentLevel: 0, currentInvestment: 0, investmentRequiredForNextLevel: 1400, maxInvestmentLevel: 5, specialtyGoods: ['silk', 'tea'], activeEconomicEvents: [], hasShipyard: true, tavern: { availableCrew: [], rumors: ["중국 황제는 외국과의 교역을 엄격히 통제한다고 합니다."], lastRefreshedDay: 0 }, factionId: 'ming' },
    { id: 'nagasaki', name: '나가사키', description: '서양과의 교역이 허용된 일본의 항구.', originalDescription: '일본 규슈에 위치하며, 제한적이지만 서양과의 무역이 이루어지는 창구입니다.', goods: getDefaultGoodsForPort('nagasaki'), isDiscovered: false, x: 130, y: 0, investmentLevel: 0, currentInvestment: 0, investmentRequiredForNextLevel: 1300, maxInvestmentLevel: 5, specialtyGoods: ['silver_ore', 'porcelain'], activeEconomicEvents: [], hasShipyard: true, tavern: { availableCrew: [], rumors: ["일본의 다이묘들은 새로운 무기에 관심이 많다고 합니다."], lastRefreshedDay: 0 }, factionId: 'japan' },
    { 
        id: 'busan', name: '부산', 
        description: '조선 남동쪽의 주요 항구. 일본과의 교역 관문이다.', 
        originalDescription: '조선 왕조의 남동쪽 끝에 위치한 주요 항구 도시입니다. 예로부터 일본과의 교역이 활발했으며, 해산물과 도자기가 유명합니다. 전략적으로도 중요한 위치를 차지합니다.',
        goods: ALL_GOODS.filter(g => ['fish', 'porcelain', 'rice', 'salt', 'paper'].includes(g.id)).map((g,i) => ({ ...g, isSelling: i % 2 !== 0, isBuying: i % 2 === 0, currentPrice: g.basePrice, stock: 50 + Math.floor(Math.random()*40), demandFactor: 1.05 + Math.random()*0.15 })),
        isDiscovered: false, x: 129.07, y: 8, // Approximate, relative to Lisbon
        investmentLevel: 0, currentInvestment: 0, investmentRequiredForNextLevel: 1100, maxInvestmentLevel: 5, 
        specialtyGoods: ['fish', 'porcelain'], activeEconomicEvents: [], hasShipyard: true,
        tavern: { availableCrew: [], rumors: ["왜구의 출몰이 잦다는 소문이 있습니다."], lastRefreshedDay: 0},
        factionId: 'joseon',
    },
    { 
        id: 'hanyang', name: '한양', 
        description: '조선 왕조의 수도. 정치와 문화의 중심지이다.', 
        originalDescription: '조선 왕조의 수도로, 한강 유역에 자리잡고 있습니다. 경복궁을 비롯한 궁궐과 종묘사직이 있으며, 국가의 모든 중요한 결정이 이루어지는 곳입니다. 내륙에 있지만, 강을 통해 서해와 연결됩니다.',
        goods: ALL_GOODS.filter(g => ['ginseng', 'silk', 'rice', 'paper', 'tools'].includes(g.id)).map((g,i) => ({ ...g, isSelling: i % 2 === 0, isBuying: i % 2 !== 0, currentPrice: g.basePrice, stock: 60 + Math.floor(Math.random()*50), demandFactor: 1.1 + Math.random()*0.1 })),
        isDiscovered: false, x: 126.97, y: 12, // Approximate, relative to Lisbon
        investmentLevel: 0, currentInvestment: 0, investmentRequiredForNextLevel: 1500, maxInvestmentLevel: 5, 
        specialtyGoods: ['ginseng', 'paper'], activeEconomicEvents: [], hasShipyard: true, // Capital city might have one
        tavern: { availableCrew: [], rumors: ["왕실에서는 진귀한 물품을 찾고 있다는 소문이 있습니다."], lastRefreshedDay: 0},
        factionId: 'joseon',
    },
    { id: 'santo_domingo', name: '산토도밍고', description: '신대륙 최초의 유럽인 도시.', originalDescription: '히스파니올라 섬에 세워진 신대륙 최초의 스페인 식민 도시입니다.', goods: getDefaultGoodsForPort('santo_domingo'), isDiscovered: false, x: -70, y: 18, investmentLevel: 0, currentInvestment: 0, investmentRequiredForNextLevel: 1000, maxInvestmentLevel: 5, specialtyGoods: ['sugar', 'tobacco'], activeEconomicEvents: [], hasShipyard: true, tavern: { availableCrew: [], rumors: ["카리브해에는 아직 발견되지 않은 섬들이 많다고 합니다."], lastRefreshedDay: 0 }, factionId: 'spanish' },
    { id: 'havana', name: '아바나', description: '카리브해의 보석, 스페인 함대의 귀항지.', originalDescription: '쿠바 섬에 위치한 전략적 항구로, 신대륙에서 본국으로 향하는 스페인 보물선단의 주요 기항지입니다.', goods: getDefaultGoodsForPort('havana'), isDiscovered: false, x: -82, y: 23, investmentLevel: 0, currentInvestment: 0, investmentRequiredForNextLevel: 1200, maxInvestmentLevel: 5, specialtyGoods: ['cigars', 'rum'], activeEconomicEvents: [], hasShipyard: true, tavern: { availableCrew: [], rumors: ["해적들이 스페인 보물선을 노리고 있다는 소문이 자자합니다."], lastRefreshedDay: 0 }, factionId: 'spanish' },
    { id: 'cartagena_indias', name: '카르타헤나', description: '신대륙의 부가 모이는 견고한 요새 항구.', originalDescription: '남아메리카 북부 해안에 위치한 스페인의 주요 항구 도시로, 금과 에메랄드가 유럽으로 보내지는 통로입니다. 강력한 요새로 유명합니다.', goods: getDefaultGoodsForPort('cartagena_indias'), isDiscovered: false, x: -75, y: 10, investmentLevel: 0, currentInvestment: 0, investmentRequiredForNextLevel: 1400, maxInvestmentLevel: 5, specialtyGoods: ['emeralds', 'gold_ore'], activeEconomicEvents: [], hasShipyard: true, tavern: { availableCrew: [], rumors: ["카르타헤나에는 막대한 양의 보물이 숨겨져 있다는 소문이 있습니다."], lastRefreshedDay: 0 }, factionId: 'spanish' },
    { id: 'reykjavik', name: '레이캬비크', description: '북대서양의 외딴 섬, 아이슬란드의 항구.', originalDescription: '북극권에 가까운 아이슬란드에 위치한 항구. 어업이 주 산업이며, 유럽 본토와는 멀리 떨어져 있습니다.', goods: getDefaultGoodsForPort('reykjavik'), isDiscovered: false, x: -22, y: 64, investmentLevel: 0, currentInvestment: 0, investmentRequiredForNextLevel: 700, maxInvestmentLevel: 5, specialtyGoods: ['fish', 'wool'], activeEconomicEvents: [], hasShipyard: false, tavern: { availableCrew: [], rumors: ["바다 괴물에 대한 이야기가 들려옵니다."], lastRefreshedDay: 0 }, factionId: null },
    { id: 'archangelsk', name: '아르항겔스크', description: '백해로 통하는 러시아의 북방 무역항.', originalDescription: '북극해에 면한 러시아의 항구로, 여름에만 해상 교역이 가능합니다. 모피와 목재가 주요 수출품입니다.', goods: getDefaultGoodsForPort('archangelsk'), isDiscovered: false, x: 40, y: 64, investmentLevel: 0, currentInvestment: 0, investmentRequiredForNextLevel: 900, maxInvestmentLevel: 5, specialtyGoods: ['furs', 'timber'], activeEconomicEvents: [], hasShipyard: false, tavern: { availableCrew: [], rumors: ["겨울에는 항구가 얼어붙는다고 합니다."], lastRefreshedDay: 0 }, factionId: null },
    { 
        id: 'sydney_cove', 
        name: '시드니 코브', 
        description: '머나먼 남쪽 대륙에 새로 발견된 작은 정착지.', 
        originalDescription: "최근에야 알려진 남쪽의 거대한 대륙, '뉴 홀랜드'에 세워진 초기 정착지입니다. 모든 것이 새롭고 미지의 땅입니다.", 
        goods: getDefaultGoodsForPort('sydney_cove'), 
        isDiscovered: false, 
        x: 151, y: -33, 
        investmentLevel: 0, currentInvestment: 0, investmentRequiredForNextLevel: 500, maxInvestmentLevel: 5, 
        specialtyGoods: ['wool', 'unknown_mineral'], 
        activeEconomicEvents: [], 
        hasShipyard: false, 
        tavern: { availableCrew: [], rumors: ["이 땅에는 기묘한 동물들이 산다고 합니다."], lastRefreshedDay: 0 }, 
        factionId: 'english' 
    },
];


export const MIN_CREW_FOR_SAILING = 5;

const initialPlayerShipBase = ALL_SHIP_TYPES['starter_caravel'];
export const INITIAL_GAME_STATE: GameState = {
  playerShip: {
    shipType: 'starter_caravel', name: '모험호', cargo: [],
    upgrades: { hull: 0, cargo: 0, cannons: 0, speed: 0, maneuverability: 0, discovery: 0, crewQuarters: 0 },
    crewMembers: [], 
    officers: Array(initialPlayerShipBase.officerSlots).fill(null),
    food: initialPlayerShipBase.baseMaxFood, gold: 1000, reputation: 0,
    factionReputations: {}, 
    currentHull: initialPlayerShipBase.baseMaxHull, morale: 80, rationsSetting: 'Normal',
    customData: {},
  },
  ports: INITIAL_PORTS, currentPortId: 'lisbon', logMessages: [], gameTime: 0,
  isLoading: false, isLoadingMessage: '', gameOverMessage: null, victoryMessage: null,
  targetGold: 100000, targetDiscoveries: INITIAL_PORTS.length,
  isCombatActive: false, combatLog: [], pirateShip: null,
  allFactions: ALL_FACTIONS,
  delegatedCombatOutcomeForModal: null,
};

export const ensureMinCrew = (currentCrew: CrewMember[], maxShipCrew: number): CrewMember[] => {
  const newCrew = [...currentCrew];
  let neededToReachMin = MIN_CREW_FOR_SAILING - newCrew.length;
  
  if (neededToReachMin > 0) {
    const canAdd = Math.min(neededToReachMin, maxShipCrew - newCrew.length);
    for (let i = 0; i < canAdd; i++) {
      newCrew.push(generateRandomCrewMember(`min_fill_${i}`, Math.random() < OFFICER_CANDIDATE_CHANCE));
    }
  }
  while (newCrew.length < MIN_CREW_FOR_SAILING && newCrew.length < maxShipCrew) {
     newCrew.push(generateRandomCrewMember(`ensure_fill_${newCrew.length}`, Math.random() < OFFICER_CANDIDATE_CHANCE));
  }
  return newCrew.slice(0, maxShipCrew); 
};


export const FOOD_COST_PER_UNIT = 2;
export const FOOD_CONSUMPTION_PER_CREW_PER_DAY = 0.2;
export const MAX_PORT_INVESTMENT_LEVEL = 10;
export const BASE_INVESTMENT_COST_PER_LEVEL = 1000;
export const INVESTMENT_STOCK_INCREASE_PER_LEVEL_SPECIALTY = 10;
export const INVESTMENT_STOCK_INCREASE_PER_LEVEL_OTHER = 5;
export const REPUTATION_TIERS: Record<number, string> = { [-50]: "악명 높은", [-20]: "수상한", 0: "중립적인", 21: "평판 좋은", 51: "저명한" };
export const INVESTMENT_REPUTATION_THRESHOLD = 5000;
export const INVESTMENT_MAX_REPUTATION_PER_PORT = 10;
export const DISCOVERY_REPUTATION_GAIN = 5;
export const TRADE_VALUE_REPUTATION_THRESHOLD = 1000;
export const TRADE_REPUTATION_GAIN = 0.5;
export const MIN_REPUTATION = -100;
export const MAX_REPUTATION = 100;
export const MIN_CREW_FOR_SCURVY_EVENT = 5;
export const ECONOMIC_EVENT_CHANCE = 0.1;
export const ECONOMIC_EVENT_DURATION_MIN = 10;
export const ECONOMIC_EVENT_DURATION_MAX = 30;
export const SHIPYARD_REPAIR_COST_PER_HULL_POINT = 3;
export const MORALE_TIERS: Record<number, string> = { 0: "불만 가득", 30: "저조함", 50: "보통", 70: "양호함", 90: "의기양양" };
export const MAX_MORALE = 100;
export const MIN_MORALE = 0;
export const MORALE_GAIN_REST = 10;
export const MORALE_LOSS_COMBAT_DEFEAT = -20;
export const MORALE_GAIN_COMBAT_VICTORY = 15;
export const MORALE_LOSS_PIRATE_LOOTED = -15;
export const MORALE_LOSS_CREW_DEATH = -5; 
export const PIRATE_ENCOUNTER_CHANCE_BASE = 0.03;
export const COMBAT_CANNON_STRENGTH_FACTOR = 1.5;
export const COMBAT_MORALE_STRENGTH_BONUS_HIGH = 1.1;
export const COMBAT_MORALE_STRENGTH_PENALTY_LOW = 0.9;
export const DISTANCE_FROM_LISBON_PIRATE_STRENGTH_MODIFIER = 0.003;
export const INITIAL_PIRATE_GRACE_DISTANCE = 30;
export const INITIAL_PIRATE_GRACE_STRENGTH_FACTOR = 0.5;
export const FLEE_SUCCESS_BASE_CHANCE = 0.5;
export const LONG_VOYAGE_DAYS_THRESHOLD = 15;
export const MORALE_LOSS_LONG_VOYAGE = 1;
export const COMBAT_CANNON_ACCURACY = 0.7;
export const COMBAT_CANNON_DAMAGE_MIN_FACTOR = 0.8;
export const COMBAT_CANNON_DAMAGE_MAX_FACTOR = 1.2;
export const PIRATE_NAME_ADJECTIVES = ["무자비한", "교활한", "붉은", "검은", "바다의"];
export const PIRATE_SHIP_TYPES = ["슬루프", "브리간틴", "코르벳"];
export const PIRATE_TACTICS_TYPES: ('aggressive' | 'standard' | 'defensive')[] = ['aggressive', 'standard', 'defensive'];
export const PIRATE_LOOT_GOLD_PER_STRENGTH = 0.5;
export const PIRATE_LOOT_GOOD_CHANCE_PER_STRENGTH = 0.01;
export const PIRATE_LOOT_MAX_GOOD_TYPES = 3;
export const PIRATE_LOOT_MAX_QUANTITY_PER_GOOD_TYPE = 10;
export const MIN_CREW_FOR_BOARDING = 10;
export const BOARDING_SUCCESS_BASE_CHANCE = 0.4;
export const BOARDING_CREW_ADVANTAGE_FACTOR = 0.02;
export const BOARDING_MORALE_ADVANTAGE_FACTOR = 0.005;
export const BOARDING_MANEUVER_ADVANTAGE_FACTOR = 0.01;
export const BOARDING_PLAYER_CREW_LOSS_ON_FAILURE_MIN = 1;
export const BOARDING_PLAYER_CREW_LOSS_ON_FAILURE_MAX = 3;
export const BOARDING_PIRATE_CREW_LOSS_ON_SUCCESS_MIN = 2;
export const BOARDING_PIRATE_CREW_LOSS_ON_SUCCESS_MAX = 5;
export const MORALE_GAIN_BOARDING_SUCCESS = 10;
export const MORALE_LOSS_BOARDING_FAILURE = -10;
export const BOARDING_VICTORY_GOLD_BONUS_MULTIPLIER = 1.5;
export const BOARDING_VICTORY_LOOT_CHANCE_MULTIPLIER = 1.5;
export const BOARDING_DIRECT_DAMAGE_ON_FAILURE_FACTOR_MIN = 0.05;
export const BOARDING_DIRECT_DAMAGE_ON_FAILURE_FACTOR_MAX = 0.15;
export const TAVERN_REFRESH_DAYS = 7;
export const MAX_CREW_IN_TAVERN = 5;
export const FACTION_TRADE_VALUE_REPUTATION_THRESHOLD = 1000;
export const FACTION_TRADE_REPUTATION_GAIN = 0.2;
export const FACTION_INVESTMENT_REPUTATION_GAIN_PER_1000G = 0.1;
export const CRITICAL_HIT_CHANCE_BASE = 0.1;
export const CRITICAL_HIT_DAMAGE_MULTIPLIER = 1.5;
export const MORALE_CRIT_CHANCE_BONUS_HIGH = 0.05;
export const MORALE_CRIT_CHANCE_PENALTY_LOW = -0.05;
export const FUMBLE_CHANCE_BASE = 0.05;
export const FUMBLE_SELF_DAMAGE = 2;
export const MORALE_FUMBLE_CHANCE_BONUS_LOW = 0.05;
export const MORALE_FUMBLE_CHANCE_PENALTY_HIGH = -0.03;
export const EXPLORE_NEARBY_DURATION_MIN = 2;
export const EXPLORE_NEARBY_DURATION_MAX = 4;
export const EXPLORE_NEARBY_GOLD_REWARD_MIN = 50;
export const EXPLORE_NEARBY_GOLD_REWARD_MAX = 200;
export const EXPLORE_NEARBY_PIRATE_ENCOUNTER_CHANCE = 0.15;
export const EXPLORE_NEARBY_PIRATE_STRENGTH_MODIFIER = 0.4;
export const EXPLORE_NEARBY_DISCOVERY_CHANCE = 0.20;
export const EXPLORE_NEARBY_MORALE_CHANGE_SUCCESS = 5;
export const EXPLORE_NEARBY_MORALE_CHANGE_FAIL = -2;
export const EXPLORE_NEARBY_REPUTATION_GAIN_MINOR_DISCOVERY = 0.5;
export const EXPLORE_NEARBY_TREASURE_CHANCE = 0.25; 

// const sevillePortIndex = INITIAL_PORTS.findIndex(p => p.id === 'seville');
// if (sevillePortIndex !== -1) {
//     INITIAL_PORTS[sevillePortIndex].isDiscovered = true;
// }
// The above is redundant as Seville is already set to isDiscovered: true in its definition.

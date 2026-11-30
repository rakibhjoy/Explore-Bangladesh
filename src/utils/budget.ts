export interface BudgetInput {
  people: number;
  days: number;
  transportType: 'bus' | 'train' | 'air' | 'launch' | 'private_car';
  accommodationType: 'budget' | 'midrange' | 'resort' | 'luxury';
  foodStyle: 'local' | 'standard' | 'premium';
  activitiesPerDayBdt: number;
  miscBdt: number;
}

export interface BudgetBreakdown {
  transport: number;
  accommodation: number;
  food: number;
  activities: number;
  misc: number;
  total: number;
  perPerson: number;
}

const TRANSPORT_PER_PERSON_ROUNDTRIP: Record<BudgetInput['transportType'], number> = {
  bus: 1800,
  train: 1400,
  launch: 2200,
  air: 9500,
  private_car: 4500,
};

const ACCOMMODATION_PER_ROOM_NIGHT: Record<BudgetInput['accommodationType'], number> = {
  budget: 1800,
  midrange: 4200,
  resort: 8500,
  luxury: 15000,
};

const FOOD_PER_PERSON_DAY: Record<BudgetInput['foodStyle'], number> = {
  local: 550,
  standard: 1100,
  premium: 2400,
};

export function calculateTravelBudget(input: BudgetInput): BudgetBreakdown {
  const people = Math.max(1, input.people);
  const days = Math.max(1, input.days);
  const nights = Math.max(1, days - 1);
  const rooms = Math.ceil(people / 2);

  const transport =
    input.transportType === 'private_car'
      ? Math.ceil(people / 4) * 12000 + days * 2000
      : people * TRANSPORT_PER_PERSON_ROUNDTRIP[input.transportType];

  const accommodation = rooms * nights * ACCOMMODATION_PER_ROOM_NIGHT[input.accommodationType];
  const food = people * days * FOOD_PER_PERSON_DAY[input.foodStyle];
  const activities = people * days * Math.max(0, input.activitiesPerDayBdt);
  const misc = Math.max(0, input.miscBdt);

  const total = transport + accommodation + food + activities + misc;
  const perPerson = Math.round(total / people);

  return {
    transport,
    accommodation,
    food,
    activities,
    misc,
    total,
    perPerson,
  };
}

export function formatBdt(amount: number): string {
  return `৳${amount.toLocaleString('en-BD')}`;
}


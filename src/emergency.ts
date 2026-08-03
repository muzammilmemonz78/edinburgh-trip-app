export interface EmergencyContact {
  id: string;
  label: string;
  number: string;
  description: string;
  emoji: string;
}

export interface AccommodationInfo {
  id: string;
  name: string;
  address: string;
  postcode: string;
  lat: number;
  lng: number;
  dates: string;
  checkIn: string;
  notes: string;
}

export interface FuelStation {
  id: string;
  name: string;
  location: string;
  lat: number;
  lng: number;
  onRoute: string;
}

export const EMERGENCY_CONTACTS: EmergencyContact[] = [
  { id: 'e-999', label: 'Emergency (Police/Fire/Ambulance)', number: '999', description: 'UK emergency services', emoji: '🚨' },
  { id: 'e-101', label: 'Police (non-emergency)', number: '101', description: 'Non-urgent police matters', emoji: '👮' },
  { id: 'e-111', label: 'NHS 24 (medical advice)', number: '111', description: 'Non-emergency medical helpline', emoji: '🏥' },
  { id: 'e-aa', label: 'AA Breakdown', number: '0800 887 766', description: 'Roadside assistance (if AA member)', emoji: '🚗' },
  { id: 'e-rac', label: 'RAC Breakdown', number: '0330 159 1111', description: 'Roadside assistance (if RAC member)', emoji: '🔧' },
  { id: 'e-coastguard', label: 'Coastguard', number: '999', description: 'Sea/cliff emergencies. Ask for Coastguard.', emoji: '⚓' },
  { id: 'e-mountain', label: 'Mountain Rescue', number: '999', description: 'Ask for Police, then Mountain Rescue', emoji: '⛰️' },
];

export const ACCOMMODATIONS: AccommodationInfo[] = [
  {
    id: 'acc-edinburgh',
    name: 'Airbnb Edinburgh',
    address: 'Flat 6, 6/20 Drummond Street, Edinburgh',
    postcode: 'EH8 9TU',
    lat: 55.9557,
    lng: -3.1882,
    dates: '6-8 Aug 2026',
    checkIn: '15:00',
    notes: 'Old Town. 5 min walk to Royal Mile. Near Waverley station.',
  },
  {
    id: 'acc-tomatin',
    name: 'Airbnb Tomatin',
    address: 'Nurin Cottage, Melfort Estate, Old Mill Road, Tomatin',
    postcode: 'IV13 7YW',
    lat: 57.3540,
    lng: -4.0150,
    dates: '8-10 Aug 2026',
    checkIn: '~19:00 (Day 3 arrival)',
    notes: 'Highland cottage. 15 min south of Inverness. Quiet area, limited mobile signal.',
  },
];

export const FUEL_STATIONS: FuelStation[] = [
  { id: 'f-edinburgh', name: 'Shell Edinburgh (Picardy Place)', location: 'Edinburgh city centre', lat: 55.9560, lng: -3.1830, onRoute: 'Day 3 departure' },
  { id: 'f-tyndrum', name: 'Green Welly Stop', location: 'Tyndrum, A82', lat: 56.4340, lng: -4.7130, onRoute: 'Day 3 (Edinburgh to Inverness)' },
  { id: 'f-fort-william', name: 'Morrisons Fort William', location: 'Fort William', lat: 56.8200, lng: -5.1050, onRoute: 'Day 3 lunch stop' },
  { id: 'f-inverness', name: 'Tesco Inverness', location: 'Inverness Retail Park', lat: 57.4680, lng: -4.2350, onRoute: 'Day 3 arrival / Day 4 departure' },
  { id: 'f-kyle', name: 'Fuel Stop Kyle of Lochalsh', location: 'Kyle of Lochalsh (before Skye)', lat: 57.2790, lng: -5.7130, onRoute: 'Day 4 (Skye day trip)' },
  { id: 'f-portree', name: 'Portree Fuel', location: 'Portree, Isle of Skye', lat: 57.4120, lng: -6.1920, onRoute: 'Day 4 (Skye, if needed)' },
  { id: 'f-bruar', name: 'House of Bruar (nearby)', location: 'Blair Atholl, A9', lat: 56.7650, lng: -3.8760, onRoute: 'Day 5 (Inverness to Glasgow)' },
];

export const HIGHLAND_TIPS = [
  'Drive on the LEFT. Repeat: LEFT.',
  'Single-track roads: pull into passing places to let oncoming traffic through. Never park in a passing place.',
  'Do not stop on narrow roads for photos. Use designated laybys only.',
  'Mobile signal is unreliable between Fort William and Skye. Download offline maps before departure.',
  'Fuel up before leaving Inverness on Day 4. Next reliable fuel is Portree (60+ miles).',
  'Midges are brutal near water in summer. Head nets and Smidge spray recommended.',
  'Weather changes fast. A sunny morning can become rain/fog within an hour at altitude.',
  'Carry water, warm layers, and a waterproof at all times in the Highlands.',
  'If visibility drops or wind is dangerous, do NOT attempt exposed walks (Storr, Quiraing).',
  'Emergency Mountain Rescue: call 999, ask for Police, then Mountain Rescue.',
  'Scottish midges are worst at dawn and dusk, near still water, and in sheltered spots.',
  'Speed limit on single-track roads: effectively 30-40mph. Do not rush.',
];

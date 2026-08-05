export type BookingType = 'Flight' | 'Accommodation' | 'Activity' | 'Transport';

export interface Booking {
  id: string;
  type: BookingType;
  title: string;
  date: string;
  time?: string;
  confirmationNumber?: string;
  provider?: string;
  address?: string;
  lat?: number;
  lng?: number;
  notes?: string;
  ticketUrl?: string;
  documentUrl?: string; // Link to PDF/PNG of booking confirmation
}

export const BOOKINGS: Booking[] = [
  // Flights
  {
    id: 'b-flight-av',
    type: 'Flight',
    title: 'Adwait + Vaidehi to Edinburgh',
    date: '6 Aug 2026',
    time: '07:30',
    provider: 'TBC',
    address: 'Edinburgh Airport (EDI)',
    lat: 55.9501,
    lng: -3.3725,
    notes: 'Landing 07:30. Take Airlink 100 or tram to city.',
  },
  {
    id: 'b-flight-ms',
    type: 'Flight',
    title: 'Muz + Sej train to Edinburgh',
    date: '6 Aug 2026',
    time: '10:30',
    provider: 'LNER',
    address: 'Edinburgh Waverley Station',
    lat: 55.9521,
    lng: -3.1890,
    notes: 'Arriving Waverley 10:30.',
  },
  {
    id: 'b-flight-return',
    type: 'Flight',
    title: 'Everyone departs Glasgow',
    date: '10 Aug 2026',
    time: 'Post 17:00',
    provider: 'TBC',
    address: 'Glasgow Airport (GLA)',
    lat: 55.8642,
    lng: -4.4316,
    notes: 'All flights post 17:00. Return car first.',
  },
  // Accommodation
  {
    id: 'b-acc-edinburgh',
    type: 'Accommodation',
    title: 'Edinburgh Airbnb',
    date: '6-8 Aug 2026',
    address: '6/20 Drummond Street, Edinburgh',
    lat: 55.9557,
    lng: -3.1882,
    notes: 'Check-in 15:00. Old Town location.',
  },
  {
    id: 'b-acc-highlands',
    type: 'Accommodation',
    title: 'Nurin Cottage, Melfort Estate',
    date: '8-10 Aug 2026',
    address: 'Old Mill Road, Tomatin, IV13 7YW',
    lat: 57.3540,
    lng: -4.0150,
    notes: 'Highland base. Near Inverness. Check-in ~19:00 on 8 Aug.',
  },
  // Activities
  {
    id: 'b-act-citytours',
    type: 'Activity',
    title: 'CityTours Event (Surprise!)',
    date: '6 Aug 2026',
    time: '15:15 - 18:15',
    provider: 'CityTours Edinburgh',
    notes: 'Group surprise activity. Details kept secret. Just show up!',
  },
  {
    id: 'b-act-marykings',
    type: 'Activity',
    title: "Mary King's Close",
    date: '6 Aug 2026',
    time: '13:00',
    provider: 'The Real Mary Kings Close',
    address: "2 Warriston's Cl, Edinburgh EH1 1PG",
    lat: 55.9498,
    lng: -3.1903,
    ticketUrl: 'https://www.realmarykingsclose.com/',
    notes: 'Underground tour. 1 hr. Book in advance.',
    documentUrl: '', // REPLACE with Google Drive link to Tickets_The Real Mary Kings Close PDF
  },
  {
    id: 'b-act-castle',
    type: 'Activity',
    title: 'Edinburgh Castle',
    date: '7 Aug 2026',
    time: '09:30',
    provider: 'Historic Environment Scotland',
    address: 'Castlehill, Edinburgh EH1 2NG',
    lat: 55.9486,
    lng: -3.1999,
    ticketUrl: 'https://www.edinburghcastle.scot/',
    notes: 'Timed entry. 2 hrs. Start from top, work down.',
  },
  {
    id: 'b-act-batsu',
    type: 'Activity',
    title: 'BATSU!',
    date: '6 Aug 2026',
    time: '22:45',
    provider: 'BATSU Edinburgh',
    ticketUrl: 'https://www.batsushow.com/',
    notes: 'Japanese game show experience. ~75 min.',
    documentUrl: '', // REPLACE with Google Drive link to Batsu Ticket PDF
  },
  {
    id: 'b-act-ghost',
    type: 'Activity',
    title: 'City of the Dead Ghost Tour',
    date: '7 Aug 2026',
    time: '20:30',
    provider: 'City of the Dead Tours',
    address: 'Old Town, Edinburgh',
    lat: 55.9490,
    lng: -3.1880,
    ticketUrl: 'https://www.cityofthedeadtours.com/',
    notes: 'Greyfriars Kirkyard underground tour. ~75 min. Bring jacket, it is cold.',
    documentUrl: '', // REPLACE with Google Drive link to Tickets_CityOfTheDead PDF
  },
  // Transport
  {
    id: 'b-act-monk',
    type: 'Activity',
    title: 'Monk Underground Show',
    date: '7 Aug 2026',
    time: '22:15',
    provider: 'Edinburgh Fringe',
    address: 'Edinburgh Fringe venue (TBC)',
    notes: 'Late-night underground performance. Check EdFringe app for exact venue.',
    documentUrl: '', // REPLACE with Google Drive link to Monk Underground Show Tickets PDF
  },
  {
    id: 'b-transport-pickup',
    type: 'Transport',
    title: 'Car Rental Pickup (Arnold Clark)',
    date: '8 Aug 2026',
    time: '08:00',
    provider: 'Arnold Clark Car & Van Rental',
    address: 'Eastfield Road, Newbridge, Edinburgh EH28 8LS',
    lat: 55.9370,
    lng: -3.3940,
    confirmationNumber: '0131 333 0124',
    notes: 'TRAM: Take tram to Ingliston Park and Ride (NOT the airport). Pay only £2.20, NOT £7.90! Call 0131 333 0347 from tram stop, shuttle collects you. | WALK from Park&Ride: through car park, left exit, cross Eastfield Road at lights, 30m up road, next to PremiAir. | HOURS: Mon-Fri 07:00-19:00, Sat-Sun 07:30-17:30. | PAYMENT: Physical credit/debit card ONLY. No Revolut, Wise, Apple Pay, Google Wallet. | DOCS: Physical driving licence + passport/ID + UK proof of address (2 bills or 1 bill + photo ID, issued last 3 months). No digital licences accepted.',
  },
  {
    id: 'b-transport-return',
    type: 'Transport',
    title: 'Car Rental Return (Arnold Clark Glasgow)',
    date: '10 Aug 2026',
    time: '~15:00',
    provider: 'Arnold Clark',
    address: '16-30 Murray St, Paisley PA3 1QW',
    lat: 55.8530,
    lng: -4.4260,
    confirmationNumber: '0141 847 8602',
    notes: 'Shuttle bus to Glasgow Airport terminal. Allow 20-30 min for vehicle check-in + shuttle. HOURS: Mon-Fri 08:00-17:30, Sat-Sun 08:00-17:00.',
  },
];

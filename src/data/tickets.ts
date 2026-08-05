export interface Ticket {
  id: string;
  title: string;
  date: string;
  time?: string;
  emoji: string;
  /** 'image' for PNG/JPEG viewable inline, 'pdf' for PDF opened externally */
  fileType: 'image' | 'pdf';
  /** require() asset reference - set at runtime in TicketsScreen */
  assetKey: string;
  notes?: string;
}

export const TICKETS: Ticket[] = [
  {
    id: 'tkt-batsu',
    title: 'BATSU!',
    date: 'Thu 6 Aug',
    time: '22:45',
    emoji: '🎭',
    fileType: 'image',
    assetKey: 'batsu',
    notes: 'Japanese game show. 75 min.',
  },
  {
    id: 'tkt-marykings',
    title: "Mary King's Close",
    date: 'Thu 6 Aug',
    time: '13:00',
    emoji: '🏚️',
    fileType: 'image',
    assetKey: 'marykings',
    notes: 'Underground tour. 1 hr.',
  },
  {
    id: 'tkt-ghost',
    title: 'City of the Dead Ghost Tour',
    date: 'Fri 7 Aug',
    time: '20:30',
    emoji: '👻',
    fileType: 'pdf',
    assetKey: 'ghost',
    notes: 'Greyfriars Kirkyard. ~75 min.',
  },
  {
    id: 'tkt-monk',
    title: 'Monk Underground Show',
    date: 'Fri 7 Aug',
    time: '22:15',
    emoji: '🎪',
    fileType: 'image',
    assetKey: 'monk',
    notes: 'Late-night Fringe performance.',
  },
  {
    id: 'tkt-castle',
    title: 'Edinburgh Castle',
    date: 'Fri 7 Aug',
    time: '09:30',
    emoji: '🏰',
    fileType: 'image',
    assetKey: 'castle',
    notes: 'Timed entry. 2 hrs. Ticket not yet added.',
  },
  {
    id: 'tkt-walking',
    title: 'Walking Tour',
    date: 'Thu 6 Aug',
    emoji: '🚶',
    fileType: 'image',
    assetKey: 'walking',
    notes: 'Free/tip-based tour. Ticket not yet added.',
  },
];

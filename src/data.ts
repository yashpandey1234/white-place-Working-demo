export type Venue = {
  id: string;
  name: string;
  shortName: string;
  image: string;
  seats: string;
  floating: string;
  description: string;
  facilities: string[];
  price: number;
};

export type Package = {
  id: string;
  name: string;
  eyebrow: string;
  description: string;
  price: number;
  featured?: boolean;
  inclusions: string[];
};

export type EnquiryStatus = 'New' | 'Contacted' | 'Visit Scheduled' | 'Quotation Sent' | 'Negotiation' | 'Confirmed' | 'Completed';

export type Enquiry = {
  id: string;
  name: string;
  phone: string;
  email: string;
  event: string;
  date: string;
  venue: string;
  guests: number;
  budget: string;
  score: number;
  status: EnquiryStatus;
  source: string;
  note?: string;
};

export type Booking = {
  id: string;
  venue: string;
  date: string;
  slot: 'Morning' | 'Evening' | 'Full day';
  customer: string;
  status: 'Requested' | 'Tentative' | 'Confirmed' | 'Completed' | 'Cancelled';
  amount: number;
  advance: number;
};

export type Visit = {
  id: string;
  name: string;
  date: string;
  time: string;
  venue: string;
  status: 'Requested' | 'Confirmed' | 'Completed';
};

export type Offer = {
  id: string;
  title: string;
  venue: string;
  date: string;
  original: number;
  discount: number;
  published: boolean;
};

export type DemoData = {
  enquiries: Enquiry[];
  bookings: Booking[];
  visits: Visit[];
  offers: Offer[];
  headline: string;
};

export const images = {
  exterior: '/307649443_102499179297325_4726766604932655361_n.jpg',
  hall: '/468554904_550943727786199_962121093974698634_n.jpg',
  stage: '/468566409_550944544452784_915113235941139714_n.jpg',
  entrance: '/468614383_550944821119423_2383493623577772555_n.jpg',
  mandap: '/906578831_1125350053678894_8767894081155093095_n.jpg',
};

export const venues: Venue[] = [
  {
    id: 'grand',
    name: 'Grand Convention Hall',
    shortName: 'Grand Hall',
    image: images.hall,
    seats: '800 seated',
    floating: '1,200 floating',
    description: 'A grand, column-free canvas for ceremonies, receptions and celebrations that deserve a sense of occasion.',
    facilities: ['Stage & AV', 'Dining service', 'Valet parking'],
    price: 400000,
  },
  {
    id: 'royal',
    name: 'Royal Banquet Hall',
    shortName: 'Royal Hall',
    image: images.mandap,
    seats: '300 seated',
    floating: '450 floating',
    description: 'An intimate ballroom with warm lighting, elegant proportions and a stage made for your story.',
    facilities: ['Bridal room', 'In-house dining', 'Event support'],
    price: 200000,
  },
  {
    id: 'rooftop',
    name: 'Rooftop Terrace',
    shortName: 'Rooftop',
    image: images.entrance,
    seats: '300 seated',
    floating: '450 floating',
    description: 'An open-air setting for sunset cocktails, welcome dinners and celebrations under the Bengaluru sky.',
    facilities: ['Open-air dining', 'City views', 'Flexible décor'],
    price: 150000,
  },
];

export const packages: Package[] = [
  {
    id: 'silver',
    name: 'Royal Silver',
    eyebrow: 'A considered beginning',
    description: 'The essential White Palace celebration, thoughtfully composed for an intimate and polished gathering.',
    price: 350000,
    inclusions: ['Venue rental', 'Standard decoration', 'Basic lighting', 'Essential event facilities'],
  },
  {
    id: 'gold',
    name: 'Royal Gold',
    eyebrow: 'Our signature experience',
    description: 'A beautifully balanced celebration with elevated design, dining and dedicated event coordination.',
    price: 650000,
    featured: true,
    inclusions: ['Venue rental', 'Premium decoration', 'Catering for 300', 'Sound & lighting', 'Event coordination'],
  },
  {
    id: 'platinum',
    name: 'Royal Platinum',
    eyebrow: 'The full palace experience',
    description: 'An all-encompassing celebration for families who want every detail considered from arrival to farewell.',
    price: 1200000,
    inclusions: ['Luxury venue', 'Premium catering', 'Designer decoration', 'Photography', 'Guest accommodation', 'Personal event director'],
  },
];

const seedEnquiries: Enquiry[] = [
  { id: 'WP-2401', name: 'Aarav & Meera', phone: '+91 90000 10001', email: 'demo.aarav@example.com', event: 'Wedding', date: '2026-02-14', venue: 'Grand Convention Hall', guests: 720, budget: '₹8–12 lakh', score: 94, status: 'Quotation Sent', source: 'Budget calculator' },
  { id: 'WP-2402', name: 'Nisha Rao', phone: '+91 90000 10002', email: 'demo.nisha@example.com', event: 'Reception', date: '2026-03-08', venue: 'Royal Banquet Hall', guests: 280, budget: '₹4–6 lakh', score: 82, status: 'Visit Scheduled', source: 'Website' },
  { id: 'WP-2403', name: 'Vikram Shah', phone: '+91 90000 10003', email: 'demo.vikram@example.com', event: 'Corporate Event', date: '2026-01-29', venue: 'Grand Convention Hall', guests: 500, budget: '₹6–8 lakh', score: 78, status: 'Contacted', source: 'Venue page' },
  { id: 'WP-2404', name: 'Riya & Karan', phone: '+91 90000 10004', email: 'demo.riya@example.com', event: 'Engagement', date: '2026-04-18', venue: 'Rooftop Terrace', guests: 180, budget: '₹3–4 lakh', score: 68, status: 'New', source: 'Instagram concept' },
  { id: 'WP-2405', name: 'Ananya Iyer', phone: '+91 90000 10005', email: 'demo.ananya@example.com', event: 'Wedding', date: '2026-05-23', venue: 'Royal Banquet Hall', guests: 320, budget: '₹8–12 lakh', score: 91, status: 'Negotiation', source: 'Concierge' },
  { id: 'WP-2406', name: 'Kabir Menon', phone: '+91 90000 10006', email: 'demo.kabir@example.com', event: 'Birthday', date: '2026-02-28', venue: 'Rooftop Terrace', guests: 120, budget: '₹1–2 lakh', score: 43, status: 'New', source: 'Offer page' },
  { id: 'WP-2407', name: 'Sahana & Dev', phone: '+91 90000 10007', email: 'demo.sahana@example.com', event: 'Wedding', date: '2026-06-06', venue: 'Grand Convention Hall', guests: 850, budget: '₹12–18 lakh', score: 97, status: 'Confirmed', source: 'Venue visit' },
  { id: 'WP-2408', name: 'Priya Krishnan', phone: '+91 90000 10008', email: 'demo.priya@example.com', event: 'Anniversary', date: '2026-03-21', venue: 'Royal Banquet Hall', guests: 160, budget: '₹2–3 lakh', score: 56, status: 'Contacted', source: 'Website' },
];

const seedBookings: Booking[] = [
  { id: 'BK-1021', venue: 'Grand Convention Hall', date: '2026-02-14', slot: 'Full day', customer: 'Aarav & Meera', status: 'Tentative', amount: 720000, advance: 150000 },
  { id: 'BK-1022', venue: 'Royal Banquet Hall', date: '2026-03-08', slot: 'Evening', customer: 'Nisha Rao', status: 'Confirmed', amount: 420000, advance: 210000 },
  { id: 'BK-1023', venue: 'Rooftop Terrace', date: '2026-03-21', slot: 'Evening', customer: 'Priya Krishnan', status: 'Confirmed', amount: 280000, advance: 100000 },
  { id: 'BK-1024', venue: 'Grand Convention Hall', date: '2026-06-06', slot: 'Full day', customer: 'Sahana & Dev', status: 'Confirmed', amount: 920000, advance: 300000 },
  { id: 'BK-1025', venue: 'Royal Banquet Hall', date: '2026-04-18', slot: 'Morning', customer: 'Riya & Karan', status: 'Tentative', amount: 350000, advance: 60000 },
  { id: 'BK-1026', venue: 'Grand Convention Hall', date: '2026-05-23', slot: 'Full day', customer: 'Ananya Iyer', status: 'Requested', amount: 780000, advance: 0 },
];

const seedVisits: Visit[] = [
  { id: 'VS-3101', name: 'Nisha Rao', date: '2026-01-18', time: '11:00 AM', venue: 'Royal Banquet Hall', status: 'Confirmed' },
  { id: 'VS-3102', name: 'Riya & Karan', date: '2026-01-21', time: '4:30 PM', venue: 'Rooftop Terrace', status: 'Requested' },
  { id: 'VS-3103', name: 'Aarav & Meera', date: '2026-01-24', time: '12:30 PM', venue: 'Grand Convention Hall', status: 'Confirmed' },
  { id: 'VS-3104', name: 'Sahana & Dev', date: '2026-01-25', time: '3:00 PM', venue: 'Grand Convention Hall', status: 'Completed' },
];

const seedOffers: Offer[] = [
  { id: 'OF-4101', title: 'A winter evening at the palace', venue: 'Royal Banquet Hall', date: '2026-01-30', original: 420000, discount: 15, published: true },
  { id: 'OF-4102', title: 'A Sunday made memorable', venue: 'Rooftop Terrace', date: '2026-02-08', original: 300000, discount: 10, published: true },
  { id: 'OF-4103', title: 'The golden weekday edit', venue: 'Grand Convention Hall', date: '2026-02-19', original: 650000, discount: 12, published: true },
];

export const seedData: DemoData = {
  enquiries: seedEnquiries,
  bookings: seedBookings,
  visits: seedVisits,
  offers: seedOffers,
  headline: 'Where Royal Celebrations Become Timeless Memories.',
};

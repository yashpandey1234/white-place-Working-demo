import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Bell,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronRight,
  Clock3,
  Coffee,
  Copy,
  Download,
  ExternalLink,
  Eye,
  Facebook,
  FileText,
  Filter,
  Flame,
  Gem,
  Globe2,
  Instagram,
  LayoutDashboard,
  Linkedin,
  LoaderCircle,
  LockKeyhole,
  MapPin,
  Menu,
  MessageCircle,
  MoreHorizontal,
  MousePointerClick,
  Phone,
  Plus,
  Receipt,
  RotateCcw,
  Search,
  Send,
  Settings2,
  Sparkles,
  Star,
  Target,
  TrendingUp,
  Users,
  Utensils,
  WandSparkles,
  X,
} from 'lucide-react';
import { Booking, DemoData, Enquiry, EnquiryStatus, Offer, Package, Venue, Visit, images, packages, seedData, venues } from '@/data';

const STORAGE_KEY = 'white-palace-demo-v1';

const formatInr = (value: number) => `₹${Math.round(value).toLocaleString('en-IN')}`;
const formatDate = (value: string) => value ? new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(`${value}T12:00:00`)) : 'Select a date';
const makeId = (prefix: string) => `${prefix}-${Math.floor(1000 + Math.random() * 9000)}`;
const scrollToId = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

function useDemoData(): [DemoData, (next: DemoData) => void, () => void] {
  const [data, setData] = useState<DemoData>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) as DemoData : seedData;
    } catch {
      return seedData;
    }
  });

  const updateData = (next: DemoData) => {
    setData(next);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  const resetData = () => updateData(seedData);
  return [data, updateData, resetData];
}

type EnquirySeed = Partial<Pick<Enquiry, 'event' | 'venue' | 'date' | 'guests' | 'source'>>;

type AppProps = {
  data: DemoData;
  updateData: (next: DemoData) => void;
  onOpenEnquiry: (seed?: EnquirySeed) => void;
  onOpenVisit: () => void;
  onOpenAdmin: () => void;
};

function App() {
  const [data, updateData, resetData] = useDemoData();
  const [isAdmin, setIsAdmin] = useState(window.location.pathname === '/admin');
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [visitOpen, setVisitOpen] = useState(false);
  const [enquirySeed, setEnquirySeed] = useState<EnquirySeed>({});
  const [toast, setToast] = useState('');

  useEffect(() => {
    const handlePopState = () => setIsAdmin(window.location.pathname === '/admin');
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(''), 3200);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const openAdmin = () => {
    window.history.pushState({}, '', '/admin');
    setIsAdmin(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const openPublic = () => {
    window.history.pushState({}, '', '/');
    setIsAdmin(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const openEnquiry = (seed: EnquirySeed = {}) => {
    setEnquirySeed(seed);
    setEnquiryOpen(true);
  };
  const showToast = (message: string) => setToast(message);

  return (
    <div className="app-shell">
      {isAdmin ? (
        <AdminDashboard data={data} updateData={updateData} resetData={resetData} onOpenPublic={openPublic} showToast={showToast} />
      ) : (
        <PublicSite data={data} updateData={updateData} onOpenEnquiry={openEnquiry} onOpenVisit={() => setVisitOpen(true)} onOpenAdmin={openAdmin} />
      )}
      {enquiryOpen && <EnquiryModal seed={enquirySeed} data={data} updateData={updateData} onClose={() => setEnquiryOpen(false)} onSuccess={showToast} />}
      {visitOpen && <VisitModal data={data} updateData={updateData} onClose={() => setVisitOpen(false)} onSuccess={showToast} />}
      {toast && <div className="toast"><Check size={16} /> {toast}</div>}
    </div>
  );
}

function PublicSite({ data, updateData, onOpenEnquiry, onOpenVisit, onOpenAdmin }: AppProps) {
  const [mobileMenu, setMobileMenu] = useState(false);
  const [activeImage, setActiveImage] = useState<string | null>(null);
  const [tourIndex, setTourIndex] = useState(0);
  const [theme, setTheme] = useState('Royal Indian Wedding');
  const [savedTheme, setSavedTheme] = useState(false);
  const [conciergeOpen, setConciergeOpen] = useState(false);
  const [availabilityVenue, setAvailabilityVenue] = useState(venues[0].name);
  const [availabilityDate, setAvailabilityDate] = useState('2026-02-08');
  const [availabilitySlot, setAvailabilitySlot] = useState<'Morning' | 'Evening' | 'Full day'>('Evening');
  const [guests, setGuests] = useState(300);
  const [calculatorVenue, setCalculatorVenue] = useState(venues[0].id);
  const [catering, setCatering] = useState(1200);
  const [decoration, setDecoration] = useState(100000);
  const [photography, setPhotography] = useState(50000);
  const [rooms, setRooms] = useState(0);
  const [sound, setSound] = useState(true);

  const activeVenue = venues.find((venue) => venue.name === availabilityVenue) ?? venues[0];
  const calculatorVenueData = venues.find((venue) => venue.id === calculatorVenue) ?? venues[0];
  const dateBooking = data.bookings.find((booking) => booking.venue === availabilityVenue && booking.date === availabilityDate && booking.status !== 'Cancelled');
  const dateOffer = data.offers.find((offer) => offer.venue === availabilityVenue && offer.date === availabilityDate && offer.published);
  const availabilityStatus = dateBooking ? (dateBooking.status === 'Tentative' ? 'Tentatively reserved' : 'Booked') : dateOffer ? 'Special offer' : 'Available';
  const calculatorTotal = calculatorVenueData.price + guests * catering + decoration + photography + rooms * 3500 + (sound ? 25000 : 0);
  const tourImages = [
    { image: images.hall, title: 'Grand Convention Hall', copy: 'A cinematic room for grand entrances and unforgettable vows.' },
    { image: images.mandap, title: 'Wedding Stage', copy: 'A warm, flexible stage ready for your design story.' },
    { image: images.entrance, title: 'The Palace Entrance', copy: 'Make an entrance that feels worthy of the occasion.' },
    { image: images.stage, title: 'Royal Banquet Hall', copy: 'Intimate scale, generous light and a beautiful sense of arrival.' },
  ];
  const themes: Record<string, { image: string; copy: string; price: number; colors: string[] }> = {
    'Royal Indian Wedding': { image: images.mandap, copy: 'Layered textiles, antique gold and a mandap that commands the room.', price: 180000, colors: ['#641e2b', '#c5a059', '#d8b59b'] },
    'South Indian Traditional': { image: images.hall, copy: 'Jasmine, brass lamps and a palette inspired by timeless temple rituals.', price: 140000, colors: ['#b16a31', '#e7c785', '#f8f2df'] },
    'Floral Paradise': { image: images.stage, copy: 'A lush, romantic garden of blooms with a soft, celebratory glow.', price: 220000, colors: ['#c86a65', '#eec7bb', '#f9e8d1'] },
    'White and Gold': { image: images.entrance, copy: 'Quiet grandeur in ivory, champagne and architectural candlelight.', price: 160000, colors: ['#f8f5ed', '#c5a059', '#d9d1c1'] },
    'Modern Pastel': { image: images.hall, copy: 'Airy color, sculptural florals and a contemporary editorial finish.', price: 125000, colors: ['#d9a7a4', '#bdcad0', '#f1ddc1'] },
    'Minimal Luxury': { image: images.stage, copy: 'A restrained, design-led setting where every detail has room to breathe.', price: 110000, colors: ['#252525', '#b19b7d', '#e8ddcc'] },
  };
  const activeTheme = themes[theme];

  const handleAvailabilityRequest = () => {
    onOpenEnquiry({ event: 'Wedding', venue: availabilityVenue, date: availabilityDate, guests, source: 'Availability calendar' });
  };

  return (
    <main>
      <div className="demo-ribbon"><span className="pulse-dot" /> Illustrative demo experience <span className="ribbon-divider" /> All capacities, pricing and availability are preliminary</div>
      <header className="site-nav">
        <button className="brand-lockup" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="White Palace home">
          <span className="brand-mark">WP</span>
          <span><strong>WHITE PALACE</strong><small>HOTEL & CONVENTION CENTRE</small></span>
        </button>
        <nav className={`nav-links ${mobileMenu ? 'open' : ''}`}>
          {['The Palace', 'Venues', 'Experiences', 'Packages', 'Availability'].map((item) => <button key={item} onClick={() => { setMobileMenu(false); scrollToId(item === 'The Palace' ? 'about' : item.toLowerCase()); }}>{item}</button>)}
          <button className="nav-admin-link" onClick={onOpenAdmin}><LayoutDashboard size={14} /> Owner dashboard</button>
        </nav>
        <button className="nav-cta" onClick={onOpenVisit}>Book a venue visit <ArrowUpRight size={16} /></button>
        <button className="mobile-menu" onClick={() => setMobileMenu((value) => !value)} aria-label="Toggle navigation">{mobileMenu ? <X /> : <Menu />}</button>
      </header>

      <section className="hero">
        <div className="hero-image" style={{ backgroundImage: `url(${images.mandap})` }} />
        <div className="hero-overlay" />
        <div className="hero-content page-width">
          <p className="eyebrow light"><span /> A new chapter in celebration</p>
          <h1>{data.headline}</h1>
          <p className="hero-copy">Discover extraordinary weddings, grand celebrations and unforgettable experiences at White Palace, Bengaluru.</p>
          <div className="hero-actions"><button className="button gold" onClick={() => scrollToId('venues')}>Explore our venues <ArrowRight size={17} /></button><button className="button outline-light" onClick={() => scrollToId('availability')}>Check availability <CalendarDays size={16} /></button></div>
          <div className="hero-note"><span className="line" /> Opposite RV College of Engineering <span className="line" /></div>
        </div>
        <div className="hero-scroll">Scroll to discover <ArrowDownRight size={16} /></div>
      </section>

      <section className="intro section" id="about">
        <div className="page-width intro-grid">
          <div className="intro-stamp"><span>WP</span><i /> Since the beginning of your forever</div>
          <div className="intro-copy"><p className="eyebrow">An address for beautiful beginnings</p><h2>There are places you visit.<br /><em>Then there are places you remember.</em></h2><p>White Palace brings the theatre of a grand hotel to every celebration. From the first welcome to the last dance, our rooms, people and menus are composed to make your occasion feel entirely your own.</p><p className="muted-copy">A landmark wedding and convention destination on Mysore Road, Bengaluru — presented here through illustrative imagery while owner-approved photography is prepared.</p><button className="text-button" onClick={() => scrollToId('experiences')}>Discover the White Palace <ArrowUpRight size={16} /></button></div>
        </div>
      </section>

      <section className="venue-section section" id="venues">
        <div className="page-width"><div className="section-heading"><div><p className="eyebrow">Spaces with a point of view</p><h2>Find your <em>perfect setting.</em></h2></div><p>Three distinct spaces, one unmistakable sense of arrival. Tell us what you’re imagining and we’ll help you shape it.</p></div>
          <div className="venue-grid">{venues.map((venue, index) => <VenueCard key={venue.id} venue={venue} index={index} onExplore={() => setActiveImage(venue.image)} onQuote={() => onOpenEnquiry({ venue: venue.name, source: 'Venue page' })} />)}</div>
        </div>
      </section>

      <section className="experience-strip" id="experiences"><div className="page-width experience-grid"><div className="experience-lead"><p className="eyebrow light">One palace. Every kind of celebration.</p><h2>Make room for<br /><em>the extraordinary.</em></h2><p>Weddings, receptions, milestones and the moments between them. Our spaces are made to hold the details that matter.</p></div><div className="experience-list">{['Weddings', 'Engagements', 'Receptions', 'Corporate events', 'Birthdays', 'Private celebrations'].map((item, index) => <button key={item} onClick={() => onOpenEnquiry({ event: item })}><span>0{index + 1}</span>{item}<ArrowUpRight size={18} /></button>)}</div></div></section>

      <section className="gallery-section section" id="gallery"><div className="page-width"><div className="section-heading"><div><p className="eyebrow">A glimpse of the atmosphere</p><h2>Scenes from <em>the palace.</em></h2></div><p>Illustrative venue imagery from White Palace. Replace with owner-approved photography for launch.</p></div><div className="gallery-grid">{[images.exterior, images.mandap, images.hall, images.stage, images.entrance].map((image, index) => <button className={`gallery-item gallery-${index + 1}`} key={image} onClick={() => setActiveImage(image)}><img src={image} alt="Illustrative White Palace venue" loading="lazy" /><span>View image <ArrowUpRight size={14} /></span></button>)}</div></div></section>

      <section className="availability-section section" id="availability"><div className="page-width availability-wrap"><div className="availability-intro"><p className="eyebrow">The date makes the story</p><h2>See what’s possible<br /><em>at your pace.</em></h2><p>Select a space, a date and a rhythm for your celebration. The calendar below is a live concept demo — every request is subject to final confirmation by White Palace management.</p><div className="legend"><span><i className="available" /> Available</span><span><i className="tentative" /> Tentative</span><span><i className="booked" /> Booked</span><span><i className="special" /> Special offer</span></div></div><div className="availability-card"><div className="form-row"><label>Choose a venue<select value={availabilityVenue} onChange={(event) => setAvailabilityVenue(event.target.value)}>{venues.map((venue) => <option key={venue.name}>{venue.name}</option>)}</select></label><label>Preferred date<input type="date" value={availabilityDate} onChange={(event) => setAvailabilityDate(event.target.value)} /></label></div><div className="calendar-status"><div className={`status-orb ${availabilityStatus.toLowerCase().replace(' ', '-')}`}><CalendarDays size={22} /></div><div><span className="status-label">{availabilityStatus}</span><strong>{formatDate(availabilityDate)}</strong><small>{activeVenue.name} · {availabilitySlot} slot</small></div><button className="icon-button" onClick={() => setAvailabilityDate('2026-02-08')} aria-label="Reset date"><RotateCcw size={16} /></button></div><div className="slot-toggle"><span>Preferred slot</span>{(['Morning', 'Evening', 'Full day'] as const).map((slot) => <button className={availabilitySlot === slot ? 'active' : ''} key={slot} onClick={() => setAvailabilitySlot(slot)}>{slot}</button>)}</div><label className="range-label">Guest count <strong>{guests} guests</strong><input type="range" min="50" max={activeVenue.floating} step="10" value={guests} onChange={(event) => setGuests(Number(event.target.value))} /></label><div className="availability-card-footer"><p>{dateOffer ? `A ${dateOffer.discount}% celebration date offer is active for this selection.` : 'Demo availability — not a confirmed reservation.'}</p><button className="button dark" onClick={handleAvailabilityRequest}>Request this date <ArrowUpRight size={16} /></button></div></div></div></section>

      <section className="offer-section section"><div className="page-width"><div className="offer-header"><div><p className="eyebrow">For the dates between the dates</p><h2>Exclusive celebration <em>dates.</em></h2></div><span className="offer-count">{data.offers.filter((offer) => offer.published).length} curated opportunities</span></div><div className="offer-grid">{data.offers.filter((offer) => offer.published).map((offer) => <OfferCard key={offer.id} offer={offer} onRequest={() => onOpenEnquiry({ venue: offer.venue, date: offer.date, source: 'Special offer' })} />)}</div></div></section>

      <section className="calculator-section section" id="calculator"><div className="page-width calculator-grid"><div className="calculator-copy"><p className="eyebrow">A first, considered estimate</p><h2>Shape your celebration<br /><em>before you arrive.</em></h2><p>Use our planning studio to explore an indicative celebration budget. Adjust the details, save the direction and bring your questions to a private venue visit.</p><div className="estimate-badge"><Sparkles size={18} /><span>Sample estimates only<br /><strong>All prices are indicative</strong></span></div><button className="text-button" onClick={onOpenVisit}>Talk to a celebration specialist <ArrowUpRight size={16} /></button></div><div className="calculator-card"><div className="calculator-top"><p className="eyebrow">Wedding budget studio</p><span>INR · illustrative</span></div><label>Venue<select value={calculatorVenue} onChange={(event) => setCalculatorVenue(event.target.value)}>{venues.map((venue) => <option value={venue.id} key={venue.id}>{venue.name} — {formatInr(venue.price)}</option>)}</select></label><div className="calc-two-col"><label>Guests<input type="number" min="50" value={guests} onChange={(event) => setGuests(Math.max(50, Number(event.target.value)))} /></label><label>Rooms<input type="number" min="0" value={rooms} onChange={(event) => setRooms(Math.max(0, Number(event.target.value)))} /></label></div><div className="calc-options"><label>Catering<select value={catering} onChange={(event) => setCatering(Number(event.target.value))}><option value="950">Standard · ₹950 / guest</option><option value="1200">Premium · ₹1,200 / guest</option><option value="1500">Luxury · ₹1,500 / guest</option></select></label><label>Decoration<select value={decoration} onChange={(event) => setDecoration(Number(event.target.value))}><option value="50000">Standard · ₹50,000</option><option value="100000">Premium · ₹1,00,000</option><option value="200000">Luxury · ₹2,00,000</option></select></label><label>Photography<select value={photography} onChange={(event) => setPhotography(Number(event.target.value))}><option value="50000">Essential · ₹50,000</option><option value="90000">Signature · ₹90,000</option><option value="150000">Editorial · ₹1,50,000</option></select></label><label className="switch-line">Sound & lighting <button className={`switch ${sound ? 'on' : ''}`} onClick={() => setSound((value) => !value)} aria-label="Toggle sound and lighting"><span /></button></label></div><div className="calc-total"><div><span>Estimated celebration total</span><small>Before applicable taxes</small></div><strong>{formatInr(calculatorTotal)}</strong></div><div className="calc-actions"><button className="button dark" onClick={() => onOpenEnquiry({ venue: calculatorVenueData.name, guests, source: 'Budget calculator' })}>Request quotation <ArrowUpRight size={16} /></button><button className="text-button" onClick={() => window.print()}><Download size={15} /> Print estimate</button></div></div></div></section>

      <section className="packages-section section" id="packages"><div className="page-width"><div className="section-heading"><div><p className="eyebrow">Composed for your kind of celebration</p><h2>Choose your <em>chapter.</em></h2></div><p>Three starting directions, made personal in conversation with our celebration team.</p></div><div className="package-grid">{packages.map((item) => <PackageCard key={item.id} item={item} onRequest={() => onOpenEnquiry({ source: `${item.name} package` })} />)}</div></div></section>

      <section className="studio-section section"><div className="page-width studio-grid"><div className="studio-image" style={{ backgroundImage: `url(${activeTheme.image})` }}><span className="concept-label">Decoration concept preview</span><div className="studio-image-bottom"><span>Illustrative direction</span><strong>{theme}</strong></div></div><div className="studio-copy"><p className="eyebrow">The decoration studio</p><h2>Make it <em>distinctly yours.</em></h2><p>Explore a few visual directions to help you arrive at the right conversation. These are illustrative concepts, not guaranteed physical decorations.</p><div className="theme-pills">{Object.keys(themes).map((item) => <button className={theme === item ? 'active' : ''} key={item} onClick={() => { setTheme(item); setSavedTheme(false); }}>{item}</button>)}</div><div className="theme-detail"><div className="theme-colors">{activeTheme.colors.map((color) => <i style={{ backgroundColor: color }} key={color} />)}</div><div><strong>{formatInr(activeTheme.price)}</strong><span>illustrative styling direction</span></div></div><p className="theme-copy">{activeTheme.copy}</p><div className="studio-actions"><button className="button dark" onClick={() => setSavedTheme(true)}>{savedTheme ? <><Check size={16} /> Preferred theme saved</> : <><Gem size={16} /> Save preferred theme</>}</button><button className="text-button" onClick={() => onOpenEnquiry({ source: 'Decoration studio', event: 'Decoration quotation' })}>Request décor quotation <ArrowUpRight size={15} /></button></div></div></div></section>

      <section className="tour-section section"><div className="page-width tour-grid"><div className="tour-copy"><p className="eyebrow">Illustrative virtual tour preview</p><h2>Walk through<br /><em>the possibilities.</em></h2><p>Move through a curated sequence of White Palace spaces before you make the journey. Real 360° scanning can be added once final imagery is approved.</p><div className="tour-controls"><button className="icon-button" onClick={() => setTourIndex((tourIndex - 1 + tourImages.length) % tourImages.length)} aria-label="Previous tour view"><ArrowLeft size={18} /></button><span>0{tourIndex + 1} / 0{tourImages.length}</span><button className="icon-button" onClick={() => setTourIndex((tourIndex + 1) % tourImages.length)} aria-label="Next tour view"><ArrowRight size={18} /></button></div><button className="button dark" onClick={onOpenVisit}>Book this venue <ArrowUpRight size={16} /></button></div><div className="tour-viewer"><img src={tourImages[tourIndex].image} alt={tourImages[tourIndex].title} /><div className="tour-viewer-overlay"><span>Now exploring</span><strong>{tourImages[tourIndex].title}</strong><p>{tourImages[tourIndex].copy}</p></div><div className="tour-thumbs">{tourImages.map((tour, index) => <button className={index === tourIndex ? 'active' : ''} key={tour.title} onClick={() => setTourIndex(index)}><img src={tour.image} alt="" /></button>)}</div></div></div></section>

      <section className="location-section section" id="contact"><div className="page-width location-grid"><div className="location-card"><div className="location-pin"><MapPin size={19} /></div><p className="eyebrow">Find your way to us</p><h2>Right where the city<br /><em>celebrates.</em></h2><p>No. 35, Mysore Road, Nagarbhavi 1st Stage, Stage 2, Chandra Layout, Bengaluru, Karnataka 560059.</p><span className="location-note">Opposite RV College of Engineering · near Pattanagere</span><div className="location-actions"><a href="tel:+918884855500" className="button dark"><Phone size={15} /> +91 88848 55500</a><a href="https://www.google.com/maps/search/?api=1&query=White+Palace+Hotel+Convention+Centre+Bengaluru" target="_blank" rel="noreferrer" className="text-button">Get directions <ExternalLink size={14} /></a></div></div><div className="location-image"><img src={images.exterior} alt="Illustrative White Palace exterior" /><div><span>White Palace</span><strong>Bengaluru · Karnataka</strong></div></div></div></section>

      <footer className="site-footer"><div className="page-width footer-main"><div className="footer-brand"><span className="brand-mark">WP</span><h3>WHITE PALACE</h3><p>Where timeless celebrations meet intelligent experiences.</p><div className="socials"><a href="#" aria-label="Instagram"><Instagram size={16} /></a><a href="#" aria-label="Facebook"><Facebook size={16} /></a><a href="#" aria-label="LinkedIn"><Linkedin size={16} /></a></div></div><div className="footer-col"><span>Explore</span><button onClick={() => scrollToId('venues')}>Venues</button><button onClick={() => scrollToId('gallery')}>Gallery</button><button onClick={() => scrollToId('packages')}>Packages</button><button onClick={() => scrollToId('calculator')}>Budget studio</button></div><div className="footer-col"><span>Plan with us</span><button onClick={onOpenVisit}>Book a venue visit</button><button onClick={() => scrollToId('availability')}>Check availability</button><button onClick={() => onOpenEnquiry({ source: 'Footer' })}>Get a quotation</button><button onClick={() => setConciergeOpen(true)}>Ask the concierge</button></div><div className="footer-contact"><span>Contact</span><a href="tel:+918884855500">+91 88848 55500</a><p>hello@whitepalace.demo</p><p>Mysore Road, Bengaluru</p></div></div><div className="page-width footer-bottom"><span>© 2026 White Palace Hotel & Convention Centre</span><span>Illustrative demo · Subject to owner approval</span><button onClick={onOpenAdmin}><LayoutDashboard size={13} /> Owner dashboard</button></div></footer>

      <button className="floating-concierge" onClick={() => setConciergeOpen(true)}><span className="concierge-icon"><MessageCircle size={20} /></span><span>Palace Concierge</span><small>Concept demo</small></button>
      {conciergeOpen && <Concierge onClose={() => setConciergeOpen(false)} onOpenEnquiry={onOpenEnquiry} />}
      {activeImage && <Lightbox image={activeImage} onClose={() => setActiveImage(null)} />}
    </main>
  );
}

function VenueCard({ venue, index, onExplore, onQuote }: { venue: Venue; index: number; onExplore: () => void; onQuote: () => void }) {
  return <article className="venue-card"><button className="venue-image" onClick={onExplore}><img src={venue.image} alt={`${venue.name} illustrative preview`} loading="lazy" /><span className="image-index">0{index + 1}</span><span className="image-view">View space <ArrowUpRight size={14} /></span></button><div className="venue-info"><div><p className="eyebrow">{venue.shortName}</p><h3>{venue.name}</h3></div><p>{venue.description}</p><div className="venue-meta"><span><Users size={15} /> {venue.seats}</span><span><Utensils size={15} /> {venue.floating}</span></div><div className="venue-facilities">{venue.facilities.map((facility) => <span key={facility}>{facility}</span>)}</div><button className="text-button" onClick={onQuote}>Request a quotation <ArrowUpRight size={15} /></button></div></article>;
}

function OfferCard({ offer, onRequest }: { offer: Offer; onRequest: () => void }) {
  const price = offer.original * (1 - offer.discount / 100);
  return <article className="offer-card"><div className="offer-date"><strong>{new Date(`${offer.date}T12:00:00`).toLocaleDateString('en-IN', { day: '2-digit' })}</strong><span>{new Date(`${offer.date}T12:00:00`).toLocaleDateString('en-IN', { month: 'short' })}</span></div><div className="offer-info"><span className="offer-tag">{offer.discount}% saving · {offer.venue}</span><h3>{offer.title}</h3><div><span className="strike">{formatInr(offer.original)}</span><strong>{formatInr(price)}</strong></div><small>Offer date · {formatDate(offer.date)} · Demonstration offer</small></div><button className="icon-button" onClick={onRequest} aria-label="Request offer"><ArrowUpRight size={17} /></button></article>;
}

function PackageCard({ item, onRequest }: { item: Package; onRequest: () => void }) {
  return <article className={`package-card ${item.featured ? 'featured' : ''}`}>{item.featured && <span className="package-featured">Most considered</span>}<p className="eyebrow">{item.eyebrow}</p><h3>{item.name}</h3><p>{item.description}</p><div className="package-price"><small>From</small><strong>{formatInr(item.price)}</strong></div><ul>{item.inclusions.map((inclusion) => <li key={inclusion}><Check size={14} /> {inclusion}</li>)}</ul><button className={`button ${item.featured ? 'gold' : 'outline-dark'}`} onClick={onRequest}>Explore package <ArrowUpRight size={15} /></button></article>;
}

function Concierge({ onClose, onOpenEnquiry }: { onClose: () => void; onOpenEnquiry: (seed?: EnquirySeed) => void }) {
  const [language, setLanguage] = useState('English');
  const [messages, setMessages] = useState([{ from: 'bot', text: 'Welcome to White Palace. I can help you explore spaces, packages and your next beautiful beginning.' }]);
  const questions = ['What is the hall capacity?', 'How much does a wedding cost?', 'Is parking available?', 'Can I book a venue visit?'];
  const responses: Record<string, string> = {
    'What is the hall capacity?': 'Our Grand Convention Hall accommodates up to 800 seated or 1,200 floating guests. The Royal Banquet Hall and Rooftop Terrace each welcome up to 300 seated guests.',
    'How much does a wedding cost?': 'Indicative celebrations begin around ₹3.5 lakh with our Royal Silver direction. Try the budget studio for a more tailored estimate — every figure is a sample until management confirms it.',
    'Is parking available?': 'Yes, parking is available on-site as part of the venue facilities. Our team can share the most suitable arrival plan during your visit.',
    'Can I book a venue visit?': 'Absolutely. Use the “Plan a visit” button below and the team can coordinate a preferred date and time.',
  };
  const send = (question: string) => setMessages((current) => [...current, { from: 'user', text: question }, { from: 'bot', text: responses[question] ?? 'I can help with venues, indicative pricing, packages, location and venue visits.' }]);
  const translation = language === 'Hindi' ? 'यह White Palace का डेमो सहायक है। मैं स्थल, पैकेज और विज़िट के बारे में जानकारी दे सकता हूँ।' : language === 'Kannada' ? 'ಇದು White Palace ಡೆಮೊ ಸಹಾಯಕ. ಸ್ಥಳಗಳು, ಪ್ಯಾಕೇಜ್‌ಗಳು ಮತ್ತು ಭೇಟಿಗಳ ಬಗ್ಗೆ ಸಹಾಯ ಮಾಡಬಹುದು.' : 'Welcome to White Palace. I can help you explore spaces, packages and your next beautiful beginning.';
  return <div className="concierge-panel"><div className="concierge-head"><div><span className="concierge-kicker"><span className="pulse-dot" /> Simulated responses</span><h3>Palace Concierge</h3><small>Your personal wedding assistant</small></div><button onClick={onClose} aria-label="Close concierge"><X size={17} /></button></div><div className="language-tabs">{['English', 'Hindi', 'Kannada'].map((item) => <button className={language === item ? 'active' : ''} onClick={() => { setLanguage(item); setMessages([{ from: 'bot', text: item === 'English' ? translation : item === 'Hindi' ? 'यह White Palace का डेमो सहायक है। मैं स्थल, पैकेज और विज़िट के बारे में जानकारी दे सकता हूँ।' : 'ಇದು White Palace ಡೆಮೊ ಸಹಾಯಕ. ಸ್ಥಳಗಳು, ಪ್ಯಾಕೇಜ್‌ಗಳು ಮತ್ತು ಭೇಟಿಗಳ ಬಗ್ಗೆ ಸಹಾಯ ಮಾಡಬಹುದು.' }]); }} key={item}>{item}</button>)}</div><div className="chat-body">{messages.map((message, index) => <div className={`chat-message ${message.from}`} key={`${message.text}-${index}`}><span>{message.text}</span></div>)}<div className="suggested-label">Suggested questions</div><div className="suggestions">{questions.map((question) => <button key={question} onClick={() => send(question)}>{question}</button>)}</div></div><div className="concierge-footer"><button className="button gold" onClick={() => { onClose(); onOpenEnquiry({ source: 'Palace Concierge' }); }}>Plan a conversation <ArrowUpRight size={14} /></button><small>AI Concierge Concept Demo · No external AI connected</small></div></div>;
}

function Lightbox({ image, onClose }: { image: string; onClose: () => void }) {
  return <div className="lightbox" role="dialog" aria-modal="true" onClick={onClose}><button onClick={onClose} aria-label="Close image preview"><X size={22} /></button><img src={image} alt="Full size illustrative White Palace venue" onClick={(event) => event.stopPropagation()} /></div>;
}

function EnquiryModal({ seed, data, updateData, onClose, onSuccess }: { seed: EnquirySeed; data: DemoData; updateData: (next: DemoData) => void; onClose: () => void; onSuccess: (message: string) => void }) {
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', email: '', event: seed.event ?? 'Wedding', date: seed.date ?? '', venue: seed.venue ?? venues[0].name, guests: seed.guests ?? 300, budget: '₹4–8 lakh', requirements: '', consent: false });
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const enquiry: Enquiry = { id: makeId('WP'), name: form.name, phone: form.phone, email: form.email, event: form.event, date: form.date, venue: form.venue, guests: form.guests, budget: form.budget, score: (form.date ? 20 : 0) + (form.guests ? 15 : 0) + (form.budget ? 20 : 0) + (form.venue ? 15 : 0), status: 'New', source: seed.source ?? 'Website', note: form.requirements };
    updateData({ ...data, enquiries: [enquiry, ...data.enquiries] });
    setSubmitted(true);
  };
  return <div className="modal-backdrop"><div className="modal-card enquiry-modal"><button className="modal-close" onClick={onClose} aria-label="Close enquiry form"><X size={19} /></button>{submitted ? <div className="success-state"><div className="success-icon"><Check size={23} /></div><p className="eyebrow">Enquiry received</p><h2>Your next chapter<br /><em>has a reference.</em></h2><p>Thank you, {form.name || 'there'}. This fictional demo enquiry has been added to the owner dashboard.</p><strong className="reference">{makeId('WP')}</strong><small>Demo only · No message has been sent</small><button className="button dark" onClick={() => { onClose(); onSuccess('Enquiry added to the demo CRM'); }}>Return to the palace <ArrowUpRight size={16} /></button></div> : <><div className="modal-heading"><p className="eyebrow">Begin a conversation</p><h2>Let’s make it <em>memorable.</em></h2><p>Share a few details and the White Palace team can shape the right next step. Use fictional details for this concept demo.</p></div><form onSubmit={submit}><div className="modal-form-grid"><label>Your name<input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="e.g. Ananya Iyer" /></label><label>Phone number<input required value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} placeholder="+91 90000 00000" /></label><label>Email address<input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="you@example.com" /></label><label>Event type<select value={form.event} onChange={(event) => setForm({ ...form, event: event.target.value })}>{['Wedding', 'Engagement', 'Reception', 'Corporate event', 'Birthday', 'Private celebration'].map((item) => <option key={item}>{item}</option>)}</select></label><label>Preferred date<input type="date" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} /></label><label>Venue<select value={form.venue} onChange={(event) => setForm({ ...form, venue: event.target.value })}>{venues.map((venue) => <option key={venue.name}>{venue.name}</option>)}</select></label><label>Guest count<input type="number" min="20" value={form.guests} onChange={(event) => setForm({ ...form, guests: Number(event.target.value) })} /></label><label>Indicative budget<select value={form.budget} onChange={(event) => setForm({ ...form, budget: event.target.value })}>{['₹1–2 lakh', '₹2–4 lakh', '₹4–8 lakh', '₹8–12 lakh', '₹12 lakh+'].map((item) => <option key={item}>{item}</option>)}</select></label></div><label>Additional requirements<textarea value={form.requirements} onChange={(event) => setForm({ ...form, requirements: event.target.value })} placeholder="Tell us the feeling you want to create..." rows={3} /></label><label className="consent-check"><input required type="checkbox" checked={form.consent} onChange={(event) => setForm({ ...form, consent: event.target.checked })} /> I understand this is a fictional demonstration and agree to submit these details to the local demo.</label><button className="button dark full" type="submit">Submit demo enquiry <Send size={15} /></button></form></>}</div></div>;
}

function VisitModal({ data, updateData, onClose, onSuccess }: { data: DemoData; updateData: (next: DemoData) => void; onClose: () => void; onSuccess: (message: string) => void }) {
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({ name: '', date: '', time: '11:00 AM', venue: venues[0].name });
  const submit = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); const visit: Visit = { id: makeId('VS'), name: form.name, date: form.date, time: form.time, venue: form.venue, status: 'Requested' }; updateData({ ...data, visits: [visit, ...data.visits] }); setSubmitted(true); };
  return <div className="modal-backdrop"><div className="modal-card visit-modal"><button className="modal-close" onClick={onClose} aria-label="Close visit form"><X size={19} /></button>{submitted ? <div className="success-state"><div className="success-icon"><CalendarDays size={22} /></div><p className="eyebrow">Visit requested</p><h2>A beautiful place<br /><em>to begin.</em></h2><p>Thanks, {form.name || 'there'}. Your fictional visit request is now visible in the demo follow-up queue.</p><strong className="reference">{formatDate(form.date)}</strong><small>{form.time} · {form.venue}</small><button className="button dark" onClick={() => { onClose(); onSuccess('Venue visit added to the demo calendar'); }}>Close confirmation <Check size={16} /></button></div> : <><div className="modal-heading"><p className="eyebrow">A private introduction</p><h2>Book a venue <em>visit.</em></h2><p>Walk through the spaces, meet the team and see your celebration take shape. This is a simulated appointment flow.</p></div><form onSubmit={submit}><label>Your name<input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="e.g. Riya Sharma" /></label><div className="modal-form-grid"><label>Preferred date<input required type="date" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} /></label><label>Preferred time<select value={form.time} onChange={(event) => setForm({ ...form, time: event.target.value })}><option>11:00 AM</option><option>12:30 PM</option><option>3:00 PM</option><option>4:30 PM</option><option>6:00 PM</option></select></label></div><label>Interested venue<select value={form.venue} onChange={(event) => setForm({ ...form, venue: event.target.value })}>{venues.map((venue) => <option key={venue.name}>{venue.name}</option>)}</select></label><p className="form-disclaimer"><LockKeyhole size={14} /> Demo mode: use fictional details. No appointment will be sent.</p><button className="button dark full" type="submit">Request a private visit <ArrowUpRight size={16} /></button></form></>}</div></div>;
}

function AdminDashboard({ data, updateData, resetData, onOpenPublic, showToast }: { data: DemoData; updateData: (next: DemoData) => void; resetData: () => void; onOpenPublic: () => void; showToast: (message: string) => void }) {
  const [section, setSection] = useState('Overview');
  const [role, setRole] = useState<'Owner' | 'Manager'>('Owner');
  const [mobileSidebar, setMobileSidebar] = useState(false);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<EnquiryStatus | 'All'>('All');
  const [selectedEnquiry, setSelectedEnquiry] = useState<Enquiry | null>(null);
  const [offerForm, setOfferForm] = useState({ venue: venues[1].name, date: '2026-02-22', original: 300000, discount: 10 });
  const [simulator, setSimulator] = useState({ visitors: 1000, enquiryRate: 5, bookingRate: 10, average: 300000, investment: 25000, margin: 35 });
  const [settingsHeadline, setSettingsHeadline] = useState(data.headline);

  const filteredEnquiries = data.enquiries.filter((enquiry) => (filter === 'All' || enquiry.status === filter) && `${enquiry.name} ${enquiry.event} ${enquiry.venue}`.toLowerCase().includes(search.toLowerCase()));
  const confirmedRevenue = data.bookings.filter((booking) => booking.status === 'Confirmed' || booking.status === 'Completed').reduce((sum, booking) => sum + booking.amount, 0);
  const updateEnquiry = (id: string, patch: Partial<Enquiry>) => updateData({ ...data, enquiries: data.enquiries.map((item) => item.id === id ? { ...item, ...patch } : item) });
  const addOffer = () => { const offer: Offer = { id: makeId('OF'), title: 'A new date to remember', venue: offerForm.venue, date: offerForm.date, original: offerForm.original, discount: offerForm.discount, published: true }; updateData({ ...data, offers: [offer, ...data.offers] }); showToast('Demo offer published to the public website'); };
  const simulatorBookings = Math.round((simulator.visitors * simulator.enquiryRate / 100) * simulator.bookingRate / 100);
  const simulatorRevenue = simulatorBookings * simulator.average;
  const simulatorContribution = simulatorRevenue * simulator.margin / 100;
  const navItems = [
    { label: 'Overview', icon: LayoutDashboard }, { label: 'Customer enquiries', icon: Users }, { label: 'Lead pipeline', icon: Target }, { label: 'Booking calendar', icon: CalendarDays }, { label: 'Venue visits', icon: MapPin }, { label: 'Wedding packages', icon: Gem }, { label: 'Revenue booster', icon: Flame }, { label: 'Follow-ups', icon: Bell }, { label: 'Analytics', icon: BarChart3 }, { label: 'Website settings', icon: Settings2 },
  ];

  const handleReset = () => { if (window.confirm('Reset the demo data to the original White Palace examples?')) { resetData(); showToast('Demo data restored'); } };

  return <div className="admin-shell"><aside className={`admin-sidebar ${mobileSidebar ? 'open' : ''}`}><div className="admin-brand"><span className="brand-mark">WP</span><div><strong>WHITE PALACE</strong><small>Growth platform</small></div><button onClick={() => setMobileSidebar(false)} className="sidebar-close"><X size={17} /></button></div><div className="demo-mode"><span className="pulse-dot" /> DEMO MODE <small>Local data only</small></div><nav className="admin-nav">{navItems.map(({ label, icon: Icon }) => <button className={section === label ? 'active' : ''} onClick={() => { setSection(label); setMobileSidebar(false); }} key={label}><Icon size={17} /> {label}<ChevronRight size={14} /></button>)}</nav><div className="sidebar-bottom"><button onClick={onOpenPublic}><Globe2 size={16} /> View public website</button><button onClick={handleReset}><RotateCcw size={16} /> Reset demo data</button><div className="profile-chip"><span>WP</span><div><strong>{role} view</strong><small>Demo workspace</small></div><ChevronDown size={14} /></div></div></aside><div className="admin-main"><header className="admin-header"><button className="mobile-menu admin-menu" onClick={() => setMobileSidebar(true)}><Menu /></button><div><span className="admin-kicker">White Palace / {section}</span><h1>{section === 'Overview' ? 'Good morning, team.' : section}</h1></div><div className="admin-actions"><div className="role-switcher"><button className={role === 'Owner' ? 'active' : ''} onClick={() => setRole('Owner')}>Owner</button><button className={role === 'Manager' ? 'active' : ''} onClick={() => setRole('Manager')}>Manager</button></div><button className="notification-button" aria-label="Notifications"><Bell size={18} /><span>3</span></button><button className="avatar">AM</button></div></header><div className="admin-content">{section === 'Overview' && <Overview data={data} confirmedRevenue={confirmedRevenue} onNavigate={setSection} />}{section === 'Customer enquiries' && <EnquiriesView enquiries={filteredEnquiries} allEnquiries={data.enquiries} search={search} setSearch={setSearch} filter={filter} setFilter={setFilter} selected={selectedEnquiry} setSelected={setSelectedEnquiry} updateEnquiry={updateEnquiry} showToast={showToast} />}{section === 'Lead pipeline' && <PipelineView enquiries={data.enquiries} updateEnquiry={updateEnquiry} />}{section === 'Booking calendar' && <BookingView data={data} updateData={updateData} showToast={showToast} />}{section === 'Venue visits' && <VisitsView data={data} updateData={updateData} showToast={showToast} />}{section === 'Wedding packages' && <AdminPackages showToast={showToast} />}{section === 'Revenue booster' && <RevenueBooster data={data} offers={data.offers} offerForm={offerForm} setOfferForm={setOfferForm} addOffer={addOffer} updateData={updateData} showToast={showToast} />}{section === 'Follow-ups' && <FollowUps data={data} showToast={showToast} />}{section === 'Analytics' && <Analytics data={data} simulator={simulator} setSimulator={setSimulator} simulatorBookings={simulatorBookings} simulatorRevenue={simulatorRevenue} simulatorContribution={simulatorContribution} />}{section === 'Website settings' && <WebsiteSettings data={data} updateData={updateData} headline={settingsHeadline} setHeadline={setSettingsHeadline} showToast={showToast} />}</div></div></div>;
}

function Overview({ data, confirmedRevenue, onNavigate }: { data: DemoData; confirmedRevenue: number; onNavigate: (section: string) => void }) {
  const kpis = [{ label: 'Total enquiries', value: data.enquiries.length + 120, change: '+18.6%', icon: Users, positive: true }, { label: 'Hot leads', value: data.enquiries.filter((item) => item.score >= 80).length + 18, change: '+12.4%', icon: Flame, positive: true }, { label: 'Venue visits', value: data.visits.length + 14, change: '+8.2%', icon: MapPin, positive: true }, { label: 'Confirmed bookings', value: data.bookings.filter((item) => item.status === 'Confirmed').length + 8, change: '+16.7%', icon: CalendarDays, positive: true }];
  return <><div className="welcome-banner"><div><span className="eyebrow">Monday, 12 January 2026</span><h2>Turn every open date into a <em>beautiful possibility.</em></h2><p>Your growth workspace is ready with synthetic demonstration data.</p></div><button className="button gold" onClick={() => onNavigate('Revenue booster')}>Open revenue booster <ArrowUpRight size={15} /></button></div><div className="kpi-grid">{kpis.map(({ label, value, change, icon: Icon, positive }) => <div className="kpi-card" key={label}><div className="kpi-top"><span>{label}</span><Icon size={18} /></div><strong>{value.toLocaleString('en-IN')}</strong><small className={positive ? 'positive' : ''}><ArrowUpRight size={13} /> {change} <span>vs last month</span></small></div>)}</div><div className="overview-grid"><div className="panel chart-panel"><div className="panel-heading"><div><span className="panel-kicker">Demand signal</span><h3>Enquiries & bookings</h3></div><select><option>Last 6 months</option></select></div><div className="chart-legend"><span><i className="chart-line enquiries-line" /> Enquiries</span><span><i className="chart-line booking-line" /> Bookings</span></div><div className="line-chart"><div className="chart-y"><span>60</span><span>40</span><span>20</span><span>0</span></div><div className="chart-plot"><div className="grid-lines"><i /><i /><i /><i /></div><svg viewBox="0 0 600 190" preserveAspectRatio="none" aria-label="Enquiry trend chart"><polyline points="0,130 100,100 200,112 300,62 400,78 500,25 600,43" fill="none" stroke="#c5a059" strokeWidth="3" /><polyline points="0,166 100,156 200,160 300,140 400,145 500,126 600,132" fill="none" stroke="#641e2b" strokeWidth="3" /></svg><div className="chart-x"><span>Aug</span><span>Sep</span><span>Oct</span><span>Nov</span><span>Dec</span><span>Jan</span><span>Feb</span></div></div></div></div><div className="panel funnel-panel"><div className="panel-heading"><div><span className="panel-kicker">Conversion health</span><h3>Lead funnel</h3></div><MoreHorizontal size={18} /></div><div className="funnel"><div style={{ width: '100%' }}><span>All enquiries <strong>128</strong></span></div><div style={{ width: '78%' }}><span>Contacted <strong>96</strong></span></div><div style={{ width: '57%' }}><span>Visit scheduled <strong>54</strong></span></div><div style={{ width: '38%' }}><span>Quotation sent <strong>31</strong></span></div><div style={{ width: '22%' }}><span>Confirmed <strong>12</strong></span></div></div><div className="funnel-foot"><span>Overall conversion</span><strong>9.4%</strong></div></div></div><div className="dashboard-lower"><div className="panel table-panel"><div className="panel-heading"><div><span className="panel-kicker">Needs attention</span><h3>Recent enquiries</h3></div><button className="text-button" onClick={() => onNavigate('Customer enquiries')}>View all <ArrowRight size={14} /></button></div><div className="mini-table">{data.enquiries.slice(0, 4).map((enquiry) => <div className="mini-row" key={enquiry.id}><div className="table-avatar">{enquiry.name.split(' ').map((part) => part[0]).join('').slice(0, 2)}</div><div><strong>{enquiry.name}</strong><small>{enquiry.event} · {enquiry.venue.split(' ')[0]}</small></div><span className={`status-pill ${enquiry.status.toLowerCase().replace(/ /g, '-')}`}>{enquiry.status}</span><strong className="row-score">{enquiry.score}</strong></div>)}</div></div><div className="panel revenue-panel"><div className="panel-heading"><div><span className="panel-kicker">Confirmed value</span><h3>Booking revenue</h3></div><TrendingUp size={18} /></div><div className="revenue-total">{formatInr(confirmedRevenue)}<small>+24.8% vs last period</small></div><div className="revenue-bars"><span style={{ height: '40%' }} /><span style={{ height: '55%' }} /><span style={{ height: '48%' }} /><span style={{ height: '68%' }} /><span style={{ height: '63%' }} /><span style={{ height: '90%' }} /><span style={{ height: '76%' }} /></div><div className="bar-labels"><span>Aug</span><span>Sep</span><span>Oct</span><span>Nov</span><span>Dec</span><span>Jan</span><span>Feb</span></div></div></div></>;
}

function EnquiriesView({ enquiries, allEnquiries, search, setSearch, filter, setFilter, selected, setSelected, updateEnquiry, showToast }: { enquiries: Enquiry[]; allEnquiries: Enquiry[]; search: string; setSearch: (value: string) => void; filter: EnquiryStatus | 'All'; setFilter: (value: EnquiryStatus | 'All') => void; selected: Enquiry | null; setSelected: (value: Enquiry | null) => void; updateEnquiry: (id: string, patch: Partial<Enquiry>) => void; showToast: (message: string) => void }) {
  return <><div className="page-toolbar"><div><p className="panel-kicker">Relationship workspace</p><h2>Customer enquiries <span>{allEnquiries.length + 120}</span></h2></div><button className="button dark"><Download size={15} /> Export CSV</button></div><div className="filter-bar"><div className="search-input"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search names, venues or event types" /></div><div className="filter-select"><Filter size={15} /><select value={filter} onChange={(event) => setFilter(event.target.value as EnquiryStatus | 'All')}><option>All</option>{['New', 'Contacted', 'Visit Scheduled', 'Quotation Sent', 'Negotiation', 'Confirmed'].map((status) => <option key={status}>{status}</option>)}</select></div><span className="filter-result">{enquiries.length} visible</span></div><div className="panel full-table-panel"><table><thead><tr><th>Customer</th><th>Event</th><th>Preferred date</th><th>Venue</th><th>Guests</th><th>Lead score</th><th>Status</th><th /></tr></thead><tbody>{enquiries.map((enquiry) => <tr key={enquiry.id}><td><div className="table-person"><span className="table-avatar">{enquiry.name.split(' ').map((part) => part[0]).join('').slice(0, 2)}</span><div><strong>{enquiry.name}</strong><small>{enquiry.id} · {enquiry.source}</small></div></div></td><td>{enquiry.event}</td><td>{formatDate(enquiry.date)}</td><td>{enquiry.venue.replace('Grand Convention Hall', 'Grand Hall').replace('Royal Banquet Hall', 'Royal Hall')}</td><td>{enquiry.guests}</td><td><span className={`score ${enquiry.score >= 80 ? 'hot' : enquiry.score >= 50 ? 'warm' : 'new'}`}><Flame size={12} /> {enquiry.score}</span></td><td><select className={`inline-status ${enquiry.status.toLowerCase().replace(/ /g, '-')}`} value={enquiry.status} onChange={(event) => { updateEnquiry(enquiry.id, { status: event.target.value as EnquiryStatus }); showToast('Lead status updated'); }}>{['New', 'Contacted', 'Visit Scheduled', 'Quotation Sent', 'Negotiation', 'Confirmed', 'Completed'].map((status) => <option key={status}>{status}</option>)}</select></td><td><button className="row-action" onClick={() => setSelected(enquiry)} aria-label="View enquiry"><Eye size={16} /></button></td></tr>)}</tbody></table>{enquiries.length === 0 && <div className="empty-state"><Search size={22} /><h3>No enquiries match</h3><p>Try another search or clear the filters.</p></div>}</div>{selected && <div className="detail-drawer"><button className="drawer-close" onClick={() => setSelected(null)}><X size={18} /></button><span className="panel-kicker">Enquiry {selected.id}</span><h2>{selected.name}</h2><span className={`status-pill ${selected.status.toLowerCase().replace(/ /g, '-')}`}>{selected.status}</span><div className="detail-score"><div><span>Lead score</span><strong>{selected.score}<small>/100</small></strong></div><span className="score-reason">{selected.score >= 80 ? 'High intent — date and budget align' : 'Nurture opportunity — complete the brief'}</span></div><dl><div><dt>Event</dt><dd>{selected.event}</dd></div><div><dt>Preferred date</dt><dd>{formatDate(selected.date)}</dd></div><div><dt>Venue</dt><dd>{selected.venue}</dd></div><div><dt>Guests</dt><dd>{selected.guests}</dd></div><div><dt>Budget</dt><dd>{selected.budget}</dd></div><div><dt>Source</dt><dd>{selected.source}</dd></div></dl><div className="drawer-note"><span>Internal note</span><p>{selected.note || 'No notes yet. Add a note after the next conversation.'}</p><button className="text-button" onClick={() => { updateEnquiry(selected.id, { note: 'Demo note: follow up with a tailored venue walk-through.' }); setSelected({ ...selected, note: 'Demo note: follow up with a tailored venue walk-through.' }); showToast('Internal note added'); }}>+ Add demo note</button></div><div className="drawer-actions"><button className="button dark" onClick={() => { updateEnquiry(selected.id, { status: 'Visit Scheduled' }); setSelected({ ...selected, status: 'Visit Scheduled' }); showToast('Lead moved to visit scheduled'); }}>Schedule visit <CalendarDays size={15} /></button><button className="button outline-dark" onClick={() => showToast('Demo WhatsApp link prepared')}>WhatsApp <MessageCircle size={15} /></button></div></div>}</>;
}

function PipelineView({ enquiries, updateEnquiry }: { enquiries: Enquiry[]; updateEnquiry: (id: string, patch: Partial<Enquiry>) => void }) {
  const columns: EnquiryStatus[] = ['New', 'Contacted', 'Visit Scheduled', 'Quotation Sent', 'Negotiation', 'Confirmed'];
  return <><div className="page-toolbar"><div><p className="panel-kicker">A clear next step for every conversation</p><h2>Lead pipeline</h2></div><span className="demo-note"><Target size={15} /> Rule-based score · fictional data</span></div><div className="pipeline-board">{columns.map((column) => <div className="pipeline-column" key={column}><div className="pipeline-heading"><span>{column}</span><strong>{enquiries.filter((enquiry) => enquiry.status === column).length}</strong></div>{enquiries.filter((enquiry) => enquiry.status === column).map((enquiry) => <article className="lead-card" key={enquiry.id}><div className="lead-card-top"><span className={`score ${enquiry.score >= 80 ? 'hot' : enquiry.score >= 50 ? 'warm' : 'new'}`}><Flame size={11} /> {enquiry.score}</span><MoreHorizontal size={15} /></div><strong>{enquiry.name}</strong><small>{enquiry.event} · {enquiry.guests} guests</small><div><span>{enquiry.venue.replace('Grand Convention Hall', 'Grand Hall')}</span><span>{formatDate(enquiry.date)}</span></div><select value={enquiry.status} onChange={(event) => updateEnquiry(enquiry.id, { status: event.target.value as EnquiryStatus })}>{columns.map((status) => <option key={status}>{status}</option>)}</select></article>)}</div>)}</div></>;
}

function BookingView({ data, updateData, showToast }: { data: DemoData; updateData: (next: DemoData) => void; showToast: (message: string) => void }) {
  const [month, setMonth] = useState('January 2026');
  const [newBooking, setNewBooking] = useState({ venue: venues[0].name, date: '2026-02-28', slot: 'Evening' as Booking['slot'], customer: 'Demo customer', amount: 400000 });
  const addBooking = () => { const booking: Booking = { id: makeId('BK'), venue: newBooking.venue, date: newBooking.date, slot: newBooking.slot, customer: newBooking.customer, status: 'Tentative', amount: newBooking.amount, advance: 0 }; updateData({ ...data, bookings: [booking, ...data.bookings] }); showToast('Tentative booking added to availability'); };
  const updateBooking = (id: string, patch: Partial<Booking>) => updateData({ ...data, bookings: data.bookings.map((booking) => booking.id === id ? { ...booking, ...patch } : booking) });
  return <><div className="page-toolbar"><div><p className="panel-kicker">One calendar, one source of truth</p><h2>Booking calendar</h2></div><button className="button dark" onClick={addBooking}><Plus size={15} /> Add demo booking</button></div><div className="booking-layout"><div className="panel booking-calendar-panel"><div className="calendar-head"><button className="icon-button"><ArrowLeft size={16} /></button><h3>{month}</h3><button className="icon-button"><ArrowRight size={16} /></button></div><div className="calendar-week"><span>Sun</span><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span></div><div className="calendar-grid">{Array.from({ length: 35 }, (_, index) => { const day = index - 3; const dayString = day > 0 && day <= 31 ? `2026-01-${String(day).padStart(2, '0')}` : ''; const booked = data.bookings.find((booking) => booking.date === dayString && booking.status !== 'Cancelled'); return <div className={`calendar-day ${!dayString ? 'blank' : ''} ${booked?.status.toLowerCase() ?? ''}`} key={index}><span>{dayString ? day : ''}</span>{booked && <small>{booked.venue.replace('Grand Convention Hall', 'Grand Hall').replace('Royal Banquet Hall', 'Royal Hall').replace('Rooftop Terrace', 'Rooftop')}</small>}</div>; })}</div><div className="calendar-legend"><span><i className="available" /> Available</span><span><i className="tentative" /> Tentative</span><span><i className="booked" /> Confirmed</span></div></div><div className="panel booking-list-panel"><div className="panel-heading"><div><span className="panel-kicker">Upcoming</span><h3>Booking requests</h3></div><span className="count-badge">{data.bookings.length}</span></div>{data.bookings.slice(0, 5).map((booking) => <div className="booking-row" key={booking.id}><div className="booking-date"><strong>{new Date(`${booking.date}T12:00:00`).toLocaleDateString('en-IN', { day: '2-digit' })}</strong><small>{new Date(`${booking.date}T12:00:00`).toLocaleDateString('en-IN', { month: 'short' })}</small></div><div><strong>{booking.customer}</strong><small>{booking.venue} · {booking.slot}</small></div><div className="booking-row-right"><strong>{formatInr(booking.amount)}</strong><select className={`inline-status ${booking.status.toLowerCase()}`} value={booking.status} onChange={(event) => { updateBooking(booking.id, { status: event.target.value as Booking['status'] }); showToast('Booking status updated'); }}><option>Requested</option><option>Tentative</option><option>Confirmed</option><option>Completed</option><option>Cancelled</option></select></div></div>)}</div></div><div className="panel add-booking-panel"><div><span className="panel-kicker">Quick entry</span><h3>Add a tentative demo booking</h3></div><div className="quick-form"><select value={newBooking.venue} onChange={(event) => setNewBooking({ ...newBooking, venue: event.target.value })}>{venues.map((venue) => <option key={venue.name}>{venue.name}</option>)}</select><input type="date" value={newBooking.date} onChange={(event) => setNewBooking({ ...newBooking, date: event.target.value })} /><select value={newBooking.slot} onChange={(event) => setNewBooking({ ...newBooking, slot: event.target.value as Booking['slot'] })}><option>Morning</option><option>Evening</option><option>Full day</option></select><input value={newBooking.customer} onChange={(event) => setNewBooking({ ...newBooking, customer: event.target.value })} /><input type="number" value={newBooking.amount} onChange={(event) => setNewBooking({ ...newBooking, amount: Number(event.target.value) })} /><button className="button gold" onClick={addBooking}>Save booking <Check size={15} /></button></div></div></>;
}

function VisitsView({ data, updateData, showToast }: { data: DemoData; updateData: (next: DemoData) => void; showToast: (message: string) => void }) {
  return <><div className="page-toolbar"><div><p className="panel-kicker">Make the first hello count</p><h2>Venue visits</h2></div><span className="demo-note"><Clock3 size={15} /> {data.visits.filter((visit) => visit.status !== 'Completed').length} upcoming requests</span></div><div className="visits-grid">{data.visits.map((visit) => <div className="panel visit-card" key={visit.id}><div className="visit-top"><div className="booking-date"><strong>{new Date(`${visit.date}T12:00:00`).toLocaleDateString('en-IN', { day: '2-digit' })}</strong><small>{new Date(`${visit.date}T12:00:00`).toLocaleDateString('en-IN', { month: 'short' })}</small></div><span className={`status-pill ${visit.status.toLowerCase()}`}>{visit.status}</span></div><h3>{visit.name}</h3><p><Clock3 size={14} /> {visit.time} · {visit.venue}</p><div className="visit-actions"><button className="button outline-dark" onClick={() => { updateData({ ...data, visits: data.visits.map((item) => item.id === visit.id ? { ...item, status: 'Confirmed' } : item) }); showToast('Visit marked as confirmed'); }}>Confirm visit</button><button className="icon-button"><MoreHorizontal size={17} /></button></div></div>)}</div></>;

}

function AdminPackages({ showToast }: { showToast: (message: string) => void }) {
  return <><div className="page-toolbar"><div><p className="panel-kicker">Owner-editable directions</p><h2>Wedding packages</h2></div><button className="button dark" onClick={() => showToast('Package editor opened in demo mode')}><Plus size={15} /> Add package</button></div><div className="admin-package-grid">{packages.map((item) => <div className={`panel admin-package ${item.featured ? 'featured' : ''}`} key={item.id}><div className="admin-package-top"><span className="panel-kicker">{item.eyebrow}</span><button className="row-action"><MoreHorizontal size={16} /></button></div><h3>{item.name}</h3><strong>{formatInr(item.price)}</strong><p>{item.description}</p><ul>{item.inclusions.map((inclusion) => <li key={inclusion}><Check size={14} /> {inclusion}</li>)}</ul><button className="text-button" onClick={() => showToast(`${item.name} editor opened`)}>Edit package <ArrowUpRight size={14} /></button></div>)}</div></>;
}

function RevenueBooster({ data, offers, offerForm, setOfferForm, addOffer, updateData, showToast }: { data: DemoData; offers: Offer[]; offerForm: { venue: string; date: string; original: number; discount: number }; setOfferForm: (value: { venue: string; date: string; original: number; discount: number }) => void; addOffer: () => void; updateData: (next: DemoData) => void; showToast: (message: string) => void }) {
  const promotional = offerForm.original * (1 - offerForm.discount / 100);
  return <><div className="page-toolbar"><div><p className="panel-kicker">Signature growth feature</p><h2>Palace Revenue Booster</h2></div><span className="demo-note"><Flame size={15} /> Turn empty dates into revenue</span></div><div className="booster-hero"><div><span className="eyebrow light">The opportunity</span><h3>Every open date has<br /><em>a story waiting.</em></h3><p>Select an available date, shape the offer and publish it to the public website in one considered move.</p></div><div className="opportunity-number"><span>Potential date revenue</span><strong>{formatInr(270000)}</strong><small>if one promoted date converts</small></div></div><div className="booster-layout"><div className="panel offer-builder"><div className="panel-heading"><div><span className="panel-kicker">Create an offer</span><h3>Make a date feel special</h3></div><Sparkles size={18} /></div><label>Venue<select value={offerForm.venue} onChange={(event) => setOfferForm({ ...offerForm, venue: event.target.value })}>{venues.map((venue) => <option key={venue.name}>{venue.name}</option>)}</select></label><label>Available date<input type="date" value={offerForm.date} onChange={(event) => setOfferForm({ ...offerForm, date: event.target.value })} /></label><div className="calc-two-col"><label>Original price<input type="number" value={offerForm.original} onChange={(event) => setOfferForm({ ...offerForm, original: Number(event.target.value) })} /></label><label>Discount %<input type="number" min="0" max="50" value={offerForm.discount} onChange={(event) => setOfferForm({ ...offerForm, discount: Number(event.target.value) })} /></label></div><div className="offer-preview"><span>Promotional price</span><strong>{formatInr(promotional)}</strong><small>Saving {formatInr(offerForm.original - promotional)} · valid for {formatDate(offerForm.date)}</small></div><button className="button gold full" onClick={addOffer}>Publish demo offer <Send size={15} /></button><small className="form-disclaimer">Publishing makes this offer appear in the public Special Celebration Dates section.</small></div><div className="panel published-offers"><div className="panel-heading"><div><span className="panel-kicker">Live on concept website</span><h3>Published offers</h3></div><span className="count-badge">{offers.filter((offer) => offer.published).length}</span></div>{offers.map((offer) => <div className="published-row" key={offer.id}><div className="published-date"><strong>{new Date(`${offer.date}T12:00:00`).toLocaleDateString('en-IN', { day: '2-digit' })}</strong><small>{new Date(`${offer.date}T12:00:00`).toLocaleDateString('en-IN', { month: 'short' })}</small></div><div><strong>{offer.title}</strong><small>{offer.venue} · {offer.discount}% saving</small></div><button className="row-action" onClick={() => { updateData({ ...data, offers: offers.filter((item) => item.id !== offer.id) }); showToast('Offer removed from demo website'); }}><X size={15} /></button></div>)}</div></div></>;
}

function FollowUps({ data, showToast }: { data: DemoData; showToast: (message: string) => void }) {
  const items = [{ icon: MessageCircle, title: 'New enquiries requiring response', count: data.enquiries.filter((item) => item.status === 'New').length + 4, copy: 'Respond within the first 15 minutes for the strongest signal.' }, { icon: CalendarDays, title: 'Upcoming venue visits', count: data.visits.filter((item) => item.status !== 'Completed').length, copy: 'Confirm arrival details and prepare a tailored walkthrough.' }, { icon: FileText, title: 'Pending quotations', count: data.enquiries.filter((item) => item.status === 'Quotation Sent').length + 8, copy: 'A considered follow-up can turn a quote into a conversation.' }, { icon: Receipt, title: 'Pending booking advances', count: 3, copy: 'Demo reminders are prepared but never sent automatically.' }];
  return <><div className="page-toolbar"><div><p className="panel-kicker">The next thoughtful touch</p><h2>Follow-ups</h2></div><span className="demo-note"><Bell size={15} /> Simulated queue</span></div><div className="followup-grid">{items.map(({ icon: Icon, title, count, copy }) => <div className="panel followup-card" key={title}><div className="followup-icon"><Icon size={18} /></div><strong>{count}</strong><h3>{title}</h3><p>{copy}</p><button className="text-button" onClick={() => showToast('Simulated follow-up prepared — nothing was sent')}>Simulate follow-up <ArrowUpRight size={14} /></button></div>)}</div><div className="panel message-templates"><div className="panel-heading"><div><span className="panel-kicker">Ready when you are</span><h3>Message templates</h3></div><Copy size={17} /></div><div className="template-row"><div><strong>Enquiry acknowledgement</strong><small>“Thank you for considering White Palace...”</small></div><button className="button outline-dark" onClick={() => showToast('Template copied to demo clipboard')}>Copy <Copy size={14} /></button></div><div className="template-row"><div><strong>Venue visit confirmation</strong><small>“We look forward to welcoming you to the palace...”</small></div><button className="button outline-dark" onClick={() => showToast('Template copied to demo clipboard')}>Copy <Copy size={14} /></button></div><div className="template-row"><div><strong>Quotation follow-up</strong><small>“We wanted to make sure the details felt right...”</small></div><button className="button outline-dark" onClick={() => showToast('Template copied to demo clipboard')}>Copy <Copy size={14} /></button></div></div></>;
}

function Analytics({ data, simulator, setSimulator, simulatorBookings, simulatorRevenue, simulatorContribution }: { data: DemoData; simulator: { visitors: number; enquiryRate: number; bookingRate: number; average: number; investment: number; margin: number }; setSimulator: (value: { visitors: number; enquiryRate: number; bookingRate: number; average: number; investment: number; margin: number }) => void; simulatorBookings: number; simulatorRevenue: number; simulatorContribution: number }) {
  const update = (key: keyof typeof simulator, value: number) => setSimulator({ ...simulator, [key]: value });
  return <><div className="page-toolbar"><div><p className="panel-kicker">Signals, not guarantees</p><h2>Analytics & opportunity</h2></div><span className="demo-note"><BarChart3 size={15} /> Synthetic data · Jan 2026</span></div><div className="analytics-kpi-grid"><div className="panel analytics-kpi"><span>Enquiries this month</span><strong>{data.enquiries.length + 22}</strong><small><ArrowUpRight size={13} /> 18.6% vs last month</small></div><div className="panel analytics-kpi"><span>Occupancy rate</span><strong>64%</strong><small><ArrowUpRight size={13} /> 7.2% vs last month</small></div><div className="panel analytics-kpi"><span>Avg. response time</span><strong>18m</strong><small><ArrowDownRight size={13} /> 24% faster</small></div><div className="panel analytics-kpi"><span>Revenue per lead</span><strong>₹28.1k</strong><small><ArrowUpRight size={13} /> 11.4% vs last month</small></div></div><div className="simulator-layout"><div className="panel simulator-card"><div className="panel-heading"><div><span className="panel-kicker">Revenue opportunity simulator</span><h3>What could the next month hold?</h3></div><Target size={18} /></div><p className="simulator-intro">Adjust the assumptions to model a possible outcome for an improved digital journey. Every projection is hypothetical.</p><Slider label="Monthly website visitors" value={simulator.visitors} min={200} max={5000} suffix=" visitors" onChange={(value) => update('visitors', value)} /><Slider label="Visitor → enquiry" value={simulator.enquiryRate} min={1} max={15} suffix="%" onChange={(value) => update('enquiryRate', value)} /><Slider label="Enquiry → booking" value={simulator.bookingRate} min={1} max={30} suffix="%" onChange={(value) => update('bookingRate', value)} /><Slider label="Average booking value" value={simulator.average} min={100000} max={1000000} step={50000} suffix="" onChange={(value) => update('average', value)} formatValue={formatInr} /><div className="simulator-results"><div><span>Estimated enquiries</span><strong>{Math.round(simulator.visitors * simulator.enquiryRate / 100)}</strong></div><div><span>Estimated bookings</span><strong>{simulatorBookings}</strong></div><div><span>Potential revenue</span><strong>{formatInr(simulatorRevenue)}</strong></div><div><span>Contribution</span><strong>{formatInr(simulatorContribution)}</strong></div></div></div><div className="panel scenario-card"><div className="panel-heading"><div><span className="panel-kicker">Three possible directions</span><h3>Scenario view</h3></div><Sparkles size={18} /></div>{[{ label: 'Conservative', factor: 0.6, color: 'beige' }, { label: 'Expected', factor: 1, color: 'gold' }, { label: 'Optimistic', factor: 1.5, color: 'burgundy' }].map((scenario) => <div className="scenario-row" key={scenario.label}><div><span className={`scenario-dot ${scenario.color}`} /><strong>{scenario.label}</strong></div><div><strong>{formatInr(simulatorRevenue * scenario.factor)}</strong><small>{Math.round(simulatorBookings * scenario.factor)} bookings</small></div></div>)}<div className="hypothetical-note"><Sparkles size={15} /> These are planning assumptions, not a promise of results.</div></div></div></>;
}

function Slider({ label, value, min, max, step = 1, suffix, onChange, formatValue = (number: number) => `${number.toLocaleString('en-IN')}${suffix}` }: { label: string; value: number; min: number; max: number; step?: number; suffix: string; onChange: (value: number) => void; formatValue?: (value: number) => string }) {
  return <label className="slider-row"><span>{label}<strong>{formatValue(value)}</strong></span><input type="range" min={min} max={max} step={step} value={value} onChange={(event) => onChange(Number(event.target.value))} /></label>;
}

function WebsiteSettings({ data, updateData, headline, setHeadline, showToast }: { data: DemoData; updateData: (next: DemoData) => void; headline: string; setHeadline: (value: string) => void; showToast: (message: string) => void }) {
  return <><div className="page-toolbar"><div><p className="panel-kicker">Small edits, visible impact</p><h2>Website settings</h2></div><span className="demo-note"><Settings2 size={15} /> Local demo content</span></div><div className="settings-layout"><div className="panel settings-card"><div className="panel-heading"><div><span className="panel-kicker">Homepage content</span><h3>Shape the first impression</h3></div><Eye size={17} /></div><label>Hero headline<textarea rows={3} value={headline} onChange={(event) => setHeadline(event.target.value)} /></label><p className="form-disclaimer">Changes are reflected on the public website in this browser only.</p><button className="button gold" onClick={() => { updateData({ ...data, headline }); showToast('Homepage headline updated'); }}>Save website changes <Check size={15} /></button></div><div className="panel settings-card"><div className="panel-heading"><div><span className="panel-kicker">Business display</span><h3>Owner approval checklist</h3></div><LockKeyhole size={17} /></div>{['Replace illustrative imagery', 'Verify venue capacities', 'Approve indicative pricing', 'Connect production enquiry flow', 'Add approved social links'].map((item, index) => <label className="checklist-item" key={item}><input type="checkbox" defaultChecked={index < 2} /><span>{item}</span><small>{index < 2 ? 'In progress' : 'To review'}</small></label>)}</div></div></>;
}

export default App;

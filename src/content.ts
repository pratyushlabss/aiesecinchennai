import life1 from './assets/photos/life-1.jpg'
import life2 from './assets/photos/life-2.jpg'
// Home page copy, taken from the Figma file "AIESEC in Chennai, Recruitments 27.1".

export const navLinks = [
  { label: 'About', id: 'about' },
  { label: 'What we do', id: 'what-we-do' },
  { label: 'Teams', id: 'teams' },
  { label: 'Life at AIESEC', id: 'life' },
  { label: 'Partners', id: 'partners' },
  { label: 'Contact', id: 'contact' },
]

export const programmes = [
  { title: 'Global Volunteer', body: 'Volunteer abroad on a social project linked to the UN Sustainable Development Goals.' },
  { title: 'Global Talent', body: 'Work as an intern abroad and get real experience in a company.' },
  { title: 'Global Teacher', body: 'Teach in a classroom abroad and grow as a leader while you do it.' },
]

export type TeamId = 'ogx' | 'icx' | 'bd' | 'marketing' | 'not-sure'

export const teams: { id: Exclude<TeamId, 'not-sure'>; name: string; intro: string; points: string[] }[] = [
  {
    id: 'ogx',
    name: 'Outgoing Global Exchanges',
    intro: 'Help students and recent graduates find professional and volunteering opportunities abroad.',
    points: [
      'Talk to students who want to go abroad',
      'Match them with the right opportunity',
      'Support them from application to departure',
    ],
  },
  {
    id: 'icx',
    name: 'Incoming Global Exchanges',
    intro: 'Help international students and young professionals find internships and volunteering here.',
    points: ['Find places in Chennai to host them', 'Interview and select applicants', 'Welcome them to the city'],
  },
  {
    id: 'bd',
    name: 'Business Development',
    intro: 'Find business opportunities and build partnerships.',
    points: ['Reach out to companies', 'Pitch ideas in meetings', 'Look after partners over time'],
  },
  {
    id: 'marketing',
    name: 'Marketing',
    intro: 'Build university partnerships and run campaigns.',
    points: ['Plan campaigns on campus and online', 'Create posts, photos and videos', 'Work with colleges across the city'],
  },
]

export const teamOptions: { value: TeamId; label: string }[] = [
  ...teams.map((t) => ({ value: t.id, label: t.name })),
  { value: 'not-sure', label: 'Not sure yet' },
]

// TODO (Read me): check these five numbers. AIESEC's site says 5,000+ partner organisations; the booklet says 7,000+.
export const numbers = [
  { number: '34,000+', label: 'active members' },
  { number: '7,000+', label: 'partner organisations' },
  { number: '100+', label: 'countries and territories' },
  { number: '30,000+', label: 'experiences every year' },
  { number: '2,500,000+', label: 'candidates' },
]

export const benefits = [
  'Local, regional, national and international conferences',
  'Discounts on exchange programmes',
  'A letter of experience',
  'Leadership development',
  'Networking with companies and universities',
]

export const values = [
  { title: 'Demonstrating integrity', body: 'We do what is right, even when it is harder.' },
  { title: 'Striving for excellence', body: 'We take on challenges that help us grow.' },
  { title: 'Enjoying participation', body: 'We bring energy to everything we join.' },
  { title: 'Acting sustainably', body: 'We think about the people who come after us.' },
  { title: 'Activating leadership', body: 'We lead by example and help others lead.' },
  { title: 'Living diversity', body: 'We welcome every background and point of view.' },
]

// Captions are still "Caption to come" in Figma, so none are shown yet. Add one (two lines at most) when ready.
export const gallery: { brief: string; alt: string; caption?: string; photo?: string; focus?: string }[] = [
  { brief: 'Team day', alt: 'AIESEC in Chennai members posing together on an indoor court', photo: life1, focus: '30% 65%' },
  { brief: 'Team event', alt: 'AIESEC in Chennai members sitting together at an event', photo: life2, focus: '50% 80%' },
]

export const orgServices = [
  { title: 'Host volunteers', body: 'NGOs and schools can bring in international volunteers for their projects.' },
  { title: 'Hire interns', body: 'Companies can hire international interns in areas like IT, marketing and business.' },
  { title: 'Hire teachers', body: 'Schools can welcome teachers from other countries into their classrooms.' },
]

// Names are shown as text until approved logos arrive.
export const universityPartners = [
  'SRM',
  'Stella Maris College',
  'Chennai Institute of Technology',
  'KPR Institute of Engineering and Technology',
  'Sathyabama',
  'L V Prasad College of Media Studies',
]

export const joinSteps = ['Register', 'Pay ₹350 by UPI', 'Our team confirms you']

// TODO: real contact details
export const contacts = [
  { name: '[Contact name]', role: '[Role]', phone: '[Phone number]', email: '[Email]' },
  { name: '[Contact name]', role: '[Role]', phone: '[Phone number]', email: '[Email]' },
]

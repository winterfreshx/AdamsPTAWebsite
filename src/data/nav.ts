import { bigGive } from './announcements';
import { links } from './links';

export type NavLink = { label: string; href: string; description?: string };
export type NavGroup = { label: string; items: NavLink[] };

export const nav: NavGroup[] = [
  {
    label: 'About',
    items: [
      { label: 'About Our PTA', href: '/about-our-pta', description: 'Who we are and our exec board' },
      { label: 'PTA Membership', href: '/pta-membership', description: 'Join for $16, or free by scholarship' },
      { label: 'Volunteer', href: '/volunteering', description: 'Big roles, small tasks, SPS sign-up' },
      { label: 'Staff Appreciation', href: '/we-appreciate-adams', description: 'Celebrate our teachers & staff' },
      { label: 'Future Families', href: '/prospective-families', description: 'Kindergarten & new-student tours' },
    ],
  },
  {
    label: 'Give',
    items: [
      { label: 'Fundraising', href: '/fundraising', description: 'Where every dollar goes' },
      { label: 'The Big Give', href: '/big-give', description: 'Our October giving campaign' },
      { label: 'Moveathon', href: '/moveathon', description: 'Our spring FUNraiser' },
      { label: 'Corporate Matching', href: '/corporate-matching', description: 'Double your gift' },
      { label: 'Everyday Giving', href: '/everyday-giving', description: 'Box Tops, Fred Meyer & more' },
      { label: 'Pay for School Supplies', href: '/pay-for-school-supplies', description: 'Chip in for class supplies' },
      { label: 'Readerboard Request', href: '/reader-board-request-1', description: 'Put your message on the sign' },
    ],
  },
  {
    label: 'Community',
    items: [
      { label: 'Resources & Contacts', href: '/resources', description: 'Links, inboxes, grade reps' },
      { label: 'Konstella App', href: '/communications-app', description: 'Our parent communication app' },
      { label: 'Parent Night Out', href: '/parent-night-out', description: 'Friday fun nights at Adams' },
      { label: 'PTA Calendar', href: '/#calendar', description: 'Meetings & events' },
    ],
  },
  {
    // These live on the Adams Hub, a separate site, so they open in a new tab with the external-link icon.
    label: 'After-School',
    items: [
      { label: 'Programs & Registration', href: links.afterSchoolHub, description: 'Browse and sign up for classes' },
      { label: 'Schedule', href: links.afterSchoolSchedule, description: 'When and where programs meet' },
      { label: 'My Account', href: links.afterSchoolAccount, description: "Your family's registrations" },
    ],
  },
];

// During the Big Give the Donate button goes to the campaign page; otherwise to Fundraising.
// The switch happens in the browser (see schedule.ts), so it doesn't depend on a rebuild.
export const donateCta = { label: 'Donate', window: bigGive.window, during: '/big-give', otherwise: '/fundraising' };

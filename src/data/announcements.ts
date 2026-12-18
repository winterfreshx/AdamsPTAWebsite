import { links } from './links';
import type Icon from '../components/Icon.astro';
import type { DateWindow } from './schedule';

// Seasonal campaigns. Their date windows drive the announcement bar, the home-page cards,
// the hero button and the Donate button (see schedule.ts). Update the dates each year.

export const spiritWear = {
  // Shown on the home page card. Update with the store link (links.spiritWearStore) and deadline each season.
  label: '2027 Adams Eagles Spirit Wear',
  window: { expires: '2026-10-09' } satisfies DateWindow,
  orderDeadline: 'October 9, 2026',
};

export const bigGive = {
  window: { starts: '2026-10-01', expires: '2026-10-31' } satisfies DateWindow,
  dates: 'October 1–31',
  perChildAsk: 700,
  // The flyer with the pledge form. Replace the file in public/ each year (same name, so the link keeps working).
  pledgeForm: '/big-give-pledge-form.pdf',
  // The goal we highlight: what we raise from our own community.
  goal: 100_000,
  // Corporate matching on top of the community goal; mentioned as a bonus, not part of the headline goal.
  corporateMatchGoal: 50_000,
  // TODO(PTA): update this ONE number during the campaign. Every page that shows Big Give progress (the home page card
  // and the Big Give page) reads it through the BigGiveProgress component.
  raised: 81_000,
};

export const fallFest = {
  // Home page "News & happenings" card. Shown through the day of the event, then hidden.
  // Update the details, poster (src/assets/images/fall-fest-<year>.png) and window for next year's event.
  date: 'Friday, October 23',
  time: '6–8 PM',
  window: { expires: '2026-10-23' } satisfies DateWindow,
};

export const familyMathNight = {
  // Home page "News & happenings" card. Shown through the day of the event, then hidden.
  date: 'Thursday, December 10',
  time: '5:30–7:00 PM',
  window: { expires: '2026-12-10' } satisfies DateWindow,
};

// Winter 2027 "News & happenings" cards on the home page. Each one hides itself after its last day; remove them once
// they're over (one-off events), except the tours, which return each winter with new dates.

export const schoolTours = {
  // Also listed on /prospective-families.
  sessions: ['Thursday, January 21: 9:00 AM & 6:00 PM', 'Friday, February 5: 9:00 AM'],
  window: { expires: '2027-02-05' } satisfies DateWindow,
};

export const generalMeeting = {
  date: 'Tuesday, January 26',
  window: { expires: '2027-01-26' } satisfies DateWindow,
};

export const mathKangaroo = {
  date: 'Thursday, March 18',
  time: '2:45–4:00 PM',
  registrationDeadline: 'January 31, 2027',
  invitationCode: 'Waseatt0002001@2027mc',
  // Hidden after the registration deadline, since the card is mainly about signing up.
  window: { expires: '2027-01-31' } satisfies DateWindow,
};

export const bookFair = {
  dates: 'Monday, February 1 – Wednesday, February 3',
  window: { starts: '2027-01-08', expires: '2027-02-03' } satisfies DateWindow,
};

export const familyDance = {
  date: 'Friday, February 5',
  time: '6:00–8:00 PM',
  window: { starts: '2027-01-08', expires: '2027-02-05' } satisfies DateWindow,
};

export const afterSchoolEnrollment = {
  // The home page's "After-School Enrollment" news card (Homeroom sign-up + scholarship form) and its
  // "After-School Programs" quick-link card.
  // Fall 2026 enrollment closed October 14, 2026, so the card is hidden but kept for next year.
  // TODO(PTA): when next year's enrollment opens, set `starts` and `expires` to the new dates (both inclusive).
  window: { expires: '2026-10-14' } satisfies DateWindow,
};

// Gold announcement bar items. Each is shown only inside its window.
export type Announcement = {
  id: string;
  text: string;
  cta: { label: string; href: string };
  window: DateWindow;
  icon?: Parameters<typeof Icon>[0]['name']; // defaults to the megaphone
};

export const announcements: Announcement[] = [
  {
    id: 'after-school-winter-2027',
    text: 'After-school program sign-ups are open! The first day of classes is January 4.',
    cta: { label: 'Sign up', href: links.afterSchoolHub },
    window: { expires: '2026-12-31' },
    icon: 'sparkles',
  },
  {
    id: 'spirit-wear-2026',
    text: `Eagles Spirit Wear store is open! Orders close ${spiritWear.orderDeadline.replace(/, \d{4}$/, '')}.`,
    cta: { label: 'Shop now', href: links.spiritWearStore },
    window: spiritWear.window,
  },
  {
    id: 'big-give-2026',
    text: `The Big Give is happening ${bigGive.dates}. Every gift helps!`,
    cta: { label: 'Give today', href: '/big-give' },
    window: bigGive.window,
  },
  {
    id: 'fall-fest-2026',
    text: `Fall Fest is on Friday 10/23. Volunteers are needed!`,
    cta: { label: 'Sign up', href: links.fallFestVolunteerSignup },
    window: fallFest.window,
    icon: 'leaf',
  },
];

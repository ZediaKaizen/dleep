export const site = {
  name: 'Dleep',
  /** Shows the placeholder notice and keeps search engines away. Set to false at launch. */
  preview: true,
  description:
    'Dleep promotes the rights of people with disabilities in Nigeria through law, advocacy and education.',
  /** Leave a value empty until the real one is supplied. */
  contact: { phone: '', email: '', address: 'Awka, Anambra' },
  /** Where the map on the Contact page points. A full street address works too. */
  mapPlace: 'Awka, Anambra State, Nigeria',
  /** Shown on the Donate page once the account number is filled in. */
  bank: { name: '', accountName: '', accountNumber: '' },
};

export const menu = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About Us' },
  { href: '/programs', label: 'Programs' },
  { href: '/projects', label: 'Project' },
  { href: '/stories', label: 'Stories' },
  { href: '/support-us', label: 'Support Us' },
  { href: '/contact', label: 'Contact Us' },
];

/** Pages waiting for approved text. Remove each one as its real page is added. */
export const holdingPages = [
  { slug: 'terms', title: 'Terms and Conditions' },
  { slug: 'privacy', title: 'Privacy Policy' },
];

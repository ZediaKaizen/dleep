export const site = {
  name: 'Dleep',
  /** Shows the placeholder notice and keeps search engines away. Set to false at launch. */
  preview: true,
  description:
    'Dleep promotes the rights of people with disabilities in Nigeria through law, advocacy and education.',
  /** Leave a value empty until the real one is supplied. */
  contact: { phone: '', email: '', address: 'FCT Abuja, Nigeria' },
};

export const menu = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About Us' },
  { href: '/programs', label: 'Programs' },
  { href: '/projects', label: 'Projects' },
  { href: '/stories', label: 'Stories' },
  { href: '/contact', label: 'Contact Us' },
];

/** Pages that exist in the design but are not built yet. Remove each one as its real page is added. */
export const holdingPages = [
  { slug: 'about', title: 'About Us' },
  { slug: 'programs', title: 'Programs' },
  { slug: 'projects', title: 'Projects' },
  { slug: 'stories', title: 'Stories' },
  { slug: 'contact', title: 'Contact Us' },
  { slug: 'get-involved', title: 'Get Involved' },
  { slug: 'donate', title: 'Donate' },
  { slug: 'terms', title: 'Terms and Conditions' },
  { slug: 'privacy', title: 'Privacy Policy' },
];

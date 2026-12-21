import type { ImageMetadata } from 'astro';
import star from '../assets/icon-star.svg';
import wheelchair from '../assets/icon-wheelchair.svg';
import handshake from '../assets/icon-handshake.svg';
import checklist from '../assets/icon-checklist.svg';
import fatima from '../assets/person-1.jpg';
import emeka from '../assets/person-2.jpg';

/** Figures other than the design's 30M still need evidence before launch. */
export const figures: { value: string; label: string; icon: ImageMetadata }[] = [
  { value: '1000+', label: 'Empowered Lives', icon: star },
  { value: '30M', label: 'People Living with Disability in Nigeria', icon: wheelchair },
  { value: '50+', label: 'Support Partners', icon: handshake },
  { value: '500+', label: 'Inclusive Policy', icon: checklist },
];

export const services = [
  { title: 'Advocacy', text: 'Fight for your rights' },
  { title: 'Community Program', text: 'Build, Connect, Thrive' },
  { title: 'Legal Support', text: 'Get Legal Help' },
  { title: 'Policy Change', text: 'Shape Inclusive Policies' },
  { title: 'Legislative Consultation', text: 'Get Legal Help' },
  { title: 'Capacity Building', text: 'Shape Inclusive Policies' },
];

/** Sample quotes from the design. Replace with real ones, with consent, before launch. */
export const quotes = [
  { name: 'Fatima Usman', photo: fatima, text: 'Their inclusive programs changed my life! Grateful for the support.' },
  { name: 'Emeka Joseph', photo: emeka, text: 'Amazing team! Helped me navigate disability rights in Nigeria.' },
];

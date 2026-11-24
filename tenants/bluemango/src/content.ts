import { bluemangoTheme } from './theme';
import type { BluemangoNavigation, BluemangoPage, BluemangoRole, BluemangoTenant } from './types';

const NAME = 'Blue Mango';
const TENANT_ID = 'bluemango';

// Representative placeholder copy: a coherent small-business site, no real brand claims.
const pages: BluemangoPage[] = [
  {
    tenantId: TENANT_ID,
    path: '/',
    title: 'Home',
    seo: {
      metaTitle: `${NAME} — fresh ideas, warmly delivered`,
      metaDescription: `${NAME} is a friendly local studio helping neighbours get things done.`,
    },
    blocks: [
      {
        type: 'hero',
        props: {
          title: `Welcome to ${NAME}`,
          subtitle: 'A friendly local studio that makes everyday tasks simple and bright.',
          cta: { label: 'See our services', href: '/services' },
        },
      },
      {
        type: 'service-grid',
        props: {
          heading: 'What we do',
          items: [
            { title: 'Consultations', description: 'Talk through your goals with our team.' },
            { title: 'Workshops', description: 'Hands-on sessions for small groups.' },
            { title: 'Ongoing support', description: 'Regular check-ins to keep you on track.' },
          ],
        },
      },
      {
        type: 'testimonials',
        props: {
          heading: 'Kind words',
          items: [
            {
              quote: 'Clear, friendly and genuinely helpful from the first conversation.',
              author: 'Sample Customer',
              role: 'Local business owner',
            },
            {
              quote: 'They made a complicated process feel easy.',
              author: 'Another Customer',
            },
          ],
        },
      },
      {
        type: 'cta',
        props: {
          heading: 'Ready to get started?',
          body: 'Tell us a little about what you need and we will take it from there.',
          action: { label: 'Contact us', href: '/contact' },
        },
      },
    ],
  },
  {
    tenantId: TENANT_ID,
    path: '/services',
    title: 'Services',
    seo: {
      metaTitle: `Services — ${NAME}`,
      metaDescription: `Explore the consultations, workshops and support offered by ${NAME}.`,
    },
    blocks: [
      {
        type: 'hero',
        props: {
          title: 'Our services',
          subtitle: 'Practical help, tailored to the way you work.',
        },
      },
      {
        type: 'service-grid',
        props: {
          heading: 'How we can help',
          items: [
            { title: 'Consultations', description: 'One-to-one planning sessions.' },
            { title: 'Workshops', description: 'Learn new skills alongside others.' },
            { title: 'Ongoing support', description: 'Steady guidance month to month.' },
            { title: 'Custom projects', description: 'Bespoke work scoped around your needs.' },
          ],
        },
      },
      {
        type: 'rich-text',
        props: {
          heading: 'How it works',
          paragraphs: [
            'We start with a short conversation to understand what you are aiming for.',
            'Then we agree a simple plan, work through it together and review how it went.',
          ],
        },
      },
      {
        type: 'cta',
        props: {
          heading: 'Not sure which service fits?',
          action: { label: 'Get in touch', href: '/contact' },
        },
      },
    ],
  },
  {
    tenantId: TENANT_ID,
    path: '/about',
    title: 'About',
    seo: {
      metaTitle: `About — ${NAME}`,
      metaDescription: `Meet the small team behind ${NAME} and learn what we care about.`,
    },
    blocks: [
      {
        type: 'hero',
        props: {
          title: 'About us',
          subtitle: 'A small team with a big appetite for helping people.',
        },
      },
      {
        type: 'rich-text',
        props: {
          heading: 'Our story',
          paragraphs: [
            `${NAME} began as a simple idea: good help should feel friendly, not formal.`,
            'Today we work with individuals and small organisations, one conversation at a time.',
            'We believe in plain language, fair pricing and doing the work properly.',
          ],
        },
      },
      {
        type: 'service-grid',
        props: {
          heading: 'What we value',
          items: [
            { title: 'Clarity', description: 'Plain answers, no jargon.' },
            { title: 'Care', description: 'Every client gets our full attention.' },
            { title: 'Craft', description: 'Careful work, done well.' },
          ],
        },
      },
    ],
  },
  {
    tenantId: TENANT_ID,
    path: '/faq',
    title: 'FAQ',
    seo: {
      metaTitle: `FAQ — ${NAME}`,
      metaDescription: `Answers to common questions about working with ${NAME}.`,
    },
    blocks: [
      {
        type: 'faq',
        props: {
          heading: 'Frequently asked questions',
          items: [
            {
              question: 'How do I get started?',
              answer:
                'Send us a message on the contact page and we will reply within two working days.',
            },
            {
              question: 'Do you work with small groups?',
              answer: 'Yes, our workshops are designed for small groups and can be run on request.',
            },
            {
              question: 'How is pricing handled?',
              answer: 'We agree a clear scope and price up front, so there are no surprises.',
            },
            {
              question: 'Can I change my plan later?',
              answer: 'Of course. Plans can be adjusted as your needs change.',
            },
          ],
        },
      },
      {
        type: 'cta',
        props: {
          heading: 'Still have a question?',
          action: { label: 'Contact us', href: '/contact' },
        },
      },
    ],
  },
  {
    tenantId: TENANT_ID,
    path: '/contact',
    title: 'Contact',
    seo: {
      metaTitle: `Contact — ${NAME}`,
      metaDescription: `Get in touch with ${NAME}. We would love to hear from you.`,
    },
    blocks: [
      {
        type: 'hero',
        props: {
          title: 'Get in touch',
          subtitle: 'We would love to hear what you have in mind.',
        },
      },
      {
        type: 'rich-text',
        props: {
          heading: 'Say hello',
          paragraphs: [
            'Email us at hello@example.com and tell us a little about what you need.',
            'We aim to reply within two working days.',
          ],
        },
      },
      {
        type: 'form',
        props: {
          heading: 'Send us a message',
          fields: [
            { name: 'name', label: 'Your name', type: 'text', required: true },
            { name: 'email', label: 'Email', type: 'email', required: true },
            { name: 'message', label: 'Message', type: 'textarea', required: true },
          ],
          submitLabel: 'Send',
        },
      },
    ],
  },
];

const navigation: BluemangoNavigation = {
  tenantId: TENANT_ID,
  items: [
    { label: 'Home', href: '/' },
    { label: 'Services', href: '/services' },
    { label: 'About', href: '/about' },
    { label: 'FAQ', href: '/faq' },
    { label: 'Contact', href: '/contact' },
  ],
};

// Two roles so the app plane can show role-driven gating: a `member` (default customer) and
// `staff` (sees extra menus/fields/actions). Permission keys are what the dashboard's elements gate
// on (ticket 05).
const roles: BluemangoRole[] = [
  { tenantId: TENANT_ID, key: 'member', name: 'Member', permissions: [] },
  {
    tenantId: TENANT_ID,
    key: 'staff',
    name: 'Staff',
    permissions: ['menu:team', 'field:client-notes:view', 'clients:export'],
  },
];

export const bluemango: BluemangoTenant = {
  tenant: {
    name: NAME,
    slug: TENANT_ID,
    domains: [{ domain: 'localhost' }, { domain: 'bluemango.com' }],
    enabledModules: ['booking', 'courses', 'blog'],
    theme: bluemangoTheme,
    integrations: {},
  },
  pages,
  navigation,
  roles,
};

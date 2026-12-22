import { HR, parent } from '@/config'

/** The parent site's own menus and footer, copied from workmeraterp.com.ng on 22/12/2026. */
export type MenuLink = { label: string; href: string }

export const servicesMenu: MenuLink[] = [
  { label: 'Tax Automation & Compliance', href: parent('/services') },
  { label: 'Audit & Regulatory Reporting', href: parent('/ar-reporting') },
  { label: 'Regulatory Engagement', href: parent('/regulatory-engagement') },
  { label: 'Advanced Intelligence', href: parent('/advanced-intelligence') },
  { label: 'ERP & POS Integrations', href: parent('/erp-pos') },
  { label: 'Advisory & Risk', href: parent('/ar-advisory') },
  { label: 'Managed Services', href: parent('/managed') },
]
export const modulesMenu: MenuLink[] = [
  { label: 'Human Resources Management', href: parent('/hr') },
  { label: 'Marketing Automation', href: parent('/marketing-automation') },
  { label: 'Project Management', href: parent('/project-management') },
  { label: 'Supply Chain Management', href: parent('/sc-management') },
  { label: 'Financial Management', href: parent('/financial-management') },
  { label: 'Tax Management', href: parent('/tax-management') },
  { label: 'Productivity Management', href: parent('/productivity-management') },
  { label: 'Custom Module Development', href: parent('/custom-modules') },
]
export const pricingMenu: MenuLink[] = [
  { label: 'WorkMerate ERP pricing', href: parent('/pricing') },
  { label: 'WorkMerate HR pricing', href: `${HR}/pricing` },
]
export const resourcesMenu: MenuLink[] = [
  { label: 'Compliance Loss Calculator', href: parent('/compliance-calculator') },
  { label: 'Tax Calendar', href: parent('/tax-calendar') },
  { label: 'Learning', href: parent('/learning') },
  { label: 'Tax Laws', href: parent('/tax-laws') },
  { label: 'State IRS', href: parent('/state-irs') },
  { label: 'Contact Us', href: parent('/contact-us') },
]

export const footerColumns: { title: string; links: MenuLink[] }[] = [
  { title: 'Products', links: [{ label: 'WorkMerate HR', href: HR }] },
  {
    title: 'Services',
    links: [
      { label: 'Tax Automation', href: parent('/services') },
      { label: 'ERP Integration', href: parent('/erp-pos') },
      { label: 'Regulatory Reporting', href: parent('/ar-reporting') },
      { label: 'Advisory & Strategy', href: parent('/ar-advisory') },
      { label: 'Regulatory Engagement', href: parent('/regulatory-engagement') },
      { label: 'Agentic AI', href: parent('/agentic-ai') },
    ],
  },
  {
    title: 'Modules',
    links: [
      { label: 'Human Resources', href: parent('/hr') },
      { label: 'Financial Management', href: parent('/financial-management') },
      { label: 'Tax Management', href: parent('/tax-management') },
      { label: 'Marketing Automation', href: parent('/marketing-automation') },
      { label: 'Project Management', href: parent('/project-management') },
      { label: 'Productivity', href: parent('/productivity-management') },
      { label: 'Supply Chain', href: parent('/sc-management') },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'Compliance Loss Calculator', href: parent('/compliance-calculator') },
      { label: 'State IRS', href: parent('/state-irs') },
      { label: 'Tax Laws', href: parent('/tax-laws') },
      { label: 'Tax Calendar', href: parent('/tax-calendar') },
      { label: 'Learning', href: parent('/learning') },
    ],
  },
  {
    title: 'Other Links',
    links: [
      { label: 'About Us', href: parent('/about') },
      { label: 'Pricing', href: parent('/pricing') },
      { label: 'Contact Us', href: parent('/contact-us') },
      { label: 'Privacy Policy', href: parent('/privacy') },
      { label: 'Terms and Conditions', href: parent('/terms-and-condition') },
      { label: 'Cookies Policy', href: parent('/cookie-policy') },
    ],
  },
]

export const support = [
  { label: 'USA Customer Support:', lines: [{ text: '(+1) 256 441 3090', href: 'tel:+12564413090' }] },
  {
    label: 'NGA Customer Support:',
    lines: [
      { text: '(+234) 907 713 7167', href: 'tel:+2349077137167' },
      { text: '0803 601 4972', href: 'tel:+2348036014972' },
    ],
  },
  { label: 'Email:', lines: [{ text: 'support@workmeraterp.com.ng', href: 'mailto:support@workmeraterp.com.ng' }] },
]

/** TODO: LinkedIn has no address on the parent site yet, so its icon isn't a link here. */
export const social: { name: string; href?: string; path: string }[] = [
  { name: 'Facebook', href: 'https://www.facebook.com/share/17YDPvmUe6/?mibextid=wwXIfr', path: 'M14 13.5H16.5L17.5 9.5H14V7.5C14 6.47 14 5.5 16 5.5H17.5V2.14C17.174 2.097 15.943 2 14.643 2C11.928 2 10 3.657 10 6.7V9.5H7V13.5H10V22H14V13.5Z' },
  { name: 'X', href: 'https://x.com/mcgeorge_ltd?s=21', path: 'M13.8555 10.5075L21.1155 2.25H19.395L13.0905 9.4215L8.0565 2.2515H2.25L9.8625 13.0935L2.25 21.75H3.9705L10.626 14.1795L15.9435 21.75H21.75L13.8555 10.5075ZM11.499 13.188L10.728 12.108L4.59 3.5175H7.233L12.186 10.4505L12.957 11.5305L19.395 20.541H16.7535L11.499 13.188Z' },
  { name: 'LinkedIn', path: 'M6.93945 5.001C6.93919 5.53143 6.72822 6.04004 6.35296 6.41492C5.9777 6.78981 5.46889 7.00027 4.93845 7C4.40802 6.99974 3.89942 6.78877 3.52453 6.41351C3.14965 6.03825 2.93919 5.52943 2.93945 4.999C2.93972 4.46857 3.15069 3.95996 3.52595 3.58508C3.90121 3.21019 4.41002 2.99974 4.94045 3C5.47089 3.00027 5.97949 3.21123 6.35437 3.58649C6.72926 3.96175 6.93972 4.47057 6.93945 5.001ZM6.99945 8.481H2.99945V21.001H6.99945V8.481ZM13.3195 8.481H9.33945V21.001H13.2795V14.431C13.2795 10.771 18.0495 10.431 18.0495 14.431V21.001H21.9995V13.071C21.9995 6.901 14.9395 7.131 13.2795 10.161L13.3195 8.481Z' },
  { name: 'Instagram', href: 'https://www.instagram.com/mcgeorge_consulting_ltd', path: 'M17.34 5.46C16.68 5.46 16.14 6 16.14 6.66C16.14 7.32 16.68 7.86 17.34 7.86C18 7.86 18.54 7.32 18.54 6.66C18.54 6 18 5.46 17.34 5.46ZM21.94 7.88C21.92 7.05 21.765 6.23 21.48 5.45C21.23 4.78 20.83 4.18 20.32 3.68C19.82 3.17 19.22 2.77 18.55 2.53C17.77 2.24 16.95 2.08 16.12 2.06C15.06 2 14.72 2 12 2C9.28 2 8.94 2 7.88 2.06C7.05 2.08 6.23 2.24 5.45 2.53C4.78 2.78 4.18 3.17 3.68 3.68C3.17 4.18 2.77 4.78 2.53 5.45C2.24 6.23 2.08 7.05 2.06 7.88C2 8.94 2 9.28 2 12C2 14.72 2 15.06 2.06 16.12C2.08 16.95 2.24 17.77 2.53 18.55C2.77 19.22 3.17 19.82 3.68 20.32C4.18 20.83 4.78 21.22 5.45 21.47C6.23 21.76 7.05 21.92 7.88 21.94C8.94 22 9.28 22 12 22C14.72 22 15.06 22 16.12 21.94C16.95 21.92 17.77 21.76 18.55 21.47C19.22 21.23 19.82 20.83 20.32 20.32C20.83 19.82 21.23 19.22 21.48 18.55C21.765 17.77 21.92 16.95 21.94 16.12C21.94 15.06 22 14.72 22 12C22 9.28 22 8.94 21.94 7.88ZM20.14 16C20.13 16.63 20.02 17.26 19.8 17.86C19.64 18.3 19.38 18.69 19.05 19.01C18.73 19.34 18.33 19.6 17.9 19.76C17.3 19.98 16.67 20.09 16.04 20.1C15.04 20.15 14.67 20.16 12.04 20.16C9.41 20.16 9.04 20.16 8.04 20.1C7.38 20.11 6.72 20.01 6.1 19.8C5.69 19.63 5.31 19.37 5 19.05C4.67 18.73 4.41 18.34 4.26 17.9C4.02 17.3 3.88 16.65 3.86 16C3.86 15 3.8 14.63 3.8 12C3.8 9.37 3.8 9 3.86 8C3.86 7.35 3.98 6.71 4.21 6.1C4.39 5.68 4.66 5.3 5 5C5.3 4.66 5.68 4.38 6.1 4.2C6.71 3.98 7.35 3.86 8 3.86C9 3.86 9.37 3.8 12 3.8C14.63 3.8 15 3.8 16 3.86C16.63 3.87 17.26 3.98 17.86 4.2C18.31 4.37 18.72 4.64 19.05 5C19.38 5.31 19.63 5.68 19.8 6.1C20.02 6.71 20.14 7.35 20.14 8C20.19 9 20.2 9.37 20.2 12C20.2 14.63 20.19 15 20.14 16ZM12 6.87A5.13 5.13 0 1 0 12 17.13A5.13 5.13 0 0 0 12 6.87ZM12 15.33A3.33 3.33 0 1 1 12 8.67A3.33 3.33 0 0 1 12 15.33Z' },
  { name: 'TikTok', href: 'https://www.tiktok.com/@mcgeorge.consulti?_r=1&_t=ZS-95kpuZ3DyXy', path: 'M16.6002 5.82C15.9167 5.03953 15.5401 4.0374 15.5402 3H12.4502V15.4C12.4268 16.0712 12.1437 16.7071 11.6605 17.1735C11.1773 17.6399 10.5318 17.9004 9.86016 17.9C8.44016 17.9 7.26016 16.74 7.26016 15.3C7.26016 13.58 8.92016 12.29 10.6302 12.82V9.66C7.18016 9.2 4.16016 11.88 4.16016 15.3C4.16016 18.63 6.92016 21 9.85016 21C12.9902 21 15.5402 18.45 15.5402 15.3V9.01C16.7932 9.90985 18.2975 10.3926 19.8402 10.39V7.3C19.8402 7.3 17.9602 7.39 16.6002 5.82Z' },
]

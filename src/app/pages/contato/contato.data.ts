/** Dados de contato: usados pela seção Contato e pela busca (Ctrl+K). */
export interface SocialLink {
  name: string;
  handle: string;
  url: string;
  icon: string;
  external: boolean;
}

export const CONTACT_EMAIL = 'felipaao@gmail.com';

export const SOCIAL_LINKS: SocialLink[] = [
  {
    name: 'GitHub',
    handle: '@FelipeLima91',
    url: 'https://github.com/FelipeLima91',
    icon: 'pi pi-github',
    external: true,
  },
  {
    name: 'LinkedIn',
    handle: '/in/felipe-lima-de-oliveira',
    url: 'https://www.linkedin.com/in/felipe-lima-de-oliveira/',
    icon: 'pi pi-linkedin',
    external: true,
  },
  {
    name: 'WhatsApp',
    handle: 'Mensagem direta',
    url: 'https://wa.me/5511985087383',
    icon: 'pi pi-whatsapp',
    external: true,
  },
  {
    name: 'E-mail',
    handle: 'felipaao@gmail.com',
    url: 'mailto:felipaao@gmail.com',
    icon: 'pi pi-envelope',
    external: false,
  },
];

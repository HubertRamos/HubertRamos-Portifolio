import { PROJECTS, SITE_META } from '../lib/portfolioData';
import { CardNav, type CardNavItem } from './CardNav';

const CARD_NAV_ITEMS: CardNavItem[] = [
  {
    id: 'sobre',
    label: 'Sobre',
    description: 'Apresentação profissional',
    links: [
      {
        label: 'Sobre Hubert Ramos',
        href: '#sobre',
      },
    ],
  },
  {
    id: 'projetos',
    label: 'Projetos',
    description: 'Trabalhos selecionados',
    links: PROJECTS.map((project) => ({
      label: project.title,
      href: '#projetos',
      ariaLabel: `Ir para ${project.title} em Projetos`,
    })),
  },
  {
    id: 'contato',
    label: 'Contato',
    description: 'Canais e triagem de mensagens',
    links: [
      {
        label: 'Canais de contato',
        href: '#contato',
      },
      {
        label: 'Triagem de contato',
        href: '#contato',
      },
    ],
  },
];

export function Header() {
  return (
    <header className="fixed top-0 left-0 right-0 z-40 w-full pointer-events-none [&>*]:pointer-events-auto">
      <CardNav
        brand={SITE_META.brand}
        brandHref="#topo"
        items={CARD_NAV_ITEMS}
        cta={{ label: 'Ver projetos', href: '#projetos' }}
      />
    </header>
  );
}

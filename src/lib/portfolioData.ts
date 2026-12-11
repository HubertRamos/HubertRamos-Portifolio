export interface NavItem {
  id: string;
  label: string;
  href: string;
}

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  category: string;
  image: string;
  imageAlt: string;
  featured?: boolean;
  cropEdge?: boolean;
}

export interface ContactSlot {
  id: 'github' | 'linkedin' | 'email';
  label: string;
  value: string;
  href?: string;
  external?: boolean;
  reserved: boolean;
}

export const SITE_META = {
  brand: 'HUBERT RAMOS',
  role: 'Software Developer',
  year: '2026',
  navItems: [
    { id: 'sobre', label: 'Sobre', href: '#sobre' },
    { id: 'projetos', label: 'Projetos', href: '#projetos' },
    { id: 'contato', label: 'Contato', href: '#contato' },
  ] satisfies NavItem[],
};

export const PROJECTS: ProjectItem[] = [
  {
    id: 'mythforge-frontier',
    index: '01',
    title: 'MYTHFORGE FRONTIER',
    category: 'Projeto selecionado',
    image: '/src/assets/images/project_mythforge_frontier_1796985590408.jpg',
    imageAlt: 'Estudo arquitetônico monocromático representando o projeto MYTHFORGE FRONTIER',
    featured: true,
    cropEdge: true,
  },
  {
    id: 'nexus-ide',
    index: '02',
    title: 'Nexus IDE',
    category: 'Ambiente de desenvolvimento',
    image: '/src/assets/images/project_nexus_ide_1796985590340.jpg',
    imageAlt: 'Detalhe geométrico monocromático em alumínio e vidro representando o projeto Nexus IDE',
  },
  {
    id: 'ominitrix',
    index: '03',
    title: 'Ominitrix',
    category: 'Projeto selecionado',
    image: '/src/assets/images/project_ominitrix_1796985590967.jpg',
    imageAlt: 'Composição geométrica monocromática de anéis concêntricos representando o projeto Ominitrix',
  },
];

export const ABOUT_CONTENT = {
  heading: 'Sobre',
  paragraphs: [
    'Sou desenvolvedor de software e entusiasta de tecnologia. Gosto de explorar ideias, entender como as coisas funcionam e transformá-las em projetos reais. Tenho interesse em diferentes áreas do desenvolvimento, incluindo aplicações, ferramentas, jogos, inteligência artificial e sistemas.',
    'Ao longo dos meus projetos, venho trabalhando com tecnologias como Python, JavaScript, TypeScript e Rust, buscando sempre ampliar meus conhecimentos e experimentar novas possibilidades.',
    'Gosto de participar de todo o processo de desenvolvimento, desde a concepção e o planejamento até a implementação. Dou bastante importância à organização do código, à arquitetura dos sistemas e à criação de interfaces bem construídas.',
    'Acredito que desenvolver software também é um processo constante de aprendizado. Por isso, procuro novos desafios, exploro diferentes tecnologias e busco evoluir a cada projeto.',
  ],
  avatarUrl: '/assets/aistudio/image_8a7de180.png',
  avatarAlt: 'Retrato de Hubert Ramos',
};

export const CONTACT_CONTENT = {
  eyebrow: 'VAMOS CONVERSAR',
  titleLine1: 'Tem um projeto em mente?',
  titleLine2: 'Vamos conversar.',
  description:
    'Entre em contato para conversarmos sobre ideias, projetos ou oportunidades profissionais.',
  ctaLabel: 'Enviar uma mensagem',
  slots: [
    {
      id: 'github',
      label: 'GitHub',
      value: 'Link profissional a definir',
      external: true,
      reserved: true,
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      value: 'Link profissional a definir',
      external: true,
      reserved: true,
    },
    {
      id: 'email',
      label: 'E-mail',
      value: 'Espaço reservado para endereço profissional',
      external: false,
      reserved: true,
    },
  ] as ContactSlot[],
};

import { Component } from '@angular/core';
import { RevealOnScrollDirective } from '../../directives/reveal-on-scroll.directive';

export interface SkillGroup {
  category: string;
  items: string[];
}

export interface CareerHighlight {
  badge: string;
  role: string;
  organization: string;
  detail: string;
}

@Component({
  selector: 'app-curriculo',
  standalone: true,
  imports: [RevealOnScrollDirective],
  templateUrl: './curriculo.html',
  styleUrl: './curriculo.scss',
})
export class CurriculoComponent {
  readonly cvUrl =
    'https://drive.google.com/file/d/14Fa-n7ZBIm0qx8SOlXJD_ck4SLgrB6kz/view?usp=sharing';

  readonly highlights: CareerHighlight[] = [
    {
      badge: 'Atuação atual',
      role: 'Analista de Engenharia de TI',
      organization: 'Banco Itaú Unibanco',
      detail: 'Soluções web e mobile para clientes PJ (Bankline e Itaú Empresas).',
    },
    {
      badge: 'Formação',
      role: 'Pós-graduação em Gerenciamento de Projetos',
      organization: 'Centro Universitário SENAC',
      detail: 'Visão de gestão, organização e entrega contínua de tecnologia.',
    },
  ];

  readonly skillGroups: SkillGroup[] = [
    {
      category: 'Front-end & UI',
      items: ['Angular', 'TypeScript', 'React', 'Next.js', 'HTML5 & SCSS', 'TailwindCSS'],
    },
    {
      category: 'Cloud & Observabilidade',
      items: ['AWS S3', 'EC2', 'Lambda', 'CloudWatch', 'Datadog', 'Splunk'],
    },
    {
      category: 'IA & Automação',
      items: [
        'Claude Code',
        'GitHub Copilot',
        'Devin',
        'Antigravity',
        'MCP',
        'SDD',
        'Harness Engineering',
        'Playwright',
      ],
    },
    {
      category: 'Engenharia & Produto',
      items: [
        'System Design Front-end',
        'Acessibilidade Web',
        'Segurança',
        'Gerenciamento de Projetos',
        'Supabase',
      ],
    },
  ];
}

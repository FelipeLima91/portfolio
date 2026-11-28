import { Component } from '@angular/core';
import { RevealOnScrollDirective } from '../../directives/reveal-on-scroll.directive';

export interface Project {
  image: string;
  category: string;
  title: string;
  description: string;
  tags: string[];
  link: string;
}

@Component({
  selector: 'app-projetos',
  standalone: true,
  imports: [RevealOnScrollDirective],
  templateUrl: './projetos.html',
  styleUrl: './projetos.scss',
})
export class ProjetosComponent {
  readonly projects: Project[] = [
    {
      image: 'image/finflow.png',
      category: 'Finanças & Full-Stack',
      title: 'FinFlow',
      description:
        'Gerenciador financeiro moderno, open-source e minimalista para controle de entradas, saídas e relatórios.',
      tags: ['Next.js', 'TailwindCSS', 'Supabase'],
      link: 'https://finflow-pink.vercel.app',
    },
    {
      image: 'image/plano-estudo-aws.png',
      category: 'Cloud & Educação',
      title: 'Plano de Estudo AWS',
      description:
        'Aplicação de acompanhamento de estudos para preparação aos exames AWS Certified Developer Associate e AWS AI Practitioner.',
      tags: ['React', 'Vite', 'AWS'],
      link: 'https://felipelima91.github.io/plan-study-aws/',
    },
  ];
}

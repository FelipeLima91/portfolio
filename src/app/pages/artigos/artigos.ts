import { Component } from '@angular/core';
import { RevealOnScrollDirective } from '../../directives/reveal-on-scroll.directive';

export interface UpcomingTopic {
  index: string;
  topic: string;
  title: string;
  summary: string;
}

@Component({
  selector: 'app-artigos',
  standalone: true,
  imports: [RevealOnScrollDirective],
  templateUrl: './artigos.html',
  styleUrl: './artigos.scss',
})
export class ArtigosComponent {
  readonly upcomingTopics: UpcomingTopic[] = [
    {
      index: '01',
      topic: 'Front-end & Arquitetura',
      title: 'Componentes escaláveis e acessíveis com Angular e TypeScript',
      summary: 'Boas práticas de tipagem explícita, standalone components e performance de interface.',
    },
    {
      index: '02',
      topic: 'Cloud AWS',
      title: 'Organizando estudos e soluções práticas com S3, EC2 e Lambda',
      summary: 'Aprendizados da preparação para certificações AWS aplicados a projetos reais.',
    },
    {
      index: '03',
      topic: 'Observabilidade',
      title: 'Monitoramento e diagnóstico de aplicações com Datadog e Splunk',
      summary: 'Como logs estruturados e métricas aceleram a identificação de incidentes em produção.',
    },
  ];
}

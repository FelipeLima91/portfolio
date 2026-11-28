import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home';

export const SITE_TITLE = 'Felipe Lima de Oliveira — Desenvolvedor de Software & Engenharia de TI';

/**
 * Rotas do site:
 * - "/"              → página inicial com todas as seções
 * - "/artigos/:id"   → página de um artigo (carregada só quando alguém abre um artigo:
 *                      "lazy loading" deixa o carregamento inicial mais leve)
 */
export const routes: Routes = [
  { path: '', component: HomeComponent, title: SITE_TITLE },
  {
    path: 'artigos/:id',
    loadComponent: () => import('./pages/artigo/artigo-page').then((m) => m.ArticlePageComponent),
  },
  { path: '**', redirectTo: '' },
];

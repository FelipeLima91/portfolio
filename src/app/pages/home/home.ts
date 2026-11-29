import { Component } from '@angular/core';
import { ArtigosComponent } from '../artigos/artigos';
import { ContatoComponent } from '../contato/contato';
import { CurriculoComponent } from '../curriculo/curriculo';
import { ProjetosComponent } from '../projetos/projetos';
import { ResumoComponent } from '../resumo/resumo';

/** Página inicial (rota "/"): todas as seções do portfólio, uma embaixo da outra. */
@Component({
  selector: 'app-home',
  standalone: true,
  imports: [ResumoComponent, CurriculoComponent, ProjetosComponent, ArtigosComponent, ContatoComponent],
  templateUrl: './home.html',
})
export class HomeComponent {}

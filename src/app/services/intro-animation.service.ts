import { Injectable } from '@angular/core';

/** Animações de abertura que só devem tocar uma vez por carregamento da página. */
export type IntroAnimationId = 'resumo' | 'ia';

/**
 * Lembra quais animações de abertura já tocaram.
 *
 * Por que um serviço e não um campo do componente? Ao abrir um artigo e voltar
 * para a página inicial, o Angular destrói e recria os componentes — um campo
 * do componente "esqueceria" que a animação já rodou e ela tocaria de novo.
 * O serviço `providedIn: 'root'` vive enquanto a aba do navegador estiver aberta.
 *
 * Por que não usar localStorage/sessionStorage? Porque a ideia é justamente
 * reiniciar a animação ao apertar F5: a memória do serviço some no recarregamento,
 * o storage não.
 */
@Injectable({
  providedIn: 'root',
})
export class IntroAnimationService {
  private readonly played = new Set<IntroAnimationId>();

  hasPlayed(id: IntroAnimationId): boolean {
    return this.played.has(id);
  }

  markPlayed(id: IntroAnimationId): void {
    this.played.add(id);
  }
}

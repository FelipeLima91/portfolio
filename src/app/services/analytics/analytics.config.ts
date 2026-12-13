/**
 * Configuração central do Google Analytics 4 (GA4).
 *
 * Fluxo configurado:
 * - Nome do fluxo: Portfólio
 * - URL do fluxo: https://felipelima91.github.io/portfolio/
 * - Código do fluxo: 16540183326
 * - ID da métrica: G-HTPTSF6WTF
 */
export const GA_MEASUREMENT_ID = 'G-HTPTSF6WTF';

/** Marcos percentuais de rolagem enviados como evento `scroll_depth`. */
export const SCROLL_DEPTH_THRESHOLDS = [25, 50, 75, 90] as const;

export type ScrollDepthPercent = (typeof SCROLL_DEPTH_THRESHOLDS)[number];

const PLACEHOLDER_ID = 'G-XXXXXXXXXX';
const GA4_ID_PATTERN = /^G-[A-Z0-9]{6,}$/i;

/**
 * Valida se um ID de métrica do GA4 é real e pronto para uso.
 * Rejeita strings vazias, formatos inválidos e o placeholder padrão.
 */
export function isValidMeasurementId(id: string): boolean {
  const trimmed = id.trim();
  return trimmed.length > 0 && trimmed !== PLACEHOLDER_ID && GA4_ID_PATTERN.test(trimmed);
}

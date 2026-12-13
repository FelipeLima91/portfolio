/**
 * Configuração central da Google Tag / Google Analytics 4 (GA4).
 *
 * Fluxo configurado:
 * - Nome do fluxo: Portfólio
 * - URL do fluxo: https://felipelima91.github.io/portfolio/
 * - Código do fluxo: 16540183326
 * - ID da métrica (GA4): G-HTPTSF6WTF
 * - ID da Google Tag (unificada): GTM-NCRCD5VX
 */
export const GA_MEASUREMENT_ID = 'G-HTPTSF6WTF';
export const GOOGLE_TAG_ID = 'GTM-NCRCD5VX';

/** Marcos percentuais de rolagem enviados como evento `scroll_depth`. */
export const SCROLL_DEPTH_THRESHOLDS = [25, 50, 75, 90] as const;

export type ScrollDepthPercent = (typeof SCROLL_DEPTH_THRESHOLDS)[number];

const PLACEHOLDER_IDS = new Set(['G-XXXXXXXXXX', 'GTM-XXXXXXXX']);
const GOOGLE_TAG_ID_PATTERN = /^(G|GT|GTM)-[A-Z0-9]{6,}$/i;

/**
 * Valida se um ID da Google Tag (`G-...`, `GT-...` ou `GTM-...`) é real e pronto para uso.
 * Rejeita strings vazias, formatos inválidos e placeholders.
 */
export function isValidMeasurementId(id: string): boolean {
  const trimmed = id.trim();
  return trimmed.length > 0 && !PLACEHOLDER_IDS.has(trimmed) && GOOGLE_TAG_ID_PATTERN.test(trimmed);
}

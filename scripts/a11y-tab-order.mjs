/**
 * Auditoria de navegação por teclado com Playwright.
 *
 * O script abre a página, aperta Tab elemento por elemento e, para cada parada:
 *   - guarda a posição e o nome acessível do elemento focado;
 *   - verifica se o foco está VISÍVEL (outline ou box-shadow);
 *   - verifica se o elemento está DENTRO da tela (foco em elemento escondido é bug).
 *
 * No fim, desenha por cima da página um retângulo em cada foco, numerado na ordem
 * do Tab e ligado por linhas, e salva um print da página inteira. Assim dá para
 * revisar a ordem de navegação de cada tela "de olho" e guardar o print para
 * comparar depois (teste regressivo).
 *
 * Uso:
 *   npm start                      # em outro terminal
 *   npm run a11y:tab-order         # usa http://localhost:4200/
 *   npm run a11y:tab-order -- https://felipelima91.github.io/portfolio/
 *
 *   A11Y_SCALE=2 npm run a11y:tab-order   # prints em alta resolução
 *
 * Saída: pasta a11y-report/ com um PNG e um JSON por viewport.
 * O processo termina com código 1 se encontrar problemas (útil em CI).
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const url = process.argv[2] ?? 'http://localhost:4200/';
const outDir = process.argv[3] ?? 'a11y-report';
const MAX_STOPS = 80;
// Escala dos prints (ex: A11Y_SCALE=2 gera imagens em alta resolução para telas grandes).
const SCALE = Number(process.env.A11Y_SCALE ?? 1);

const VIEWPORTS = [
  { name: 'desktop', width: 1366, height: 900 },
  { name: 'mobile', width: 390, height: 844 },
];

/** Roda dentro do navegador: descreve o elemento que está com foco agora. */
function describeActiveElement() {
  const el = document.activeElement;
  if (!el || el === document.body) {
    return null;
  }

  const rect = el.getBoundingClientRect();
  const style = getComputedStyle(el);
  const name = (
    el.getAttribute('aria-label') ||
    el.innerText ||
    el.getAttribute('title') ||
    el.getAttribute('alt') ||
    ''
  )
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 60);

  const hasVisibleFocus =
    (style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) > 0) ||
    style.boxShadow !== 'none';

  const isOnScreen =
    rect.width > 0 &&
    rect.height > 0 &&
    rect.right > 0 &&
    rect.left < window.innerWidth &&
    style.visibility !== 'hidden';

  return {
    tag: el.tagName.toLowerCase(),
    name,
    // Coordenadas da página (não da janela), para desenhar no print da página inteira.
    x: rect.left + window.scrollX,
    y: rect.top + window.scrollY,
    width: rect.width,
    height: rect.height,
    hasVisibleFocus,
    isOnScreen,
  };
}

/** Roda dentro do navegador: desenha retângulos numerados e as linhas da ordem do Tab. */
function drawOverlay(stops) {
  const svgNs = 'http://www.w3.org/2000/svg';
  const width = document.documentElement.scrollWidth;
  const height = document.documentElement.scrollHeight;

  const svg = document.createElementNS(svgNs, 'svg');
  svg.setAttribute('width', String(width));
  svg.setAttribute('height', String(height));
  svg.style.cssText = `position:absolute;left:0;top:0;z-index:2147483647;pointer-events:none;`;
  svg.innerHTML = `
    <defs>
      <marker id="seta" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
        <path d="M0,0 L10,5 L0,10 z" fill="#2563eb" />
      </marker>
    </defs>`;

  const visible = stops.filter((stop) => stop.isOnScreen);
  const centers = visible.map((stop) => [stop.x + stop.width / 2, stop.y + stop.height / 2]);

  // Linhas ligando um foco ao próximo, com seta indicando a direção.
  for (let i = 0; i < centers.length - 1; i++) {
    const line = document.createElementNS(svgNs, 'line');
    const [x1, y1] = centers[i];
    const [x2, y2] = centers[i + 1];
    line.setAttribute('x1', String(x1));
    line.setAttribute('y1', String(y1));
    line.setAttribute('x2', String(x2));
    line.setAttribute('y2', String(y2));
    line.setAttribute('stroke', '#2563eb');
    line.setAttribute('stroke-width', '2');
    line.setAttribute('stroke-dasharray', '6 4');
    line.setAttribute('marker-end', 'url(#seta)');
    svg.appendChild(line);
  }

  // Retângulo do foco + número da ordem. Vermelho = problema encontrado.
  for (const stop of visible) {
    const color = stop.hasVisibleFocus ? '#2563eb' : '#dc2626';
    const rect = document.createElementNS(svgNs, 'rect');
    rect.setAttribute('x', String(stop.x - 3));
    rect.setAttribute('y', String(stop.y - 3));
    rect.setAttribute('width', String(stop.width + 6));
    rect.setAttribute('height', String(stop.height + 6));
    rect.setAttribute('rx', '6');
    rect.setAttribute('fill', 'none');
    rect.setAttribute('stroke', color);
    rect.setAttribute('stroke-width', '3');
    svg.appendChild(rect);

    const badge = document.createElementNS(svgNs, 'g');
    badge.innerHTML = `
      <circle cx="${stop.x - 3}" cy="${stop.y - 3}" r="12" fill="${color}" />
      <text x="${stop.x - 3}" y="${stop.y + 1}" fill="#fff" font-size="12" font-weight="700"
            font-family="system-ui, sans-serif" text-anchor="middle">${stop.order}</text>`;
    svg.appendChild(badge);
  }

  document.body.appendChild(svg);
}

async function auditViewport(browser, viewport) {
  const page = await browser.newPage({ viewport, deviceScaleFactor: SCALE });
  // "reduce" desliga animações, para o print não pegar nada no meio do caminho.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);

  const stops = [];
  for (let order = 1; order <= MAX_STOPS; order++) {
    await page.keyboard.press('Tab');
    const stop = await page.evaluate(describeActiveElement);
    if (!stop) break; // o foco voltou para o <body>: fim da página

    const repeated = stops[0] && stops[0].x === stop.x && stops[0].y === stop.y;
    if (repeated) break; // o foco deu a volta e começou de novo

    stops.push({ order, ...stop });
  }

  const problems = stops.flatMap((stop) => {
    const found = [];
    if (!stop.isOnScreen) found.push(`#${stop.order} "${stop.name}": foco em elemento fora da tela`);
    if (stop.isOnScreen && !stop.hasVisibleFocus) {
      found.push(`#${stop.order} "${stop.name}": foco sem indicação visual`);
    }
    return found;
  });

  await page.evaluate(() => window.scrollTo(0, 0));
  await page.evaluate(drawOverlay, stops);
  await page.screenshot({ path: `${outDir}/${viewport.name}.png`, fullPage: true });
  await writeFile(`${outDir}/${viewport.name}.json`, JSON.stringify({ url, viewport, stops, problems }, null, 2));
  await page.close();

  return { viewport: viewport.name, stops: stops.length, problems };
}

const browser = await chromium.launch();
await mkdir(outDir, { recursive: true });

let totalProblems = 0;
for (const viewport of VIEWPORTS) {
  const result = await auditViewport(browser, viewport);
  totalProblems += result.problems.length;
  console.log(`\n[${result.viewport}] ${result.stops} paradas de Tab`);
  result.problems.forEach((problem) => console.log(`  ✗ ${problem}`));
  if (result.problems.length === 0) console.log('  ✓ nenhum problema encontrado');
}

await browser.close();
console.log(`\nPrints e relatórios salvos em ${outDir}/`);
process.exitCode = totalProblems > 0 ? 1 : 0;

const proplayService = require('./src/services/proplayService');

const RESET = '\x1b[0m';
const BOLD = '\x1b[1m';
const DIM = '\x1b[2m';

/**
 * Convierte un color hex (#RRGGBB) a código ANSI truecolor de fondo.
 */
function hexToAnsiBg(hex) {
  if (!hex) return '';
  const h = hex.replace('#', '');
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `\x1b[48;2;${r};${g};${b}m`;
}

/**
 * Centra un texto dentro de un ancho dado.
 */
function center(text, width) {
  const pad = width - text.length;
  if (pad <= 0) return text;
  const left = Math.floor(pad / 2);
  const right = Math.ceil(pad / 2);
  return ' '.repeat(left) + text + ' '.repeat(right);
}

/**
 * Crea una línea de borde superior/inferior.
 */
function border(width, char = '═', left = '╔', right = '╗') {
  return BOLD + left + char.repeat(width) + right + RESET;
}

async function main() {
  try {
    console.log('🔍 Buscando último game disponible...\n');

    const series = await proplayService.getLastSeries();

    // Extraer equipos con su info base
    const teams = (series.teams || [])
      .map((tp) => tp.baseInfo)
      .filter(Boolean);

    // Calcular ancho dinámico basado en el contenido más largo
    const names = teams.map((t) => t.name || 'Desconocido');
    const maxNameLen = Math.max(...names.map((n) => n.length), 10);
    const contentWidth = Math.max(maxNameLen + 4, 40);

    // Encabezado
    console.log(BOLD + '╔' + '═'.repeat(contentWidth + 2) + '╗' + RESET);
    const header = '📺 ÚLTIMO GAME - PROPLAY / ESPORTS';
    console.log(BOLD + '║ ' + RESET + center(header, contentWidth) + ' ' + BOLD + '║' + RESET);
    console.log(BOLD + '╠' + '═'.repeat(contentWidth + 2) + '╣' + RESET);
    console.log(BOLD + `║ ${RESET}ID: ${series.id}` + ' '.repeat(contentWidth - 4 - series.id.length) + BOLD + '║' + RESET);
    console.log(BOLD + `║ ${RESET}Fecha: ${series.startTimeScheduled}` + ' '.repeat(contentWidth - 8 - series.startTimeScheduled.length) + BOLD + '║' + RESET);
    console.log(BOLD + `║ ${RESET}Título: ${series.title?.name || 'Sin título'}` + ' '.repeat(contentWidth - 9 - (series.title?.name?.length || 9)) + BOLD + '║' + RESET);
    console.log(BOLD + '╠' + '═'.repeat(contentWidth + 2) + '╣' + RESET);

    // Fila de equipos con colores de fondo (máximo 4 en una fila, ajusta si quieres más)
    const rowWidth = Math.floor((contentWidth) / teams.length);
    let colorRow = BOLD + '║ ' + RESET;
    let nameRow = BOLD + '║ ' + RESET;

    teams.forEach((team, i) => {
      const color = hexToAnsiBg(team?.colorPrimary || '444444');
      const name = team?.name || `Equipo ${i + 1}`;
      const centered = center(name, rowWidth - 2);
      colorRow += color + ' '.repeat(rowWidth - 2) + RESET + ' ';
      nameRow += color + centered + RESET + ' ';
    });

    console.log(colorRow + BOLD + '║' + RESET);
    console.log(nameRow + BOLD + '║' + RESET);
    console.log(colorRow + BOLD + '║' + RESET);

    console.log(BOLD + '╠' + '═'.repeat(contentWidth + 2) + '╣' + RESET);

    // Jugadores de la serie (si los hay)
    const players = series.players || [];
    if (players.length > 0) {
      console.log(BOLD + `║ ${RESET}🎮 Jugadores:` + ' '.repeat(contentWidth - 14) + BOLD + '║' + RESET);
      players.forEach((p) => {
        const roles = p.roles?.map((r) => r.name).join(', ') || 'Sin rol';
        const line = `   • ${p.nickname} [${roles}]`;
        console.log(BOLD + `║ ${RESET}${line}` + ' '.repeat(contentWidth - 2 - line.length) + BOLD + '║' + RESET);
      });
    } else {
      console.log(BOLD + `║ ${RESET}⚠️  Sin jugadores asignados aún${' '.repeat(contentWidth - 27)}` + BOLD + '║' + RESET);
    }

    console.log(BOLD + '╚' + '═'.repeat(contentWidth + 2) + '╝' + RESET);
    console.log(`\n${DIM}   Equipos: ${teams.map((t) => t.name).join(' vs ')}${RESET}\n`);
  } catch (error) {
    console.error('❌ Error:', error.errors ? JSON.stringify(error.errors, null, 2) : error.message);
    process.exit(1);
  }
}

main();

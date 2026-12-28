const proplayService = require('./services/proplayService');
const { groupPlayersByTeam } = require('./services/proplayService');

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
 * Crea una línea de borde.
 */
function border(width, char = '═', left = '╔', right = '╗') {
  return BOLD + left + char.repeat(width) + right + RESET;
}

/**
 * Punto de entrada principal de la aplicación.
 * Muestra la final del Mundial de League of Legends: Gen.G vs Bilibili Gaming.
 */
async function main() {
  try {
    console.log('🔍 Buscando la final del Mundial de LoL: Gen.G vs Bilibili Gaming...\n');

    const series = await proplayService.getWorldsFinalSeries();
    const { teams, grouped } = groupPlayersByTeam(series);

    // Calcular ancho dinámico basado en el contenido más largo
    const names = teams.map((t) => t.name || 'Desconocido');
    const maxNameLen = Math.max(...names.map((n) => n.length), 10);
    const contentWidth = Math.max(maxNameLen + 4, 40);

    // Encabezado
    console.log(border(contentWidth));
    const header = '🏆 FINAL DEL MUNDIAL - LEAGUE OF LEGENDS';
    console.log(BOLD + '║ ' + RESET + center(header, contentWidth) + ' ' + BOLD + '║' + RESET);
    console.log(border(contentWidth, '═', '╠', '╣'));
    console.log(BOLD + `║ ${RESET}ID: ${series.id}` + ' '.repeat(contentWidth - 4 - series.id.length) + BOLD + '║' + RESET);
    console.log(BOLD + `║ ${RESET}Fecha: ${series.startTimeScheduled}` + ' '.repeat(contentWidth - 8 - series.startTimeScheduled.length) + BOLD + '║' + RESET);
    console.log(BOLD + `║ ${RESET}Título: ${series.title?.name || 'Sin título'}` + ' '.repeat(contentWidth - 9 - (series.title?.name?.length || 9)) + BOLD + '║' + RESET);
    console.log(border(contentWidth, '═', '╠', '╣'));

    // Fila de equipos con colores de fondo
    const rowWidth = Math.floor((contentWidth) / teams.length);
    let colorRow = BOLD + '║ ' + RESET;
    let nameRow = BOLD + '║ ' + RESET;

    teams.forEach((team) => {
      const color = hexToAnsiBg(team?.colorPrimary || '444444');
      const name = team?.name || 'Equipo';
      const centered = center(name, rowWidth - 2);
      colorRow += color + ' '.repeat(rowWidth - 2) + RESET + ' ';
      nameRow += color + centered + RESET + ' ';
    });

    console.log(colorRow + BOLD + '║' + RESET);
    console.log(nameRow + BOLD + '║' + RESET);
    console.log(colorRow + BOLD + '║' + RESET);

    console.log(border(contentWidth, '═', '╠', '╣'));

    // Jugadores agrupados por equipo (uno debajo del otro)
    console.log(BOLD + `║ ${RESET}🎮 Plantillas:${' '.repeat(contentWidth - 15)}` + BOLD + '║' + RESET);

    teams.forEach((team, teamIndex) => {
      const teamName = team?.name || 'Equipo';
      const players = grouped[teamName] || [];

      // Nombre del equipo como subtítulo
      console.log(BOLD + `║ ${RESET}   ${teamName}${' '.repeat(contentWidth - 4 - teamName.length)}` + BOLD + '║' + RESET);

      if (players.length > 0) {
        players.forEach((p) => {
          const roles = p.roles?.map((r) => r.name).join(', ') || 'Sin rol';
          const line = `      • ${p.nickname} [${roles}]`;
          console.log(BOLD + `║ ${RESET}${line}${' '.repeat(contentWidth - 2 - line.length)}` + BOLD + '║' + RESET);
        });
      } else {
        const line = '      (Sin jugadores asignados)';
        console.log(BOLD + `║ ${RESET}${line}${' '.repeat(contentWidth - 2 - line.length)}` + BOLD + '║' + RESET);
      }

      // Separador entre equipos (excepto el último)
      if (teamIndex < teams.length - 1) {
        console.log(BOLD + '║' + ' '.repeat(contentWidth) + '║' + RESET);
      }
    });

    console.log(border(contentWidth));
    console.log(`\n${DIM}   Equipos: ${teams.map((t) => t.name).join(' vs ')}${RESET}\n`);
  } catch (error) {
    console.error('❌ Error:', error.errors ? JSON.stringify(error.errors, null, 2) : error.message);
    process.exit(1);
  }
}

main();

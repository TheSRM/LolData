const { GraphQLClient } = require('../client/graphqlClient');

/**
 * Equipos objetivo para la final del Mundial de LoL.
 */
const TARGET_TEAMS = {
  GENG: 'Gen.G Esports',
  BLG: 'Bilibili Gaming',
};

/**
 * Busca un equipo por nombre exacto y devuelve su ID.
 */
const FIND_TEAM_BY_NAME = `
  query FindTeamByName($name: String!) {
    teams(
      first: 5
      filter: {
        name: { equals: $name }
      }
    ) {
      edges {
        node {
          id
          name
          colorPrimary
          logoUrl
        }
      }
    }
  }
`;

/**
 * Busca partidos recientes de un equipo, filtrando por fecha pasada y type ESPORTS.
 * Incluye players con su equipo para poder agruparlos después.
 */
const GET_TEAM_RECENT_SERIES = `
  query GetTeamRecentSeries($teamId: ID!, $cursor: String, $now: String!) {
    allSeries(
      first: 20
      after: $cursor
      orderBy: StartTimeScheduled
      orderDirection: DESC
      filter: {
        startTimeScheduled: { lte: $now }
        type: ESPORTS
        teamId: $teamId
      }
    ) {
      edges {
        node {
          id
          startTimeScheduled
          title {
            name
          }
          teams {
            baseInfo {
              id
              name
              colorPrimary
              logoUrl
            }
          }
          players {
            nickname
            roles {
              name
            }
            team {
              name
            }
          }
        }
        cursor
      }
      pageInfo {
        hasNextPage
        endCursor
      }
    }
  }
`;

/**
 * Agrupa los jugadores de una serie por equipo.
 * Devuelve un objeto con las claves siendo los nombres de los equipos.
 */
function groupPlayersByTeam(series) {
  const teams = (series.teams || [])
    .map((tp) => tp.baseInfo)
    .filter(Boolean);

  const grouped = {};
  teams.forEach((t) => {
    grouped[t.name] = [];
  });

  (series.players || []).forEach((p) => {
    const teamName = p.team?.name || 'Sin equipo';
    if (!grouped[teamName]) {
      grouped[teamName] = [];
    }
    grouped[teamName].push(p);
  });

  return { teams, grouped };
}

class ProPlayService {
  constructor() {
    this.client = new GraphQLClient();
  }

  /**
   * Busca el ID de un equipo por su nombre exacto.
   */
  async findTeamIdByName(name) {
    const data = await this.client.request(FIND_TEAM_BY_NAME, { name });
    const edge = data.teams?.edges?.[0];
    return edge?.node || null;
  }

  /**
   * Busca el último partido entre Gen.G Esports y Bilibili Gaming en League of Legends.
   * Recorre páginas de partidos recientes de BLG hasta encontrar uno de LoL contra Gen.G.
   */
  async getWorldsFinalSeries() {
    const blg = await this.findTeamIdByName(TARGET_TEAMS.BLG);
    if (!blg) {
      throw new Error(`No se encontró el equipo ${TARGET_TEAMS.BLG}`);
    }

    let cursor = null;
    const now = new Date().toISOString();

    while (true) {
      const data = await this.client.request(GET_TEAM_RECENT_SERIES, {
        teamId: blg.id,
        cursor,
        now,
      });
      const edges = data.allSeries?.edges || [];

      for (const edge of edges) {
        const series = edge.node;

        // Solo partidos de League of Legends
        if (series.title?.name !== 'League of Legends') continue;

        // Que tenga a Gen.G Esports como oponente
        const hasGeng = series.teams?.some(
          (t) => t.baseInfo?.name === TARGET_TEAMS.GENG
        );

        if (hasGeng) {
          return series;
        }
      }

      if (!data.allSeries.pageInfo?.hasNextPage) {
        throw new Error(
          `No se encontró un partido de LoL entre ${TARGET_TEAMS.GENG} y ${TARGET_TEAMS.BLG}`
        );
      }

      cursor = data.allSeries.pageInfo.endCursor;
    }
  }
}

module.exports = new ProPlayService();
module.exports.groupPlayersByTeam = groupPlayersByTeam;

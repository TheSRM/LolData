const { GraphQLClient } = require('../client/graphqlClient');

/**
 * Equipos considerados "importantes" para buscar partidos destacados.
 * Se busca su ID dinámicamente por nombre en la API.
 */
const IMPORTANT_TEAMS = [
  'G2 Esports',
  'Fnatic',
  'Karmine Corp',
  'T1',
  'Team Liquid',
  'Cloud9',
  'Movistar KOI',
];

/**
 * Consulta para buscar un equipo por nombre y obtener su ID.
 */
const FIND_TEAM_BY_NAME = `
  query FindTeamByName($name: String!) {
    teams(
      first: 1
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
 * Consulta para obtener la última serie ya disputada de un equipo específico.
 */
const GET_TEAM_LAST_PAST_SERIES = `
  query GetTeamLastPastSeries($teamId: ID!, $cursor: String, $now: String!) {
    allSeries(
      first: 10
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
              name
              logoUrl
              colorPrimary
            }
          }
          players {
            nickname
            roles {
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
   * Obtiene la última serie pasada de un equipo dado su ID.
   */
  async getTeamLastPastSeries(teamId) {
    let cursor = null;
    const now = new Date().toISOString();

    while (true) {
      const data = await this.client.request(GET_TEAM_LAST_PAST_SERIES, {
        teamId,
        cursor,
        now,
      });
      const edges = data.allSeries?.edges || [];

      for (const edge of edges) {
        const series = edge.node;
        if (series.teams && series.teams.length > 0) {
          return series;
        }
      }

      if (!data.allSeries.pageInfo?.hasNextPage) {
        return null;
      }

      cursor = data.allSeries.pageInfo.endCursor;
    }
  }

  /**
   * Obtiene el último partido "importante" (de un equipo de la lista)
   * ya disputado. Busca entre varios equipos y devuelve el más reciente.
   */
  async getLastImportantSeries() {
    let bestSeries = null;
    let bestDate = null;

    for (const teamName of IMPORTANT_TEAMS) {
      try {
        const team = await this.findTeamIdByName(teamName);
        if (!team) continue;

        const series = await this.getTeamLastPastSeries(team.id);
        if (!series) continue;

        const seriesDate = new Date(series.startTimeScheduled);
        if (!bestDate || seriesDate > bestDate) {
          bestDate = seriesDate;
          bestSeries = { ...series, _teamQuery: teamName };
        }
      } catch (error) {
        // Si falla un equipo, continuamos con el siguiente
        continue;
      }
    }

    if (!bestSeries) {
      throw new Error(
        'No se encontraron partidos importantes ya disputados'
      );
    }

    return bestSeries;
  }
}

module.exports = new ProPlayService();

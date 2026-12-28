const { GraphQLClient } = require('../client/graphqlClient');

/**
 * Consulta de la última serie/game ya disputada en la API de Grid (proplay/esports).
 *
 * Estrategia:
 * - allSeries está paginado (máx. 50 por página) y ordenado por fecha DESC.
 * - Recorremos páginas hasta encontrar la primera serie cuya startTimeScheduled
 *   sea anterior a ahora (es decir, ya se jugó).
 *
 * Esquema descubierto tras introspección:
 * - allSeries requiere orderBy y orderDirection (ambos obligatorios)
 * - Devuelve SeriesConnection con edges[].node y pageInfo para paginación
 * - teams son TeamParticipant con baseInfo -> Team
 */
const GET_SERIES_PAGE = `
  query GetSeriesPage($cursor: String) {
    allSeries(
      first: 50
      after: $cursor
      orderBy: StartTimeScheduled
      orderDirection: DESC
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
            imageUrl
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
   * Obtiene la última serie/game ya disputada (fecha anterior a ahora).
   * Recorre páginas paginadas hasta encontrarla.
   */
  async getLastPastSeries() {
    let cursor = null;

    while (true) {
      const data = await this.client.request(GET_SERIES_PAGE, { cursor });
      const edges = data.allSeries?.edges || [];

      const now = new Date();

      for (const edge of edges) {
        const series = edge.node;
        if (new Date(series.startTimeScheduled) < now) {
          return series;
        }
      }

      if (!data.allSeries.pageInfo?.hasNextPage) {
        throw new Error('No se encontraron partidos ya disputados en la API');
      }

      cursor = data.allSeries.pageInfo.endCursor;
    }
  }
}

module.exports = new ProPlayService();

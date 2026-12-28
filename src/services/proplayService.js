const { GraphQLClient } = require('../client/graphqlClient');

/**
 * Consulta de la última serie/game disponible en la API de Grid (proplay/esports).
 *
 * Esquema descubierto tras introspección:
 * - allSeries requiere orderBy y orderDirection (ambos obligatorios)
 * - Devuelve SeriesConnection con edges[].node
 * - teams son TeamParticipant con baseInfo -> Team
 * - players son listas directas dentro de cada serie
 */
const GET_LAST_SERIES = `
  query GetLastSeries {
    allSeries(
      first: 1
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
      }
    }
  }
`;

class ProPlayService {
  constructor() {
    this.client = new GraphQLClient();
  }

  /**
   * Obtiene la última serie/game disponible (ordenada por fecha programada descendente).
   */
  async getLastSeries() {
    const data = await this.client.request(GET_LAST_SERIES);
    const edges = data.allSeries?.edges;

    if (!edges || edges.length === 0) {
      throw new Error('No se encontraron series disponibles');
    }

    return edges[0].node;
  }
}

module.exports = new ProPlayService();

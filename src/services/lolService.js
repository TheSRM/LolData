const { GraphQLClient } = require('../client/graphqlClient');
const { GET_SUMMONER_BY_NAME, TEST_CONNECTION } = require('../queries/summoner');

/**
 * Servicio de League of Legends.
 * Contiene la lógica de negocio y orquesta las peticiones al cliente GraphQL.
 */
class LoLService {
  constructor() {
    this.client = new GraphQLClient();
  }

  /**
   * Prueba que la conexión con la API esté funcionando.
   * Útil para validar credenciales y conectividad antes de hacer consultas reales.
   */
  async testConnection() {
    return this.client.request(TEST_CONNECTION);
  }

  /**
   * Busca un invocador por su nombre de invocador.
   * @param {string} name - Nombre del invocador (summoner name)
   */
  async getSummonerByName(name) {
    if (!name || typeof name !== 'string') {
      throw new Error('El nombre del invocador es requerido');
    }

    return this.client.request(GET_SUMMONER_BY_NAME, { name });
  }
}

// Exportamos una instancia única (patrón Singleton ligero)
module.exports = new LoLService();

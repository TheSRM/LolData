const { GRID_ENDPOINT, API_KEY } = require('../config/env');

/**
 * Error específico de la capa GraphQL.
 * Permite distinguir errores de red, errores HTTP y errores de la API.
 */
class GraphQLError extends Error {
  constructor(message, errors) {
    super(message);
    this.name = 'GraphQLError';
    this.errors = errors;
  }
}

/**
 * Cliente GraphQL genérico y reutilizable.
 * Encapsula la comunicación HTTP con el endpoint de Grid.
 */
class GraphQLClient {
  constructor(endpoint = GRID_ENDPOINT, token = API_KEY) {
    this.endpoint = endpoint;
    this.token = token;
  }

  /**
   * Ejecuta una consulta GraphQL.
   * @param {string} query - Cadena GraphQL
   * @param {object} [variables={}] - Variables para la consulta
   * @returns {Promise<object>} Datos devueltos por la API
   */
  async request(query, variables = {}) {
    const response = await fetch(this.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        // Grid/OP.GG suele autenticar mediante x-api-key.
        // Si este header no funciona, prueba con: Authorization: `Bearer ${this.token}`
        'x-api-key': this.token,
      },
      body: JSON.stringify({ query, variables }),
    });

    if (!response.ok) {
      const bodyText = await response.text().catch(() => '');
      throw new Error(
        `Error HTTP ${response.status} ${response.statusText}${bodyText ? `: ${bodyText}` : ''}`
      );
    }

    const result = await response.json();

    if (result.errors) {
      throw new GraphQLError('La API devolvió errores GraphQL', result.errors);
    }

    return result.data;
  }
}

module.exports = { GraphQLClient, GraphQLError };

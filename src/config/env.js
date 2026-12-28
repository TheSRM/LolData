require('dotenv').config();

/**
 * Valida que las variables de entorno requeridas estén presentes.
 * Lanza un error temprano si falta algo, en lugar de fallar más adelante.
 */
const required = ['API_KEY'];
const missing = required.filter((key) => !process.env[key]);

if (missing.length > 0) {
  throw new Error(
    `Faltan variables de entorno requeridas: ${missing.join(', ')}. Revisa tu archivo .env`
  );
}

module.exports = {
  API_KEY: process.env.API_KEY,
  /** Endpoint de la API GraphQL de Grid. Se puede sobrescribir desde .env */
  GRID_ENDPOINT: process.env.GRID_ENDPOINT || 'https://api-op.grid.gg/central-data/graphql',
};

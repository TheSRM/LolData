/**
 * Consultas GraphQL del dominio LoL.
 *
 * IMPORTANTE: Los nombres de tipos y campos (summoner, name, level, etc.)
 * son placeholders. Ajusta estos nombres al esquema real de la API de Grid
 * una vez que lo introspecciones o consultes la documentación.
 */

const GET_SUMMONER_BY_NAME = `
  query GetSummonerByName($name: String!) {
    summoner(name: $name) {
      id
      name
      level
    }
  }
`;

const TEST_CONNECTION = `
  query {
    __typename
  }
`;

module.exports = {
  GET_SUMMONER_BY_NAME,
  TEST_CONNECTION,
};

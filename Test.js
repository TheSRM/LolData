const API_KEY = process.env.API_KEY
const ENDPOINT = "https://api-op.grid.gg/central-data/graphql";

if (!API_KEY) {
  console.error(/* escribe un mensaje de aviso entre comillas */);
  process.exit(1);
}

console.log("Configuración lista, usando el endpoint:", ENDPOINT);
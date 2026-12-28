const lolService = require('./services/lolService');

/**
 * Punto de entrada de la aplicación.
 * Aquí se orquesta el flujo. En el futuro puedes reemplazar esta consola
 * por un servidor Express, Fastify, un CLI o una interfaz web sin tocar
 * los servicios ni el cliente GraphQL.
 */
async function main() {
  try {
    console.log('🔌 Probando conexión con la API de Grid...');

    const result = await lolService.testConnection();

    console.log('✅ Conexión exitosa.');
    console.log('📦 Respuesta de la API:', JSON.stringify(result, null, 2));

    // Ejemplo descomentado para cuando ajuste el esquema real:
    // const summoner = await lolService.getSummonerByName('TuNombreDeInvocador');
    // console.log('👤 Invocador:', summoner);
  } catch (error) {
    if (error.name === 'GraphQLError') {
      console.error('❌ Error de GraphQL:', JSON.stringify(error.errors, null, 2));
    } else {
      console.error('❌ Error:', error.message);
    }
    process.exit(1);
  }
}

main();

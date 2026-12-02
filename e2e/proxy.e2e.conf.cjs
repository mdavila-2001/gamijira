// Proxy de desarrollo para la prueba e2e: apunta al backend en E2E_API_PORT.
// El proxy.conf.json normal (puerto 3000) no se modifica.
module.exports = {
  '/api': {
    target: `http://localhost:${process.env.E2E_API_PORT ?? '3001'}`,
    secure: false,
    changeOrigin: true,
  },
};

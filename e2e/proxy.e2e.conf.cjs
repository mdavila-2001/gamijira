module.exports = {
  '/api': {
    target: `http://localhost:${process.env.E2E_API_PORT ?? '3001'}`,
    secure: false,
    changeOrigin: true,
  },
};

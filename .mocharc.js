require('dotenv').config({ quiet: true });

module.exports = {
  timeout: Number(process.env.REQUEST_TIMEOUT) || 10000,
  reporter: 'mochawesome',
  'reporter-option': [
    'reportDir=reports/mochawesome',
    'reportFilename=relatorio-testes-api',
    'reportTitle=Shopping API - Testes automatizados',
    'reportPageTitle=Shopping API - Testes',
    'charts=true',
    'code=true',
  ],
};

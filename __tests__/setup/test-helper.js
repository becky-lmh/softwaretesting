require('dotenv').config({ path: '.env' });

const axios = require("axios");
const api = axios.create({ validateStatus: () => true });

module.exports = {
  prepare: (endpoint) => {
    return `${process.env.BASE_URL}:${process.env.PORT}${process.env.URL_POSTFIX}${endpoint}`;
  },
  api
};
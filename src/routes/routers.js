const express = require('express');
const router = express.Router();

const {pedidosRoutes} = require('./pedidosRoutes');
const {clienteRoutes} = require('./clienteRoutes');
const {entregaRoutes} = require('./entregaRoutes');

router.use('/', pedidosRoutes)
router.use('/', clienteRoutes)
router.use('/', entregaRoutes)

module.exports = { router }
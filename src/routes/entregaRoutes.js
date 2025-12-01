const express = require('express');
const entregaRoutes = express.Router();
const {entregaController} = require('../controllers/entregaController');


entregaRoutes.post('/entrega', entregaController.criaNovaEntrega)
entregaRoutes.get('/entregas/:id', entregaController.mostraTodasEntregas);
entregaRoutes.put('/entrega/:id', entregaController.atualizaEntrega);

module.exports = {entregaRoutes}
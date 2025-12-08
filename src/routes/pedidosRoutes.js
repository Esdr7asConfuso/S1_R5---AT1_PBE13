const express = require('express');
const pedidosRoutes = express.Router();
const { pedidosController } = require('../controllers/pedidosController');

pedidosRoutes.post('/pedidos', pedidosController.criaPedido);
pedidosRoutes.get('/pedidos', pedidosController.selecionaTodosPedidos);
pedidosRoutes.put('/pedidos/:id_pedido', pedidosController.atualizaPedido);
pedidosRoutes.delete('/pedidos/:id_pedido', pedidosController.deletePedido);

module.exports = { pedidosRoutes }; 
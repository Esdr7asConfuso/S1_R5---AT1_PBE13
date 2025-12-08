const express = require('express');
const clienteRoutes=express.Router();

const {clienteController} = require('../controllers/clienteController');

clienteRoutes.post('/clientes',clienteController.criarCliente);
clienteRoutes.get('/clientes', clienteController.selecionarTodosClientes);
clienteRoutes.get('/cliente/:id', clienteController.buscarClientePorId);
clienteRoutes.put('/clientes/:id_cliente', clienteController.atualizaCliente);
clienteRoutes.delete('/clientes/:id_cliente', clienteController.excluirCliente);

module.exports = {clienteRoutes}
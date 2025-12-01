const { clienteModel, ClienteModel } = require('../models/clienteModels');
const { pedidosModel } = require('../models/pedidosModels');

const pedidosController = {

/**
     * cria um novo cliente
     *
     * @param {string} pCpfCliente - CPF do cliente.
     * @param {string} pDataEntrega - Data da entrega (YYYY-MM-DD).
     * @param {string} pTipoEntrega - Tipo de entrega: "normal" ou "urgente".
     * @param {number} pDistancia - Distância percorrida em km.
     * @param {number} pKgPeso - Peso da carga em kg.
     * @param {number} pKmValor - Valor calculado pela distância.
     * @param {number} pKgValor - Valor calculado pelo peso.
     * @returns {Promise<object>} Retorna informações do INSERT (insertId, affectedRows).
     *
     * @example
     * const resultado = await pedidosModel.inserirPedido(
     *   "12345678901",
     *   "2025-01-20",
     *   "urgente",
     *   12,
     *   30,
     *   120,
     *   600
     * );
     *
     * // Resultado esperado
     * {
     *   insertId: 15,
     *   affectedRows: 1
     * }
     */

    criaPedido: async (req, res) => {
        try {
            const {

                cpf_cliente,
                data_entrega,
                tipo_entrega,
                distancia,
                kg_peso,
                km_valor,
                kg_valor
            } = req.body;

            console.log(
                cpf_cliente,
                data_entrega,
                tipo_entrega,
                distancia,
                kg_peso,
                km_valor,
                kg_valor)

            if (!cpf_cliente || !data_entrega || !tipo_entrega || !distancia || !kg_peso || !km_valor || !kg_valor) {
                return res.status(400).json({ erro: "Todos os campos devem ser preenchidos." });
            }

            if (tipo_entrega !== "normal" && tipo_entrega !== "urgente") {
                return res.status(400).json({ erro: "O tipo de entrega deve ser 'normal' ou 'urgente'." });
            }
            
            const resultado = await pedidosModel.inserirPedido(

                cpf_cliente,
                data_entrega,
                tipo_entrega,
                distancia,
                kg_peso,
                km_valor,
                kg_valor

            );

            return res.status(201).json({
                mensagem: "Pedido cadastrado com sucesso!",
                resultado
            });

        } catch (error) {
            console.error(error);
            return res.status(500).json({
                message: "Erro no servidor.",
                erro: error.message
            });
        }
    },

    /**
     * Seleciona todos os pedidos cadastrados.
     *
     * @returns {Promise<object[]>} Retorna lista completa de pedidos.
     *
     * @example
     * const lista = await pedidosModel.selecionarTodos();
     */

    selecionaTodosPedidos: async (req, res) => {
        try {
            const pedidos = await pedidosModel.selecionarTodos();
            const pedidosComCliente = await Promise.all(pedidos.map(async (pedido) => {
                const cliente = await ClienteModel.selecionarClientePorCpf(pedido.cpf_cliente);
                return {
                    pedido, cliente_nome: cliente ? cliente.nome : null
                };
            }));
            return res.status(200).json(pedidosComCliente);
        } catch (erro) {
            return res.status(500).json({
                erro: erro.message || "Erro ao buscar pedidos."
            });
        }
    },

    /**
     * Atualiza um pedido existente.
     *
     * @param {string} pIdEntrega - ID da entrega (se existir).
     * @param {string} pCpfCliente - CPF do cliente.
     * @param {string} pDataEntrega - Data da entrega.
     * @param {string} pTipoEntrega - Tipo da entrega.
     * @param {number} pDistancia - Distância percorrida.
     * @param {number} pKgPeso - Peso em kg.
     * @param {number} pKmValor - Valor referente ao km.
     * @param {number} pKgValor - Valor referente ao peso.
     * @param {number} pIdPedido - ID do pedido a ser atualizado.
     * @returns {Promise<object>} Retorna o resultado da atualização.
     *
     * @example
     * const resultado = await pedidosModel.atualizarPedido(
     *   null,
     *   "12345678901",
     *   "2025-01-20",
     *   "normal",
     *   10,
     *   20,
     *   80,
     *   400,
     *   15
     * );
     */

    atualizaPedido: async (req, res) => {
        try {
            const { id_pedido } = req.params;
            const { tipo_entrega, distancia, kg_peso } = req.body;

            if (!id_pedido) {
                return res.status(400).json({ erro: "ID do pedido é obrigatório." });
            }

            if (!tipo_entrega || distancia == null || kg_peso == null) {
                return res.status(400).json({ erro: "Todos os campos devem ser preenchidos." });
            }

            const resultado = await pedidosModel.atualizarPedido(
                id_pedido,
                tipo_entrega,
                distancia,
                kg_peso
            );

            return res.status(200).json({
                mensagem: "Pedido atualizado com sucesso!",
                resultado
            });

        } catch (error) {
            console.error(error);
            return res.status(500).json({
                message: "Erro no servidor.",
                erro: error.message
            });
        }
    },

    /**
     * Exclui um pedido peli id do cliente.
     *
     * @param {number} pIdPedido - ID do pedido.
     * @returns {Promise<object>} Retorna o resultado da exclusão.
     *
     * @example
     * const resultado = await pedidosModel.excluirPedido(15);
     */

deletePedido: async (req, res) => {
        try {
            const id = Number (req.params.id_pedido);
            if(!id || !Number.isInteger(id)) {
                return res.status(400).json({message: 'Forneça um ID válido'});
}
            const PedidoSelecionado = await pedidosModel.selecionarPorId(id);
            if (PedidoSelecionado.length === 0){
                throw new Error ('Registro não localizado');
            } else {
                const resultado = await pedidosModel.excluirPedido(id);
                if(resultado.affectedRows === 1){
                res.status(200).json({message: 'produto excluido com sucesso', data: resultado});
            } else{
                throw new Error('Não foi possível excluir o produto');
            }
}
        }catch (error) {
            console.error(error);
            res.status(500).json({message: 'Ocorreu um erro no servidor', errorMessage: error.message});
        }
    }
};



module.exports = { pedidosController };

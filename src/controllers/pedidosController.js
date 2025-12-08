const { clienteModel, ClienteModel } = require('../models/clienteModels');
const { pedidosModel } = require('../models/pedidosModels');

const pedidosController = {

    /**
     ** Cria um pedido.
     *
     * @param {string} pCpfCliente - CPF do cliente.
     * @param {string} pDataEntrega - Data da entrega (formato YYYY-MM-DD).
     * @param {string} pTipoEntrega - Tipo de entrega: "normal" ou "urgente".
     * @param {number} pDistancia - Distância percorrida em quilômetros.
     * @param {number} pKgPeso - Peso da carga em kg.
     * @param {number} pKmValor - Valor calculado pela distância.
     * @param {number} pKgValor - Valor calculado pelo peso.
     * @returns {Promise<object>} Retorna informações do INSERT, incluindo `insertId` e `affectedRows`.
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
                id_cliente,
                data_entrega,
                tipo_entrega,
                distancia,
                kg_peso
            } = req.body;

            
            if (!id_cliente || !data_entrega || !tipo_entrega || !distancia || !kg_peso) {
                return res.status(400).json({ erro: "Todos os campos devem ser preenchidos." });
            }

            if (tipo_entrega !== "normal" && tipo_entrega !== "urgente") {
                return res.status(400).json({ erro: "O tipo de entrega deve ser 'normal' ou 'urgente'." });
            }

            
            const km_valor = 5; 
            const kg_valor = 10; 
            const taxa_extra = tipo_entrega === 'urgente' ? 20 : 0; 

            // Cálculos
            const valor_distancia = distancia * km_valor;
            const valor_peso = kg_peso * kg_valor;
            const desconto = tipo_entrega === 'normal' && valor_distancia > 50 ? 10 : 0; 
            const valor_total = valor_distancia + valor_peso + taxa_extra - desconto;

            
            const resultado = await pedidosModel.inserirPedido(
                id_cliente,
                data_entrega,
                tipo_entrega,
                distancia,
                kg_peso,
                km_valor,
                kg_valor,
                'pendente',       
                valor_distancia,
                desconto,
                taxa_extra,
                valor_total,
                valor_peso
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
     * @returns {Promise<object[]>} Retorna uma lista com todos os pedidos.
     *
     * @example
     * const lista = await pedidosModel.selecionarTodos();
     */

    selecionaTodosPedidos: async (req, res) => {
        try {
            const pedidos = await pedidosModel.selecionarTodos();

            return res.status(200).json(pedidos);
        } catch (erro) {
            return res.status(500).json({
                erro: erro.message || "Erro ao buscar pedidos."
            });
        }
    },

    /**
 * Atualiza um pedido existente.
 * @param {string} pIdEntrega - ID da entrega (se existir).
 * @param {string} pCpfCliente - CPF do cliente.
 * @param {string} pDataEntrega - Data da entrega.
 * @param {string} pTipoEntrega - Tipo da entrega.
 * @param {number} pDistancia - Distância percorrida.
 * @param {number} pKgPeso - Peso em kg.
 * @param {number} pKmValor - Valor referente ao km.
 * @param {number} pKgValor - Valor referente ao peso.
 * @param {number} pIdPedido - ID do pedido a ser atualizado.
 * @returns {Promise<object>}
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
            const { data_entrega, tipo_entrega, distancia, kg_peso, km_valor, kg_valor } = req.body;

            if (!id_pedido) {
                return res.status(400).json({ erro: "ID do pedido é obrigatório." });
            }

            if (!tipo_entrega || distancia == null || kg_peso == null) {
                return res.status(400).json({ erro: "Todos os campos devem ser preenchidos." });
            }

            
            // const km_valor = 5; 
            // const kg_valor = 10; 
            const taxa_extra = tipo_entrega === 'urgente' ? 20 : 0; 

            // Cálculos
            const valor_distancia = distancia * km_valor;
            const valor_peso = kg_peso * kg_valor;
            const desconto = tipo_entrega === 'normal' && valor_distancia > 50 ? 10 : 0; 
            const valor_total = valor_distancia + valor_peso + taxa_extra - desconto;


            const resultado = await pedidosModel.atualizarPedido(
                data_entrega,
                tipo_entrega,
                distancia,
                kg_peso,
                km_valor,
                kg_valor,
                id_pedido,
                'calculado',
                valor_distancia,
                desconto,
                taxa_extra,
                valor_total,
                valor_peso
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
 * Exclui um pedido pelo ID
 *
 * @param {number} pIdPedido - ID do pedido excluido.
 * @returns {Promise<object>} Retorna o resultado.
 *
 */

    deletePedido: async (req, res) => {
        try {
            const id = Number(req.params.id_pedido);
            if (!id || !Number.isInteger(id)) {
                return res.status(400).json({ message: 'Forneça um ID válido' });
            }
            const PedidoSelecionado = await pedidosModel.selecionarPorId(id);
            if (PedidoSelecionado.length === 0) {
                throw new Error('Registro não localizado');
            } else {
                const resultado = await pedidosModel.excluirPedido(id);
                if (resultado.affectedRows === 1) {
                    res.status(200).json({ message: 'produto excluido com sucesso', data: resultado });
                } else {
                    throw new Error('Não foi possível excluir o produto');
                }
            }
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Ocorreu um erro no servidor', errorMessage: error.message });
        }
    }
};



module.exports = { pedidosController };

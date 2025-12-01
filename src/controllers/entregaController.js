
const { query } = require('../config/db');
const { entregaModel } = require('../models/entregaModels');
const { pedidosModel } = require('../models/pedidosModels');

const entregaController = {

    /**
     * @function mostraTodasEntregas
     * 
     * @description
     * Controlador responsável por listar todas as entregas cadastradas no sistema.
     * - Chama o model para consultar todos os registros.
     * - Retorna uma mensagem caso não existam entregas cadastradas.
     * 
     * @param {Object} req - Requisição HTTP.
     * @param {Object} res - Resposta HTTP enviada ao cliente.
     * 
     * @returns {JSON} Lista de entregas ou mensagem informativa.
     */

    mostraTodasEntregas: async (req, res) => {
        try {
        const entregas = await entregaModel.mostraTodasEntregas();

        if (entregas.length === 0) {
            return res.status(200).json({ mensagem: "Nenhuma entrega encontrada." });
        }

        return res.status(200).json(entregas);

    } catch (error) {
        return res.status(500).json({
            erro: "Erro ao listar entregas.",
            detalhes: error.message
        });
    }
},

    /**
     * @function criaNovaEntrega
     * 
     * @description
     * Controlador responsável por criar uma nova entrega a partir de um pedido existente.
     * - Valida a existência do id do pedido.
     * - Calcula valores baseados em distância, peso e tipo de entrega.
     * - Aplica descontos e taxas extras quando aplicáveis.
     * - Chama o model para inserir a nova entrega no banco.
     * 
     * @param {Object} req - Requisição HTTP contendo os dados do pedido e status da entrega.
     * @param {Object} res - Resposta HTTP enviada ao cliente.
     * 
     * @returns {JSON} Mensagem de sucesso e dados da entrega criada.
     */

criaNovaEntrega: async (req, res) => {
    try {
        const { id_pedido, status_entrega } = req.body;
        const status = status_entrega 

        if (!id_pedido) {
            return res.status(400).json({ erro: "O campo id_pedido é obrigatório." });
        }

        const pedidos = await pedidosModel.selecionarPorId(id_pedido);
        if (pedidos.length === 0) {
            return res.status(404).json({ erro: "Pedido não encontrado." });
        }

        const { distancia, kg_peso, tipo_entrega } = pedidos[0];

        const km_valor = 2;   
        const kg_valor = 5;   
        let taxa_extra = 50;  

        const valor_distancia = distancia * km_valor;
        const valor_peso = kg_peso * kg_valor;

        let valor_total = valor_distancia + valor_peso;
        const acrescimo_valor = tipo_entrega === "urgente" ? valor_total * 0.2 : 0;
        valor_total += acrescimo_valor;

        const desconto = valor_total > 500 ? valor_total * 0.1 : 0;
        valor_total -= desconto;

        taxa_extra = kg_peso > 50 ? taxa_extra : 0;
        valor_total += taxa_extra;

        const resultado = await entregaModel.criarNovaEntrega(
            id_pedido,
            status,
            valor_distancia,
            valor_peso,
            desconto,
            taxa_extra,
            valor_total
        );

        return res.status(201).json({
            mensagem: "Entrega criada com sucesso!",
            entrega: resultado
        });

    } catch (error) {
        return res.status(500).json({
            erro: "Erro interno no servidor.",
            detalhes: error.message
        });
    }
},

/**
     * @function atualizaEntrega
     * 
     * @description
     * Controlador responsável por atualizar o status de uma entrega existente.
     * - Valida se o ID da entrega e o novo status foram fornecidos.
     * - Chama o model para atualizar o status no banco de dados.
     * 
     * @param {Object} req - Requisição HTTP contendo o ID da entrega e novo status.
     * @param {Object} res - Resposta HTTP enviada ao cliente.
     * 
     * @returns {JSON} Mensagem de sucesso e resultado da atualização.
     */

    atualizaEntrega: async (req, res) => {
    try {
        const { id } = req.params; 
        const {status_entrega} = req.body; 
        

        if (!id || !status_entrega) {
            return res.status(400).json({ erro: "ID da entrega e novo status devem ser fornecidos." });
        }

        const resultado = await entregaModel.atualizaEntrega(id, status_entrega);

        return res.status(200).json({
            mensagem: "Status da entrega atualizado com sucesso!",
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
     * @function deletaEntrega
     * 
     * @description
     * Controlador responsável por excluir uma entrega do sistema.
     * - Valida se o ID da entrega foi fornecido e se é um número válido.
     * - Chama o model para remover a entrega do banco de dados.
     * @param {Object} req - Requisição HTTP contendo o ID da entrega a ser excluída.
     * @param {Object} res - Resposta HTTP enviada ao cliente.
     * 
     * @returns {JSON} Mensagem de sucesso ou erro em caso de falha.
     */
    
    deletaEntrega : async (req,res) => {
        
        try {
            const { id } = req.query.id;
            if (!id || isNaN(id)){
                return res.status(400).json({ erro: "ID da entrega deve ser fornecido e ser um número válido." });
            }
            const resultado = await entregaModel.excluirEntrega(id);
            
        } catch (error) {
            console.error(error);
            return res.status(500).json({
                message: "Erro no servidor.",
                erro: error.message
            });
        }
    }
}

module.exports = { entregaController };

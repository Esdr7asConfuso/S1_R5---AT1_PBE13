const { query } = require('../config/db');
const {ClienteModel} = require('../models/clienteModel');

const ClienteController = {



    criarCliente: async (req, res) => {
        try {
            const {
                nome_cliente, 
                cpf_cliente,  
                data_nacimento, 
                email_cliente, 
                numero_casa,  
                bairro_cliente, 
                cidade_cliente, 
                estado_cliente, 
                cep_cliente
                
            } = req.body;
            if (!nome_cliente || !cpf_cliente || !data_nacimento || !email_cliente || !numero_casa || !bairro_cliente || !cidade_cliente || !estado_cliente || !cep_cliente) {
                return res.status(400).json({ erro: "Todos os campos principais devem ser preenchidos." });
            };
            const cpfExistente = await ClienteModel.selecionarClientePorCpf(cpf_cliente);
            if (cpfExistente) {
                return res.status(409).json({ erro: "CPF já cadastrado no sistema." });
            }

            const resultado = await ClienteModel.criarCliente(
                nome_cliente,
                cpf_cliente,
                data_nacimento,
                email_cliente,
                numero_casa,
                bairro_cliente,
                cidade_cliente,
                estado_cliente,
                cep_cliente
            );

            return res.status(201).json({
                mensagem: "Cliente cadastrado com sucesso!",
                resultado
            });

        } catch (error) { return res.status(500).json({ erro: error.message });
        }
    },

    selecionaTodosClientes: async (req, res) => {
        try {
            const clientes = await ClienteModel.selecionaTodosClientes();
            if (clientes.length === 0) {
                return res.status(200).json({ mensagem: "lista de clientes vazia" });
            }
            return res.status(200).json(clientes);

        } catch (error) {
            return res.status(500).json({ erro: error.message });
        }
    },

    atualizaCliente: async (req, res) => {
        try {
            const { id } = req.params; 
            
            const {
                nome_cliente,
                cpf_cliente,
                data_nacimento,
                email_cliente,
                numero_casa,
                bairro_cliente,
                cidade_cliente,
                estado_cliente,
                cep_cliente
            } = req.body;

            if (!id) {
                return res.status(400).json({ erro: "ID do cliente é obrigatório." });
            }

            const resultado = await ClienteModel.atualizaCliente(
                id, 
                nome_cliente,
                cpf_cliente,
                data_nacimento,
                email_cliente,
                numero_casa,
                bairro_cliente,
                cidade_cliente,
                estado_cliente,
                cep_cliente
            );

            if (resultado.affectedRows === 0) {
            return res.status(404).json({ mensagem: "Cliente não encontrado ou nenhum dado para atualizar." });
            }

            return res.status(200).json({
                mensagem: "Cliente atualizado com sucesso!",
                resultado
            });

        } catch (error) {
            return res.status(500).json({ erro: error.message });
        }
    },


};

module.exports = {ClienteController};
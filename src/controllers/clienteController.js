const { query } = require('../config/db');
const {ClienteModel} = require('../models/clienteModels');

const clienteController = {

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
                cep_cliente,
                logradouro

            } = req.body;
            if (!nome_cliente || !cpf_cliente || !data_nacimento || !email_cliente || !numero_casa || !bairro_cliente || !cidade_cliente || !estado_cliente || !cep_cliente || !logradouro) {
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
                cep_cliente,
                logradouro
            );

            return res.status(201).json({
                mensagem: "Cliente cadastrado com sucesso!",
                resultado
            });

        } catch (error) { return res.status(500).json({ erro: error.message });
        }
    },

    /**
 * @function selecionarTodosClientes
 *
 * @description
 * Controlador responsável por listar todos os clientes cadastrados.
 * Retorna uma mensagem caso não exista nenhum cliente registrado.
 *
 * @async
 * @param {object} req - Objeto de requisição Express.
 * @param {object} res - Objeto de resposta Express.
 *
 * @returns {JSON}
 * - 200: Lista de clientes ou mensagem indicando lista vazia.
 * - 500: Erro interno do servidor.
 */

    selecionarTodosClientes: async (req, res) => {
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

    /**
 * @function atualizaCliente
 *
 * @description
 * Controlador responsável por atualizar os dados de um cliente.
 * Recebe o ID via `req.params` e os dados atualizados via `req.body`.
 *
 * @async
 * @param {object} req - Objeto de requisição Express contendo parâmetros e corpo.
 * @param {object} res - Objeto de resposta Express.
 *
 * @returns {JSON}
 * - 200: Cliente atualizado com sucesso.
 * - 400: ID não informado.
 * - 404: Cliente não encontrado ou nenhum dado alterado.
 * - 500: Erro interno ao tentar atualizar.
 */

    atualizaCliente: async (req, res) => {
        try {
            const { id_cliente } = req.params; 
            
            const {
                nome_cliente,
                cpf_cliente,
                data_nacimento,
                email_cliente,
                numero_casa,
                bairro_cliente,
                cidade_cliente,
                estado_cliente,
                cep_cliente,
                logradouro

            } = req.body;

            if (!id_cliente) {
                return res.status(400).json({ erro: "ID do cliente é obrigatório." });
            }

            const resultado = await ClienteModel.atualizaCliente(
                id_cliente, 
                nome_cliente,
                cpf_cliente,
                data_nacimento,
                email_cliente,
                numero_casa,
                bairro_cliente,
                cidade_cliente,
                estado_cliente,
                cep_cliente,
                logradouro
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
    
    /**
 * @function buscarClientePorId
 *
 * @description
 * Controlador responsável por buscar um cliente específico pelo ID.
 * O ID pode ser recebido através de query (`?id=1`) ou params (`/clientes/1`).
 *
 * @async
 * @param {object} req - Objeto de requisição Express.
 * @param {object} res - Objeto de resposta Express.
 *
 * @returns {JSON}
 * - 200: Cliente encontrado.
 * - 400: ID inválido.
 * - 404: Cliente não encontrado.
 * - 500: Erro interno do servidor.
 */

    buscarClientePorId: async (req, res) => {
        try {
            const id = Number(req.query.id || req.params.id);
            if (!Number.isInteger(id) || id <= 0) {
                return res.status(400).json({ message: 'Forneça um ID válido' });
            }

            const cliente = await ClienteModel.selecionarClientePorId (id);

            if (!cliente || cliente.length === 0) {
                return res.status(404).json({ message: 'Cliente não encontrado' });
            }

            res.status(200).json({ message: 'Cliente encontrado', data: cliente });
        } catch (error) {
            res.status(500).json({
                message: 'Erro interno no servidor',
                error: error.message
            });
        }
    },

    /**
 * @function excluirCliente
 *
 * @description
 * Controlador responsável por deletar um cliente pelo ID informado.
 * Antes de excluir, verifica se o cliente existe.
 *
 * @async
 * @param {object} req - Objeto de requisição Express.
 * @param {object} res - Objeto de resposta Express.
 *
 * @returns {JSON}
 * - 200: Cliente excluído com sucesso.
 * - 400: ID inválido.
 * - 500: Erro ao tentar excluir cliente.
 */

    excluirCliente: async (req, res) => {
        try {
            const id = Number (req.params.id);
            if(!id || !Number.isInteger(id)) {
                return res.status(400).json({message: 'Forneça um ID válido'});
            }
            const clienteSelecionado  = await ClienteModel.selecionarClientePorId(id);
            if (clienteSelecionado.length === 0){
                throw new Error ('Registro não localizado');
            } else {
                const resultado = await ClienteModel.deletarCliente(id);
                if(resultado.affectedRows === 1){
                res.status(200).json({message: 'cliente excluido com sucesso', data: resultado});
            } else{
                throw new Error('Não foi possível excluir o cliente');
            }
}
        }catch (error) {
            console.error(error);
            res.status(500).json({message: 'Ocorreu um erro no servidor', errorMessage: error.message});
        }
    }
};




module.exports = {clienteController};
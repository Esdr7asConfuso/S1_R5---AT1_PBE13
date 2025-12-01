const pool = require('../config/db'); 

const ClienteModel = {
/**
 * @function criarCliente
 * 
 * @description
 * Cria um novo cliente no banco de dados, verificando antes se já existe
 * um cliente cadastrado com o mesmo nome. Caso exista, a operação é abortada.
 *
 * @async
 * @param {string} nome_cliente - Nome completo do cliente.
 * @param {string} cpf_cliente - CPF do cliente.
 * @param {string} data_nacimento - Data de nascimento do cliente.
 * @param {string} email_cliente - Endereço de e-mail do cliente.
 * @param {string|number} numero_casa - Número residencial.
 * @param {string} bairro_cliente - Bairro onde o cliente reside.
 * @param {string} cidade_cliente - Cidade do cliente.
 * @param {string} estado_cliente - Estado do cliente.
 * @param {string} cep_cliente - Código postal.
 * @param {string} logradouro - Nome da rua/avenida.
 *
 * @returns {Promise<object>} Objeto contendo o resultado da inserção.
 *
 * @throws {Error} Caso o nome já esteja cadastrado ou erro de banco.
 */


criarCliente: async (nome_cliente, cpf_cliente, data_nacimento, email_cliente, numero_casa, bairro_cliente, cidade_cliente, estado_cliente, cep_cliente, logradouro) => {
    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        const sqlVerificaNome = 'SELECT nome_cliente FROM cliente WHERE nome_cliente = ?';
        const [nomeExistente] = await connection.query(sqlVerificaNome, [nome_cliente]);

        if (nomeExistente.length > 0) {
            throw new Error('Nome completo já cadastrado');
        }

        const sqlCliente = `
            INSERT INTO cliente 
            (nome_cliente, cpf_cliente, data_nacimento, email_cliente, numero_casa, bairro_cliente, cidade_cliente, estado_cliente, cep_cliente, logradouro)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?,?)
        `;

        const valuesCliente = [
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
        ];

        const [rowsCliente] = await connection.query(sqlCliente, valuesCliente);

        await connection.commit();

        return rowsCliente;

    } catch (error) {
        await connection.rollback();
        throw error;
    }
},

/**
 * @function selecionaTodosClientes
 * 
 * @description
 * Retorna todos os clientes cadastrados na tabela `cliente`.
 *
 * @async
 * @returns {Promise<Array<object>>} Lista de todos os clientes.
 *
 * @throws {Error} Caso ocorra algum erro na consulta ao banco.
 */


selecionaTodosClientes: async () => {
    const connection = await pool.getConnection();

    try {
        const sql = 'SELECT * FROM cliente';
        const [rows] = await connection.query(sql);
        return rows;

    } catch (error) {
        await connection.rollback();
        throw error;
    }
},

/**
 * @function atualizaCliente
 *
 * @description
 * Atualiza as informações de um cliente existente com base no ID informado.
 *
 * @async
 * @param {number} id_cliente - ID do cliente que será atualizado.
 * @param {string} nome_cliente - Nome completo do cliente.
 * @param {string} cpf_cliente - CPF do cliente.
 * @param {string} data_nacimento - Data de nascimento do cliente.
 * @param {string} email_cliente - Endereço de e-mail atualizado.
 * @param {string|number} numero_casa - Número da residência.
 * @param {string} bairro_cliente - Bairro atualizado.
 * @param {string} cidade_cliente - Cidade atualizada.
 * @param {string} estado_cliente - Estado atualizado.
 * @param {string} cep_cliente - CEP atualizado.
 * @param {string} logradouro - Logradouro atualizado (rua/avenida).
 *
 * @returns {Promise<object>} Resultado da operação de atualização.
 *
 * @throws {Error} Caso ocorra erro ao atualizar o banco.
 */

atualizaCliente: async (id_cliente, nome_cliente, cpf_cliente, data_nacimento, email_cliente, numero_casa, bairro_cliente, cidade_cliente, estado_cliente, cep_cliente, logradouro) => {
    const connection = await pool.getConnection();

    try {
        const sql = `
            UPDATE cliente
            SET nome_cliente = ?, cpf_cliente = ?, data_nacimento = ?, email_cliente = ?, numero_casa = ?, bairro_cliente = ?, cidade_cliente = ?, estado_cliente = ?, cep_cliente = ?, logradouro = ?
            WHERE id_cliente = ?
        `;

        const values = [
            nome_cliente,
            cpf_cliente,
            data_nacimento,
            email_cliente,
            numero_casa,
            bairro_cliente,
            cidade_cliente,
            estado_cliente,
            cep_cliente,
            logradouro,
            id_cliente,
        ];

        const [rows] = await connection.query(sql, values);
        await connection.commit();
        return rows;

    } catch (error) {
        await connection.rollback();
        throw error;
    }   
},

/**
 * @function selecionarClientePorCpf
 * 
 * @description
 * Busca um cliente pelo CPF e retorna seus dados completos.
 *
 * @async
 * @param {string} cpf_cliente - CPF a ser pesquisado.
 *
 * @returns {Promise<object|null>} Dados do cliente ou `null` se não encontrado.
 *
 * @throws {Error} Caso ocorra erro na consulta.
 */


selecionarClientePorCpf: async (cpf_cliente) => {
    const connection = await pool.getConnection();

    try {
        const sql = 'SELECT * FROM cliente WHERE cpf_cliente = ?';
        const [rows] = await connection.query(sql, [cpf_cliente]);
        return rows[0];

    } catch (error) {
        throw error;
    }
},

/**
 * @function selecionarClientePorCpf
 * 
 * @description
 * Retorna os dados completos de um cliente através do ID.
 *
 * @async
 * @param {number} id_cliente - ID a ser pesquisado.
 *
 * @returns {Promise<object|null>} Dados do cliente ou `null` se não encontrado.
 *
 * @throws {Error} Caso ocorra erro na consulta.
 */

selecionarClientePorId: async (id_cliente) => {
    const connection = await pool.getConnection();
    try {
        const sql = 'SELECT * FROM cliente WHERE id_cliente = ?';
        const [rows] = await connection.query(sql, [id_cliente]);
        return rows[0];
    } catch (error) {
        throw error;
    }
},

/**
 * @function deletarCliente
 * 
 * @description
 * Deleta um cliente do banco de dados com base no seu ID.
 *
 * @async
 * @param {number} pId - ID do cliente que será removido.
 *
 * @returns {Promise<object>} Resultado da operação de deleção.
 *
 * @throws {Error} Caso ocorra erro ao deletar o registro.
 */

deletarCliente: async (pId) => {
        const sql = 'DELETE FROM cliente WHERE id_cliente = ?';
        const values = [pId];
        const [rows] = await pool.query(sql, values);
        return rows;

        }
};

module.exports = { ClienteModel };
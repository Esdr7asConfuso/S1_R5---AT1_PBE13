const pool = require('../config/db'); // ajuste o caminho conforme seu projeto

const ClienteModel = {

criarCliente: async (nome_cliente, cpf_cliente, data_nacimento, email_cliente, numero_casa, bairro_cliente, cidade_cliente, estado_cliente, cep_cliente) => {
    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        const sqlVerificaNome = 'SELECT nome_cliente FROM clientes WHERE nome_cliente = ?';
        const [nomeExistente] = await connection.query(sqlVerificaNome, [nome_cliente]);

        if (nomeExistente.length > 0) {
            throw new Error('Nome completo já cadastrado');
        }

        const sqlCliente = `
            INSERT INTO clientes 
            (nome_cliente, cpf_cliente, data_nacimento, email_cliente, numero_casa, bairro_cliente, cidade_cliente, estado_cliente, cep_cliente)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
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
            cep_cliente
        ];

        const [rowsCliente] = await connection.query(sqlCliente, valuesCliente);

        await connection.commit();

        return rowsCliente;

    } catch (error) {
        await connection.rollback();
        throw error;
    }
},

selecionaTodosClientes: async () => {
    const connection = await pool.getConnection();

    try {
        const sql = 'SELECT * FROM clientes';
        const [rows] = await connection.query(sql);
        return rows;

    } catch (error) {
        await connection.rollback();
        throw error;
    }
},

atualizaCliente: async (id_cliente, nome_cliente, cpf_cliente, data_nacimento, email_cliente, numero_casa, bairro_cliente, cidade_cliente, estado_cliente, cep_cliente) => {
    const connection = await pool.getConnection();

    try {
        const sql = `
            UPDATE clientes
            SET nome_cliente = ?, cpf_cliente = ?, data_nacimento = ?, email_cliente = ?, numero_casa = ?, bairro_cliente = ?, cidade_cliente = ?, estado_cliente = ?, cep_cliente = ?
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
            id_cliente
        ];

        const [rows] = await connection.query(sql, values);
        await connection.commit();
        return rows;

    } catch (error) {
        await connection.rollback();
        throw error;
    }   
},

selecionarClientePorCpf: async (cpf_cliente) => {
    const connection = await pool.getConnection();

    try {
        const sql = 'SELECT * FROM clientes WHERE cpf_cliente = ?';
        const [rows] = await connection.query(sql, [cpf_cliente]);
        return rows[0];

    } catch (error) {
        throw error;
    }
},

selecionarClientePorId: async (id_cliente) => {
    const connection = await pool.getConnection();
    try {
        const sql = 'SELECT * FROM clientes WHERE id_cliente = ?';
        const [rows] = await connection.query(sql, [id_cliente]);
        return rows[0];
    } catch (error) {
        throw error;
    }
}

};

module.exports = { ClienteModel };
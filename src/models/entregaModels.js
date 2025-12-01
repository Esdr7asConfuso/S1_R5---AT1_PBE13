const pool = require('../config/db');

const entregaModel = {
    
/**
 * @function mostraTodasEntregas
 *
 * @description
 * Retorna todas as entregas cadastradas no sistema.
 *
 * @async
 * @returns {Promise<Array<object>>} Lista com todos os registros da tabela "entregas".
 *
 * @throws {Error} Caso aconteça algum erro na execução da consulta.
 */

    mostraTodasEntregas: async () => {
        const connection = await pool.getConnection();
        try {
            const sql = 'SELECT * FROM entregas';
            const [rows] = await connection.query(sql);
            return rows;
        
        } catch (error) {
            throw error;
        } finally {
            connection.release();
        }
    },

    /**
 * @function criarNovaEntrega
 *
 * @description
 * Cria uma nova entrega no banco de dados, vinculada a um pedido já existente.
 * Todos os valores necessários para cálculo (distância, peso, taxas, desconto)
 * devem ser fornecidos previamente pelo controller.
 *
 * @async
 * @param {number} id_pedido - ID do pedido ao qual a entrega pertence.
 * @param {string} status_entrega - Status inicial da entrega (ex.: "pendente", "em transporte").
 * @param {number} valor_distancia - Valor calculado com base na distância percorrida.
 * @param {number} valor_peso - Valor calculado com base no peso do pedido.
 * @param {number} desconto - Valor de desconto aplicado.
 * @param {number} taxa_extra - Valor adicional cobrado (caso exista).
 * @param {number} valor_total - Valor final da entrega após todos os cálculos.
 *
 * @returns {Promise<object>} Resultado da operação de inserção no banco.
 *
 * @throws {Error} Caso ocorra falha ao inserir a nova entrega ou erro de transação.
 */


    criarNovaEntrega: async (id_pedido, status_entrega, valor_distancia, valor_peso, desconto, taxa_extra, valor_total) => {
    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        const sql = `
            INSERT INTO entregas
            (id_pedido, status_entrega, valor_distancia, valor_peso, desconto, taxa_extra, valor_total)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `;

        const values = [id_pedido, status_entrega, valor_distancia, valor_peso, desconto, taxa_extra, valor_total];
        const [rows] = await connection.query(sql, values);

        await connection.commit();

        return rows;

    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
},

/**
 * @function atualizaEntrega
 *
 * @description
 * Atualiza o status de uma entrega existente no banco.
 *
 * @async
 * @param {number} id_entrega - ID da entrega que será atualizada.
 * @param {string} status_entrega - Novo status da entrega.
 *
 * @returns {Promise<object>} Resultado da atualização realizada.
 *
 * @throws {Error} Caso ocorra falha na atualização ou na transação.
 */

atualizaEntrega: async (id_entrega, status_entrega) => {
        const connection = await pool.getConnection();
        try {
            const sql = 'UPDATE entregas SET status_entrega = ? WHERE id_entrega = ?';
            const values = [status_entrega, id_entrega];

            const [rows] = await connection.query(sql, values);

            await connection.commit(); 

            return rows; 
        } catch (error) {
            await connection.rollback();
            throw error;
        }
    },
    
    /**
 * @function excluirEntrega
 *
 * @description
 * Exclui uma entrega do banco com base no ID informado.
 * @async
 * @param {number} id_entrega - ID da entrega que será removida.
 *
 * @returns {Promise<object>} Resultado da exclusão.
 *
 * @throws {Error} Caso ocorra falha ao excluir a entrega.
 */

    excluirEntrega: async (id_entrega) => {
        const connection = await pool.getConnection();
        try {
            const sql = 'DELETE FROM entrega WHERE id_entrega = ?';
            const values = [id_entrega];
            const [rows] = await connection.query(sql, values);
            connection.commit();
            return [rows];
        } catch (error) {
            connection.rollback();
            throw error;
        }
    },
}

module.exports = { entregaModel }; 
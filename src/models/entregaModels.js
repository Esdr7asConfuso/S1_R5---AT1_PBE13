const pool = require('../config/db');

const entregaModel = {

mostraTodasEntregas: async () => {
    const connection = await pool.getConnection();
    try {
        const sql = 'SELECT * FROM entrega';
        const [rows] = await connection.query(sql);
        return rows;
    } catch (error) {
        throw error;
    } finally {
        connection.release();
    }
},

criarNovaEntrega: async (id_pedido, status = 'pendente') => {
    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        const sqlBuscaPedido = `
            SELECT id_cliente, cpf_cliente, data_entrega, tipo_entrega, distancia, kg_peso, km_valor, kg_valor
            FROM pedidos
            WHERE id_pedido = ?
        `;

        const [pedido] = await connection.query(sqlBuscaPedido, [id_pedido]);

        if (pedido.length === 0) {
            throw new Error("Pedido informado não existe.");
        }

        const { id_cliente, cpf_cliente, data_entrega, tipo_entrega, distancia, kg_peso, km_valor, kg_valor } = pedido[0];

        const valor_distancia = distancia * km_valor;
        const valor_peso = kg_peso * kg_valor;
        let valor_total = valor_distancia + valor_peso;

        const taxa_extra = tipo_entrega === 'urgente' ? valor_total * 0.20 : 0;

        const desconto = valor_total > 500 ? valor_total * 0.10 : 0;

        valor_total = valor_total + taxa_extra - desconto;

        const sqlInsert = `
            INSERT INTO entrega
            (id_cliente, status, valor_distancia, valor_peso, desconto, taxa_extra, valor_total)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `;

        const values = [
            id_cliente,
            status,
            valor_distancia,
            valor_peso,
            desconto,
            taxa_extra,
            valor_total
        ];

        const [rows] = await connection.query(sqlInsert, values);

        const sqlUpdatePedido = `UPDATE pedidos SET id_entrega = ? WHERE id_pedido = ?`;
        await connection.query(sqlUpdatePedido, [rows.insertId, id_pedido]);

        await connection.commit();

        return {
            id_entrega: rows.insertId,
            id_cliente,
            status,
            valor_distancia,
            valor_peso,
            desconto,
            taxa_extra,
            valor_total
        };

    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
},

atualizaEntrega: async (id_entrega, status) => {
    const connection = await pool.getConnection();
    try {
        const sql = 'UPDATE entrega SET status = ? WHERE id_entrega = ?';
        const [rows] = await connection.query(sql, [status, id_entrega]);
        await connection.commit();
        return rows;
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
},

deletaEntrega: async (id_entrega) => {
    const connection = await pool.getConnection();
    try {
        const sql = 'DELETE FROM entrega WHERE id_entrega = ?';
        const [rows] = await connection.query(sql, [id_entrega]);
        await connection.commit();
        return rows;
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
},

}

module.exports = { entregaModel };
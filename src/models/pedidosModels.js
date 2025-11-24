const pool = require("../config/db");

const pedidoModel = {

    // Inserir novo pedido
    inserirPedido: async (pIdEntrega,pCpfCliente,pDataEntrega,pTipoEntrega,pDistancia,pKgPeso,pKmValor,pKgValor
    ) => {

        const sql = `
            INSERT INTO pedidos 
            (id_entrega, cpf_cliente, data_entrega, tipo_entrega, distancia, kg_peso, km_valor, kg_valor)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?);
        `;

        const values = [pIdEntrega,pCpfCliente,pDataEntrega,pTipoEntrega,pDistancia,pKgPeso,pKmValor,pKgValor
        ];

        const [rows] = await pool.query(sql, values);
        return rows;
    },

    // Selecionar pedido por ID
    selecionarPorId: async (pIdPedido) => {
        const sql = "SELECT * FROM pedidos WHERE id_pedido = ?;";
        const values = [pIdPedido];
        const [rows] = await pool.query(sql, values);
        return rows;
    },

    // Selecionar todos os pedidos
    selecionarTodos: async () => {
        const sql = "SELECT * FROM pedidos;";
        const [rows] = await pool.query(sql);
        return rows;
    },

    // Atualizar pedido
    atualizarPedido: async (pIdEntrega,pCpfCliente,pDataEntrega,pTipoEntrega,pDistancia,pKgPeso,pKmValor,pKgValor,pIdPedido
    ) => {

        const sql = `
            UPDATE pedidos 
            SET id_entrega=?, cpf_cliente=?, data_entrega=?, tipo_entrega=?, distancia=?, kg_peso=?, km_valor=?, kg_valor=?
            WHERE id_pedido=?;
        `;

        const values = [pIdEntrega,pCpfCliente,pDataEntrega,pTipoEntrega,pDistancia,pKgPeso,pKmValor,pKgValor,pIdPedido
        ];

        const [rows] = await pool.query(sql, values);
        return rows;
    },

    // Excluir pedido
    excluirPedido: async (pIdPedido) => {
        const sql = "DELETE FROM pedidos WHERE id_pedido = ?;";
        const values = [pIdPedido];
        const [rows] = await pool.query(sql, values);
        return rows;
    }

};

module.exports = { pedidoModel };

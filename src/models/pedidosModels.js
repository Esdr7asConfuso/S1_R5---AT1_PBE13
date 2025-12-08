const pool = require("../config/db");

const pedidosModel = {

    /**
 * @function inserirPedido
 *
 * @description
 * Insere um novo pedido na tabela pedidos`.  
 * Todos os dados necessários devem ser enviados pelo controller,
 * incluindo distância, peso e valores calculados (km_valor e kg_valor).
 *
 * @async
 * @param {string} pCpfCliente - CPF do cliente associado ao pedido.
 * @param {string} pDataEntrega - Data prevista para entrega.
 * @param {string} pTipoEntrega - Tipo da entrega (ex.: "normal" ou "urgente").
 * @param {number} pDistancia - Distância percorrida em quilômetros.
 * @param {number} pKgPeso - Peso total do pedido em quilos.
 * @param {number} pKmValor - Valor calculado referente à distância.
 * @param {number} pKgValor - Valor calculado referente ao peso.
 *
 * @returns {Promise<object>} Resultado da operação de inserção.
 *
 * @throws {Error} Caso ocorra falha na execução da query.
 */

    inserirPedido: async (pidCliente, pDataEntrega, pTipoEntrega, pDistancia, pKgPeso, pKmValor, pKgValor,
        pStatusEntrega, pValorDistancia, pDesconto, pTaxaExtra, pValorTotal, pValorPeso) => {

        const sqlPedidos = `
        INSERT INTO pedidos 
        (id_cliente, data_entrega, tipo_entrega, distancia, kg_peso, km_valor, kg_valor)
        VALUES (?, ?, ?, ?, ?, ?, ?);`;
        const valuesPedidos = [pidCliente, pDataEntrega, pTipoEntrega, pDistancia, pKgPeso, pKmValor, pKgValor];
        const [rowsPedido] = await pool.query(sqlPedidos, valuesPedidos);

        const sqlEntrega = `
        INSERT INTO entregas 
        (id_pedido, status_entrega, valor_distancia, desconto, taxa_extra, valor_total, valor_peso)
        VALUES (?, ?, ?, ?, ?, ?, ?);`;
        const valuesEntrega = [
            rowsPedido.insertId,
            pStatusEntrega = 'pendente',
            pValorDistancia,
            pDesconto,
            pTaxaExtra,
            pValorTotal,
            pValorPeso
        ];
        const [rowsEntrega] = await pool.query(sqlEntrega, valuesEntrega);

        return { rowsPedido, rowsEntrega };
    },

    /**
 * @function selecionarPorId
 *
 * @description
 * Retorna um pedido específico filtrado pelo seu ID.
 *
 * @async
 * @param {number} pIdPedido - ID do pedido que será buscado.
 *
 * @returns {Promise<Array<object>>} Objeto com os dados do pedido encontrado.
 *
 * @throws {Error} Caso ocorra erro de consulta ao banco.
 */

    selecionarPorId: async (pIdPedido) => {
        const sql = "SELECT * FROM pedidos WHERE id_pedido = ?;";
        const values = [pIdPedido];
        const [rows] = await pool.query(sql, values);
        return rows;
    },

    /**
 * @function selecionarTodos
 *
 * @description
 * Busca e retorna todos os registros presentes na tabela `pedidos`.
 *
 * @async
 * @returns {Promise<Array<object>>} Lista de todos os pedidos cadastrados.
 *
 * @throws {Error} Caso ocorra erro durante a consulta.
 */

    selecionarTodos: async () => {
        const sql = "SELECT * FROM pedidos;";
        const [rows] = await pool.query(sql);
        return rows;
    },
    /**
 * @function atualizarPedido
 *
 * @description
 * Atualiza os dados de um pedido existente com base no ID informado.
 * A função pode atualizar id_entrega, informações do cliente, tipo,
 * peso, distância e valores calculados.
 *
 * @async
 * @param {number} pIdEntrega - ID da entrega associada ao pedido.
 * @param {string} pCpfCliente - CPF do cliente.
 * @param {string} pDataEntrega - Nova data de entrega.
 * @param {string} pTipoEntrega - Tipo de entrega atualizado.
 * @param {number} pDistancia - Distância atualizada.
 * @param {number} pKgPeso - Peso atualizado.
 * @param {number} pKmValor - Valor por km atualizado.
 * @param {number} pKgValor - Valor por kg atualizado.
 * @param {number} pIdPedido - ID do pedido que será alterado.
 *
 * @returns {Promise<object>} Resultado da operação de atualização.
 *
 * @throws {Error} Caso ocorra falha ao atualizar o registro.
 */

    atualizarPedido: async ( pDataEntrega, pTipoEntrega, pDistancia, pKgPeso, pKmValor, pKgValor, pIdPedido, pStatusEntrega, pValorDistancia, pDesconto, pTaxaExtra, pValorTotal, pValorPeso
    ) => {
        const connection = await pool.getConnection();
        try {
            await connection.beginTransaction();

            const sqlPedidos = `
                UPDATE pedidos 
                SET data_entrega = ?, tipo_entrega = ?, distancia = ?, 
                kg_peso = ?, km_valor = ?, kg_valor = ?
                WHERE id_pedido = ?;
            `;


            const valuesPedidos = [
                pDataEntrega,
                pTipoEntrega,
                pDistancia,
                pKgPeso,
                pKmValor,
                pKgValor,
                pIdPedido
            ];

            const [rowsPedidos] = await pool.query(sqlPedidos, valuesPedidos);

            const sqlEntrega = `
                UPDATE entregas
                SET status_entrega = ?, valor_distancia = ?, desconto = ?, taxa_extra = ?, 
                valor_total = ?, valor_peso = ?
                WHERE id_pedido= ?;
            `;
            const valuesEntrega = [
                pStatusEntrega,
                pValorDistancia,
                pDesconto,
                pTaxaExtra,
                pValorTotal,
                pValorPeso,
                pIdPedido
            ];

            const [rowsEntrega] = await pool.query(sqlEntrega, valuesEntrega);

            connection.commit();

            return {
                pedido: rowsPedidos,
                entrega: rowsEntrega
            };
        } catch (error) {
            connection.rollback();
            throw error;

        }

    },

    /**
 * @function excluirPedido
 *
 * @description
 * Deleta um pedido do banco com base no ID informado.
 *
 * @async
 * @param {number} pIdPedido - ID do pedido que será removido.
 *
 * @returns {Promise<object>} Resultado da exclusão.
 *
 * @throws {Error} Caso ocorra falha ao executar a exclusão.
 */

    excluirPedido: async (pIdPedido) => {
        const sql = "DELETE FROM pedidos WHERE id_pedido = ?;";
        const values = [pIdPedido];
        const [rows] = await pool.query(sql, values);
        return rows;
    }

};

module.exports = { pedidosModel };

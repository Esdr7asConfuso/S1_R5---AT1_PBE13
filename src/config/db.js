const mysql = require('mysql2/promise');

const pool = mysql.createPool({
    host: '10.87.169.27',
    user: 'thiago',
    password: 'MySQL1234',
    database: 'registro_seguro',
    port: 3308,
    waitForConnections: true, 
    connectionLimit: 10, 
    queueLimit: 0
});

(async () => {
    try {
        const connection = await pool.getConnection();
        console.log('conectado ao mysql');
        connection.release();
    } catch (error) {
        console.error(`erro ao tentar conectar ao mysql: ${error}`);

    }
})();


module.exports = pool ;
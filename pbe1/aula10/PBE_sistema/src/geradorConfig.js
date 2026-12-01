const fs = require("fs");
const path = require("path");

function gerarConfig(banco, destino) {
    const codigo = `const mysql = require("mysql2/promise");

const con = mysql.createPool({
    host: "localhost",
    port: 3306,
    user: "root",
    password: "",
    database: "${banco}"
});

module.exports = con;
`;
    fs.writeFileSync(path.join(destino, "db.js"), codigo);
}

module.exports = gerarConfig;

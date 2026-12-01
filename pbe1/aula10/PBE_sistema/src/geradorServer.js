const fs = require("fs");
const path = require("path");

function gerarServer(tabelas, destino) {
    const imports = tabelas.map(t =>
        `const ${t.nome}Routes = require("./src/routes/${t.nome}.routes");`
    ).join("\n");
    const uses = tabelas.map(t =>
        `app.use("/${t.nome}s", ${t.nome}Routes);`
    ).join("\n");

    const codigo = `const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

${imports}

${uses}

app.listen(3000, () => {
    console.log("Servidor online na porta 3000");
});
`;
    fs.writeFileSync(path.join(destino, "server.js"), codigo);
}

module.exports = gerarServer;
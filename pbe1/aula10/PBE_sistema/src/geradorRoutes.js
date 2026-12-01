const fs = require("fs");
const path = require("path");

function gerarRoutes(tabela, destino) {
    const nome = tabela.nome;
    const codigo = `const express = require("express");
const routes = express.Router();

const { cadastrar, listar, alterar } = require("../controllers/${nome}.controller");

routes.post("/cadastrar", cadastrar);
routes.get("/listar", listar);
routes.put("/alterar/:id", alterar);

module.exports = routes;
`;
    fs.writeFileSync(path.join(destino, `${nome}.routes.js`), codigo);
}

module.exports = gerarRoutes;

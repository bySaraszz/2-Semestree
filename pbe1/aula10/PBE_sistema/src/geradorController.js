const fs = require("fs");
const path = require("path");

function gerarController(tabela, destino) {
    const nome = tabela.nome;
    const codigo = `const ${nome}Model = require("../models/${nome}.model");

const cadastrar = async (req, res) => {
    try {
        const resposta = await ${nome}Model.cadastrar(req.body);
        res.status(201).json(resposta).end();
    } catch (error) {
        res.status(500).json({ erro: error.message }).end();
    }
};

const listar = async (req, res) => {
    try {
        const resposta = await ${nome}Model.listar();
        res.status(200).json(resposta).end();
    } catch (error) {
        res.status(500).json({ erro: error.message }).end();
    }
};

const alterar = async (req, res) => {
    try {
        const resposta = await ${nome}Model.alterar(req.body, req.params.id);
        if (resposta.affectedRows === 1) {
            res.status(200).end();
        } else {
            res.status(404).json({ resp: "${nome} nao encontrado" }).end();
        }
    } catch (error) {
        res.status(500).json({ erro: error.message }).end();
    }
};

module.exports = { cadastrar, listar, alterar };
`;
    fs.writeFileSync(path.join(destino, `${nome}.controller.js`), codigo);
}

module.exports = gerarController;

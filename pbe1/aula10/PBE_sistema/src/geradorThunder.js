const fs = require("fs");
const path = require("path");

function exemploPorTipo(tipo) {
    tipo = String(tipo || "").toLowerCase();

    if (tipo.includes("int")) return 1;
    if (tipo.includes("decimal") || tipo.includes("float")) return 10.5;
    if (tipo.includes("date")) return "2026-11-12";

    return "Exemplo";
}

function gerarThunder(tabelas, pastaSaida) {
    const requisicoes = [];
    let ordem = 1;

    for (const tabela of tabelas) {
        const nome = tabela.nome;
        const plural = `${nome}s`;

        const body = {};

        for (const coluna of tabela.colunas) {
            if (coluna.nome !== tabela.primaryKey) {
                body[coluna.nome] = exemploPorTipo(coluna.tipo);
            }
        }

        const base = `http://localhost:3000/${plural}`;

        const operacoes = [
            { nome: `${nome} - Cadastrar`, metodo: "POST", url: `${base}/cadastrar`, body: true },
            { nome: `${nome} - Listar`, metodo: "GET", url: `${base}/listar`, body: false },
            { nome: `${nome} - Alterar`, metodo: "PUT", url: `${base}/alterar/1`, body: true },
            { nome: `${nome} - Excluir`, metodo: "DELETE", url: `${base}/excluir/1`, body: false }
        ];

        for (const op of operacoes) {
            const requisicao = {
                _id: `req_${ordem}`,
                colId: "crud_gerado",
                name: op.nome,
                url: op.url,
                method: op.metodo,
                sortNum: ordem * 1000,
                headers: [
                    { name: "Content-Type", value: "application/json" }
                ],
                params: [],
                tests: []
            };

            if (op.body) {
                requisicao.body = {
                    type: "json",
                    raw: JSON.stringify(body, null, 2)
                };
            }

            requisicoes.push(requisicao);
            ordem++;
        }
    }

    const colecao = {
        client: "Thunder Client",
        collectionName: "CRUDs - Backend Gerado",
        dateExported: new Date().toISOString(),
        version: "1.1",
        folders: [],
        requests: requisicoes
    };

    const pasta = path.join(
        pastaSaida,
        "thunder-client",
        "collections"
    );

    fs.mkdirSync(pasta, { recursive: true });

    const arquivo = path.join(pasta, "CRUDs.json");

    fs.writeFileSync(
        arquivo,
        JSON.stringify(colecao, null, 2),
        "utf8"
    );

    return arquivo;
}

module.exports = gerarThunder;
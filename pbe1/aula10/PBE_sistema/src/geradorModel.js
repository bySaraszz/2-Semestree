const fs = require("fs");
const path = require("path");

function gerarModel(tabela, destino) {
    const nome = tabela.nome;
    const pk = tabela.primaryKey[0];

    if (!pk) {
        throw new Error(`A tabela ${nome} precisa ter chave primária.`);
    }

    const gravaveis = tabela.colunas.filter(c =>
        !c.autoIncrement && !tabela.primaryKey.includes(c.nome)
    );

    const campos = gravaveis.map(c => c.nome);
    const camposInsert = campos.map(c => `\`${c}\``).join(", ");
    const placeholders = campos.map(() => "?").join(", ");

    const camposListagem = tabela.colunas
        .filter(c => !/^(senha|password|token)$/i.test(c.nome))
        .map(c => `\`${c.nome}\``)
        .join(", ");

    const codigo = `const con = require("../config/db");

const cadastrar = async (dados) => {
    const campos = ${JSON.stringify(campos)};
    const valores = campos.map(campo => dados[campo]);

    const [resultado] = await con.query(
        "INSERT INTO \`${nome}\` (${camposInsert}) VALUES (${placeholders})",
        valores
    );

    return { id: resultado.insertId };
};

const listar = async () => {
    const [resultado] = await con.query(
        "SELECT ${camposListagem} FROM \`${nome}\`"
    );
    return resultado;
};

const alterar = async (dados, id) => {
    const campos = ${JSON.stringify(campos)};
    const valores = campos.filter(campo => dados[campo] !== undefined);

    if (!valores.length) return { affectedRows: 0 };

    const set = valores.map(campo => "\`" + campo + "\` = ?").join(", ");
    const parametros = valores.map(campo => dados[campo]);
    parametros.push(id);

    const [resultado] = await con.query(
        "UPDATE \`${nome}\` SET " + set + " WHERE \`${pk}\` = ?",
        parametros
    );

    return resultado;
};

const excluir = async (id) => {
    const [resultado] = await con.query(
        "DELETE FROM \`${nome}\` WHERE \`${pk}\` = ?",
        [id]
    );

    return resultado;
};

module.exports = { cadastrar, listar, alterar, excluir };
`;

    fs.writeFileSync(path.join(destino, `${nome}.model.js`), codigo);
}

module.exports = gerarModel;
const fs = require("fs");
const path = require("path");

function lerSQL(caminhoArquivo) {
    const caminho = path.resolve(caminhoArquivo);

    if (!fs.existsSync(caminho)) {
        throw new Error(`Arquivo SQL não encontrado: ${caminho}`);
    }

    return fs.readFileSync(caminho, "utf8");
}

module.exports = lerSQL;

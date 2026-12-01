function removerComentarios(sql) {
    return sql
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .replace(/--.*$/gm, "");
}

function separarDefinicoes(conteudo) {
    const partes = [];
    let atual = "";
    let parenteses = 0;
    let aspas = null;

    for (let i = 0; i < conteudo.length; i++) {
        const caractere = conteudo[i];

        if ((caractere === "'" || caractere === '"' || caractere === "`") &&
            (i === 0 || conteudo[i - 1] !== "\\")) {
            if (aspas === caractere) aspas = null;
            else if (!aspas) aspas = caractere;
        }

        if (!aspas) {
            if (caractere === "(") parenteses++;
            if (caractere === ")") parenteses--;
            if (caractere === "," && parenteses === 0) {
                if (atual.trim()) partes.push(atual.trim());
                atual = "";
                continue;
            }
        }
        atual += caractere;
    }

    if (atual.trim()) partes.push(atual.trim());
    return partes;
}

function interpretarSQL(sqlOriginal) {
    const sql = removerComentarios(sqlOriginal);
    const bancos = [...sql.matchAll(/CREATE\s+DATABASE\s+(?:IF\s+NOT\s+EXISTS\s+)?`?([a-zA-Z0-9_]+)`?/ig)];
    const usos = [...sql.matchAll(/USE\s+`?([a-zA-Z0-9_]+)`?/ig)];
    const banco = usos.length ? usos[usos.length - 1][1] :
        (bancos.length ? bancos[bancos.length - 1][1] : "banco_gerado");

    const tabelas = {};
    const regexTabela = /CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?`?([a-zA-Z0-9_]+)`?\s*\(([\s\S]*?)\)\s*(?:ENGINE\s*=\s*\w+)?\s*;/ig;
    let match;

    while ((match = regexTabela.exec(sql)) !== null) {
        const nome = match[1];
        const definicoes = separarDefinicoes(match[2]);
        const tabela = { nome, colunas: [], primaryKey: [], foreignKeys: [] };

        for (const definicao of definicoes) {
            let pk = definicao.match(/^PRIMARY\s+KEY\s*\(([^)]+)\)/i);
            if (pk) {
                tabela.primaryKey = pk[1].split(",").map(x => x.replace(/[` ]/g, ""));
                continue;
            }

            const fk = definicao.match(/^(?:CONSTRAINT\s+`?(\w+)`?\s+)?FOREIGN\s+KEY\s*\(([^)]+)\)\s+REFERENCES\s+`?(\w+)`?\s*\(([^)]+)\)/i);
            if (fk) {
                tabela.foreignKeys.push({
                    nome: fk[1] || "",
                    colunas: fk[2].split(",").map(x => x.replace(/[` ]/g, "")),
                    tabelaReferencia: fk[3],
                    colunasReferencia: fk[4].split(",").map(x => x.replace(/[` ]/g, ""))
                });
                continue;
            }

            if (/^(UNIQUE|KEY|INDEX|CONSTRAINT|CHECK)\b/i.test(definicao)) continue;

            const coluna = definicao.match(/^`?([a-zA-Z0-9_]+)`?\s+([a-zA-Z]+(?:\s*\([^)]*\))?(?:\s+unsigned)?)/i);
            if (!coluna) continue;

            const nomeColuna = coluna[1];
            const tipo = coluna[2].trim();
            const inlinePk = /\bPRIMARY\s+KEY\b/i.test(definicao);
            tabela.colunas.push({
                nome: nomeColuna,
                tipo,
                nullable: !/\bNOT\s+NULL\b/i.test(definicao),
                autoIncrement: /\bAUTO_INCREMENT\b/i.test(definicao),
                unique: /\bUNIQUE\b/i.test(definicao),
                default: (definicao.match(/\bDEFAULT\s+([^,\s]+(?:\([^)]*\))?)/i) || [])[1] || null
            });
            if (inlinePk) tabela.primaryKey.push(nomeColuna);
        }
        tabelas[nome] = tabela;
    }

    // Também entende FOREIGN KEY declarada depois por ALTER TABLE.
    const regexAlter = /ALTER\s+TABLE\s+`?(\w+)`?\s+ADD\s+(?:CONSTRAINT\s+`?(\w+)`?\s+)?FOREIGN\s+KEY\s*\(([^)]+)\)\s+REFERENCES\s+`?(\w+)`?\s*\(([^)]+)\)/ig;
    while ((match = regexAlter.exec(sql)) !== null) {
        const tabela = tabelas[match[1]];
        if (!tabela) continue;
        tabela.foreignKeys.push({
            nome: match[2] || "",
            colunas: match[3].split(",").map(x => x.replace(/[` ]/g, "")),
            tabelaReferencia: match[4],
            colunasReferencia: match[5].split(",").map(x => x.replace(/[` ]/g, ""))
        });
    }

    for (const tabela of Object.values(tabelas)) {
        if (!tabela.primaryKey.length) {
            const colunaId = tabela.colunas.find(c => c.autoIncrement);
            if (colunaId) tabela.primaryKey = [colunaId.nome];
        }
    }

    if (!Object.keys(tabelas).length) {
        throw new Error("Nenhuma tabela CREATE TABLE foi encontrada. Confira o formato do SQL.");
    }

    return { banco, tabelas: Object.values(tabelas) };
}

module.exports = interpretarSQL;

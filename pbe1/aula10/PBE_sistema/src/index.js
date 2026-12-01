const fs = require("fs");
const path = require("path");

const lerSQL = require("./leitorSQL");
const interpretarSQL = require("./interpretadorSQL");
const gerarModel = require("./geradorModel");
const gerarController = require("./geradorController");
const gerarRoutes = require("./geradorRoutes");
const gerarConfig = require("./geradorConfig");
const gerarServer = require("./geradorServer");
const gerarThunder = require("./geradorThunder");

const raiz = path.resolve(__dirname, "..");
const arquivoSQL = path.resolve(process.argv[2] || path.join(raiz, "script.sql"));
const saida = path.join(raiz, "backend_gerado");

try {
    console.log("Lendo arquivo SQL...");
    const sql = lerSQL(arquivoSQL);

    console.log("Interpretando tabelas e relacionamentos...");
    const estrutura = interpretarSQL(sql);

    if (fs.existsSync(saida)) {
        fs.rmSync(saida, { recursive: true, force: true });
    }

    const pastas = ["config", "controllers", "models", "routes"];

    for (const pasta of pastas) {
        fs.mkdirSync(path.join(saida, "src", pasta), { recursive: true });
    }

    fs.mkdirSync(path.join(saida, "db"), { recursive: true });

    fs.copyFileSync(arquivoSQL, path.join(saida, "db", "scripts.sql"));

    gerarConfig(estrutura.banco, path.join(saida, "src/config"));

    for (const tabela of estrutura.tabelas) {
        gerarModel(tabela, path.join(saida, "src/models"));
        gerarController(tabela, path.join(saida, "src/controllers"));
        gerarRoutes(tabela, path.join(saida, "src/routes"));
    }

    gerarServer(estrutura.tabelas, saida);
    const arquivoThunder = gerarThunder(estrutura.tabelas, saida);
    console.log("Requisições Thunder Client:", arquivoThunder);

    const packageJson = {
        name: "backend-gerado",
        version: "1.0.0",
        main: "server.js",
        scripts: {
            start: "node server.js",
            dev: "node --watch server.js"
        },
        type: "commonjs",
        dependencies: {
            cors: "^2.8.6",
            express: "^5.3.0",
            mysql2: "^3.24.6"
        }
    };

    fs.writeFileSync(
        path.join(saida, "package.json"),
        JSON.stringify(packageJson, null, 2)
    );

    console.log("\nBackend gerado com sucesso!");
    console.log(`Banco: ${estrutura.banco}`);
    console.log(`Tabelas: ${estrutura.tabelas.map(t => t.nome).join(", ")}`);
    console.log(`Resultado: ${saida}`);
    console.log("\nEntre em backend_gerado e execute npm install antes de iniciar.");

} catch (error) {
    console.error("\nErro ao gerar backend:", error.message);
    process.exitCode = 1;
}
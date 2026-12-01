const clientes = require("./dados.json")

//const id = req.params.id;
const id = 1;

//const dados = req.body;
const dados = {
    "telefone": "(12) 34567-8901",
    "email":"teste@example.com"
};

const chaves = Object.keys(dados);

const cliente = clientes.find((c) => c.id == id);

chaves.forEach((chave) => {
    cliente[chave] = dados[chave];
});

console.log(clientes);
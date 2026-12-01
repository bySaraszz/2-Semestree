
const express = require('express');
const cors = require('cors');
const mysql = require('mysql2');
const bcrypt = require('bcrypt');

const app = express();

// Conexão com banco de dados
const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "",
    database: "db_diario"
});

// Testar conexão
db.connect((erro) => {
    if (erro) {
        console.error("Erro ao conectar:", erro);
    } else {
        console.log("Conectado ao banco de dados!");
    }
});

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CADASTRAR USUÁRIO (POST)
app.post("/usuarios", async (req, res) => {

    const { nome, email, senha } = req.body;

    if (!nome || !email || !senha) {
        return res.status(400).json({
            mensagem: "Preencha todos os campos."
        });
    }

    if (senha.length < 6) {
        return res.status(400).json({
            mensagem: "A senha deve ter pelo menos 6 caracteres."
        });
    }

    try {

        // Verificar se o email já existe
        const sqlConsulta = "SELECT id FROM usuarios WHERE email = ?";

        db.query(sqlConsulta, [email], async (erro, resultado) => {

            if (erro) {
                return res.status(500).json({
                    mensagem: "Erro ao consultar usuário."
                });
            }

            if (resultado.length > 0) {
                return res.status(409).json({
                    mensagem: "Este email já está cadastrado."
                });
            }

            // Criptografar senha
            const senhaCriptografada = await bcrypt.hash(senha, 10);

            const sqlCadastro = `
                INSERT INTO usuarios (nome, email, senha)
                VALUES (?, ?, ?)
            `;

            db.query(
                sqlCadastro,
                [nome, email, senhaCriptografada],
                (erro) => {

                    if (erro) {
                        return res.status(500).json({
                            mensagem: "Erro ao cadastrar usuário."
                        });
                    }

                    res.status(201).json({
                        mensagem: "Usuário cadastrado com sucesso!"
                    });

                }
            );

        });

    } catch (erro) {
        console.error(erro);

        res.status(500).json({
            mensagem: "Erro interno do servidor."
        });
    }
});

// LOGIN (POST)
app.post("/login", (req, res) => {

    const { email, senha } = req.body;

    if (!email || !senha) {
        return res.status(400).json({
            mensagem: "Informe email e senha."
        });
    }

    const sql = "SELECT * FROM usuarios WHERE email = ?";

    db.query(sql, [email], async (erro, resultado) => {

        if (erro) {
            return res.status(500).json({
                mensagem: "Erro ao consultar usuário."
            });
        }

        if (resultado.length === 0) {
            return res.status(401).json({
                mensagem: "Email ou senha incorretos."
            });
        }

        const usuario = resultado[0];

        const senhaCorreta = await bcrypt.compare(
            senha,
            usuario.senha
        );

        if (!senhaCorreta) {
            return res.status(401).json({
                mensagem: "Email ou senha incorretos."
            });
        }

        res.json({
            mensagem: "Login realizado com sucesso!",
            usuario: {
                id: usuario.id,
                nome: usuario.nome,
                email: usuario.email
            }
        });

    });
});

// Iniciar servidor
const PORT = 3000;

app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});

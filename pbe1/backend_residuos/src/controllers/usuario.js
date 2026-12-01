const db = require('../db');

function validarDados({ nome, email, senha }) {
  return Boolean(nome && email && senha);
}

async function listar(req, res) {
  try {
    const rows = await db.query('SELECT id, nome, email FROM usuario ORDER BY id');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ erro: 'Não foi possível listar usuários.' });
  }
}

async function buscarPorId(req, res) {
  try {
    const rows = await db.query(
      'SELECT id, nome, email FROM usuario WHERE id = ?',
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ erro: 'Usuário não encontrado.' });
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ erro: 'Não foi possível buscar usuário.' });
  }
}

async function criar(req, res) {
  const { nome, email, senha } = req.body;
  if (!validarDados({ nome, email, senha })) {
    return res.status(400).json({ erro: 'Informe nome, email e senha.' });
  }

  try {
    const result = await db.query(
      'INSERT INTO usuario (nome, email, senha) VALUES (?, ?, PASSWORD(?))',
      [nome, email, senha]
    );
    res.status(201).json({ mensagem: 'Usuário criado.', id: Number(result.insertId) });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ erro: 'Este email já está cadastrado.' });
    }
    res.status(500).json({ erro: 'Não foi possível criar usuário.' });
  }
}

async function atualizar(req, res) {
  const { nome, email, senha } = req.body;
  if (!nome || !email) {
    return res.status(400).json({ erro: 'Informe nome e email.' });
  }

  try {
    let result;
    if (senha) {
      result = await db.query(
        'UPDATE usuario SET nome = ?, email = ?, senha = PASSWORD(?) WHERE id = ?',
        [nome, email, senha, req.params.id]
      );
    } else {
      result = await db.query(
        'UPDATE usuario SET nome = ?, email = ? WHERE id = ?',
        [nome, email, req.params.id]
      );
    }
    if (!result.affectedRows) return res.status(404).json({ erro: 'Usuário não encontrado.' });
    res.json({ mensagem: 'Usuário atualizado.' });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ erro: 'Este email já está cadastrado.' });
    }
    res.status(500).json({ erro: 'Não foi possível atualizar usuário.' });
  }
}

async function excluir(req, res) {
  try {
    const result = await db.query('DELETE FROM usuario WHERE id = ?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ erro: 'Usuário não encontrado.' });
    res.json({ mensagem: 'Usuário excluído.' });
  } catch (error) {
    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(409).json({ erro: 'Usuário possui ocorrências vinculadas; exclua-as antes.' });
    }
    res.status(500).json({ erro: 'Não foi possível excluir usuário.' });
  }
}

async function login(req, res) {
  const { email, senha } = req.body;
  if (!email || !senha) {
    return res.status(400).json({ erro: 'Informe email e senha.' });
  }

  try {
    const rows = await db.query(
      'SELECT id, nome, email FROM usuario WHERE email = ? AND senha = PASSWORD(?)',
      [email, senha]
    );
    if (!rows.length) return res.status(401).json({ erro: 'Email ou senha inválidos.' });
    res.json({ mensagem: 'Login realizado com sucesso.', usuario: rows[0] });
  } catch (error) {
    res.status(500).json({ erro: 'Não foi possível realizar login.' });
  }
}

module.exports = { listar, buscarPorId, criar, atualizar, excluir, login };

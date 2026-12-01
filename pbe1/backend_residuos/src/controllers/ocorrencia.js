const db = require('../db');

const camposObrigatorios = ['usuarioId', 'local', 'tipoResiduo'];

async function listar(req, res) {
  try {
    const rows = await db.query(
      `SELECT o.id, o.usuarioId, u.nome AS usuario, o.local, o.tipoResiduo,
              o.nivelRisco, o.data, o.status
       FROM ocorrencia o
       JOIN usuario u ON u.id = o.usuarioId
       ORDER BY o.id`
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ erro: 'Não foi possível listar ocorrências.' });
  }
}

async function buscarPorId(req, res) {
  try {
    const rows = await db.query(
      `SELECT o.id, o.usuarioId, u.nome AS usuario, o.local, o.tipoResiduo,
              o.nivelRisco, o.data, o.status
       FROM ocorrencia o
       JOIN usuario u ON u.id = o.usuarioId
       WHERE o.id = ?`,
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ erro: 'Ocorrência não encontrada.' });
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ erro: 'Não foi possível buscar ocorrência.' });
  }
}

async function criar(req, res) {
  const dados = req.body;
  if (camposObrigatorios.some(campo => dados[campo] === undefined || dados[campo] === null || dados[campo] === '')) {
    return res.status(400).json({ erro: 'Informe usuarioId, local e tipoResiduo.' });
  }

  const nivelRisco = dados.nivelRisco || 'Medio';
  const status = dados.status || 'Novo';
  const data = dados.data || null;

  if (!['Baixo', 'Medio', 'Alto'].includes(nivelRisco)) {
    return res.status(400).json({ erro: 'nivelRisco deve ser Baixo, Medio ou Alto.' });
  }
  if (!['Novo', 'Tratado', 'Pendente'].includes(status)) {
    return res.status(400).json({ erro: 'status deve ser Novo, Tratado ou Pendente.' });
  }

  try {
    const result = await db.query(
      `INSERT INTO ocorrencia (usuarioId, local, tipoResiduo, nivelRisco, data, status)
       VALUES (?, ?, ?, ?, COALESCE(?, CURDATE()), ?)`,
      [dados.usuarioId, dados.local, dados.tipoResiduo, nivelRisco, data, status]
    );
    res.status(201).json({ mensagem: 'Ocorrência registrada.', id: Number(result.insertId) });
  } catch (error) {
    if (error.code === 'ER_NO_REFERENCED_ROW_2') {
      return res.status(400).json({ erro: 'usuarioId não corresponde a um usuário cadastrado.' });
    }
    res.status(500).json({ erro: 'Não foi possível criar ocorrência.' });
  }
}

async function atualizar(req, res) {
  const dados = req.body;
  if (camposObrigatorios.some(campo => dados[campo] === undefined || dados[campo] === null || dados[campo] === '')) {
    return res.status(400).json({ erro: 'Informe usuarioId, local e tipoResiduo.' });
  }

  const nivelRisco = dados.nivelRisco || 'Medio';
  const status = dados.status || 'Novo';
  const data = dados.data || null;

  if (!['Baixo', 'Medio', 'Alto'].includes(nivelRisco)) {
    return res.status(400).json({ erro: 'nivelRisco deve ser Baixo, Medio ou Alto.' });
  }
  if (!['Novo', 'Tratado', 'Pendente'].includes(status)) {
    return res.status(400).json({ erro: 'status deve ser Novo, Tratado ou Pendente.' });
  }

  try {
    const result = await db.query(
      `UPDATE ocorrencia
       SET usuarioId = ?, local = ?, tipoResiduo = ?, nivelRisco = ?,
           data = COALESCE(?, data), status = ?
       WHERE id = ?`,
      [dados.usuarioId, dados.local, dados.tipoResiduo, nivelRisco, data, status, req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ erro: 'Ocorrência não encontrada.' });
    res.json({ mensagem: 'Ocorrência atualizada.' });
  } catch (error) {
    if (error.code === 'ER_NO_REFERENCED_ROW_2') {
      return res.status(400).json({ erro: 'usuarioId não corresponde a um usuário cadastrado.' });
    }
    res.status(500).json({ erro: 'Não foi possível atualizar ocorrência.' });
  }
}

async function excluir(req, res) {
  try {
    const result = await db.query('DELETE FROM ocorrencia WHERE id = ?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ erro: 'Ocorrência não encontrada.' });
    res.json({ mensagem: 'Ocorrência excluída.' });
  } catch (error) {
    res.status(500).json({ erro: 'Não foi possível excluir ocorrência.' });
  }
}

async function resumoTratados(req, res) {
  try {
    const rows = await db.query(
      "SELECT COUNT(*) AS totalTratados FROM ocorrencia WHERE status = 'Tratado'"
    );
    res.json({ totalTratados: Number(rows[0].totalTratados) });
  } catch (error) {
    res.status(500).json({ erro: 'Não foi possível obter o resumo.' });
  }
}

module.exports = { listar, buscarPorId, criar, atualizar, excluir, resumoTratados };

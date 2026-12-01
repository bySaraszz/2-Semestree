# Gestão de Resíduos Sólidos — Back-end

## Descrição
API REST desenvolvida em Node.js com Express e MariaDB para registrar e monitorar ocorrências de descarte irregular de resíduos em Amparo. Possui CRUD de usuários, autenticação por login, CRUD de ocorrências e resumo de ocorrências tratadas.

## Diagrama de Classes
O diagrama está em `docs/diagrama_classes.png`.

## MER/DER
O MER/DER de referência está em `docs/der_residuos.png`.

## Tecnologias
- Node.js
- JavaScript
- Express
- MariaDB
- Driver `mariadb`
- Insomnia ou Postman para testes

## Estrutura
```text
backend_residuos/
├── db/
│   └── script.sql
├── docs/
│   ├── der_residuos.png
│   └── diagrama_classes.png
├── src/
│   ├── controllers/
│   │   ├── ocorrencia.js
│   │   └── usuario.js
│   ├── db.js
│   └── routes.js
├── .env.example
├── .gitignore
├── package.json
├── README.md
└── server.js
```

## Configuração e execução
1. Instale Node.js e MariaDB.
2. Execute o script `db/script.sql` no MariaDB (por exemplo, pelo HeidiSQL ou cliente SQL). **Atenção:** o script apaga e recria o banco `gestao_residuos`.
3. Copie `.env.example` para `.env` e preencha as credenciais do MariaDB.
4. No terminal, dentro da pasta do projeto, execute:
   ```bash
   npm install
   npm start
   ```
5. A API estará disponível em `http://localhost:3000`. As rotas começam com `/api`.

## Rotas da API
### Usuários
- `GET /api/usuarios` — listar usuários
- `GET /api/usuarios/:id` — buscar usuário
- `POST /api/usuarios` — criar usuário
- `PUT /api/usuarios/:id` — atualizar usuário
- `DELETE /api/usuarios/:id` — excluir usuário
- `POST /api/login` — login

### Ocorrências
- `GET /api/ocorrencias` — listar ocorrências
- `GET /api/ocorrencias/:id` — buscar ocorrência
- `POST /api/ocorrencias` — criar ocorrência
- `PUT /api/ocorrencias/:id` — atualizar ocorrência
- `DELETE /api/ocorrencias/:id` — excluir ocorrência
- `GET /api/resumo/tratados` — total de ocorrências com status `Tratado`

## Exemplos de testes (JSON)
Use o Insomnia/Postman com `Content-Type: application/json`.

### Login
`POST http://localhost:3000/api/login`
```json
{
  "email": "maria.oliveira@email.com",
  "senha": "senha123"
}
```

### Criar ocorrência
`POST http://localhost:3000/api/ocorrencias`
```json
{
  "usuarioId": 1,
  "local": "Rua de exemplo, 100",
  "tipoResiduo": "Eletrônico",
  "nivelRisco": "Alto",
  "status": "Novo"
}
```

### Atualizar ocorrência
`PUT http://localhost:3000/api/ocorrencias/1`
```json
{
  "usuarioId": 1,
  "local": "Rua de exemplo, 100",
  "tipoResiduo": "Eletrônico",
  "nivelRisco": "Medio",
  "status": "Tratado"
}
```

### Resumo de tratados
`GET http://localhost:3000/api/resumo/tratados`

## Prints dos testes
Os prints de Insomnia/Postman devem ser adicionados pelo estudante após realizar os testes. Eles não estão incluídos neste pacote.

## Observação sobre senhas
O script SQL da atividade utiliza a função `PASSWORD()` do MariaDB para os exemplos, e o login do projeto compara utilizando a mesma função, mantendo compatibilidade com o banco fornecido. Para uma aplicação real, recomenda-se usar um algoritmo de hash de senha moderno, como bcrypt ou Argon2.

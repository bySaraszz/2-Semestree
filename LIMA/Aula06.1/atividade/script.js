const nomeAluno = document.querySelector("#nomeAluno")
const emailAluno = document.querySelector("#emailAluno")
const matricula = document.querySelector("#matricula")
const salvarAluno = document.querySelector("#salvarAluno")
const tabelaAluno = document.querySelector("#tabelaAluno")

const nomeProfessor = document.querySelector("#nomeProfessor")
const emailProfessor = document.querySelector("#emailProfessor")
const disciplina = document.querySelector("#disciplina")
const salvarProfessor = document.querySelector("#salvarProfessor")
const tabelaProfessor = document.querySelector("#tabelaProfessor")

salvarAluno.addEventListener("click", function(){

    const linha = document.createElement("tr")
    const colunaNome = document.createElement("td")
    const colunaEmail = document.createElement("td")
    const colunaMatricula = document.createElement("td")

    colunaNome.textContent = nomeAluno.value
    colunaEmail.textContent = emailAluno.value
    colunaMatricula.textContent = matricula.value

    linha.append(colunaNome)
    linha.append(colunaEmail)
    linha.append(colunaMatricula)

    tabelaAluno.append(linha)

})

salvarProfessor.addEventListener("click", function(){

    const linha = document.createElement("tr")
    const colunaNome = document.createElement("td")
    const colunaEmail = document.createElement("td")
    const colunaDisciplina = document.createElement("td")

    colunaNome.textContent = nomeProfessor.value
    colunaEmail.textContent = emailProfessor.value
    colunaDisciplina.textContent = disciplina.value

    linha.append(colunaNome)
    linha.append(colunaEmail)
    linha.append(colunaDisciplina)

    tabelaProfessor.append(linha)

})
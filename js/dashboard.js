import { auth } from "./firebase.js";
import {
  getFirestore,
  collection,
  addDoc,
  onSnapshot,
  deleteDoc,
  doc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";

import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-auth.js";

const db = getFirestore();

const USERS = {
  gabriel: "Gabriel",
  ana: "Ana Paula"
};

let transacoes = [];
let dividas = [];

onAuthStateChanged(auth, user => {
  if (!user) {
    alert("Usuário não autenticado");
    return;
  }
  ouvirTransacoes();
  ouvirDividas();
});

/* ================= TRANSAÇÕES ================= */
function ouvirTransacoes() {
  onSnapshot(collection(db, "transactions"), snapshot => {
    transacoes = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    renderizarTransacoes();
    atualizarSaldos();
  });
}

async function adicionarTransacao(tipo, valor, descricao, usuario) {
  if (!valor || valor <= 0) return alert("Valor inválido");

  await addDoc(collection(db, "transactions"), {
    tipo,
    valor: Number(valor),
    descricao,
    usuario,
    data: new Date().toLocaleDateString("pt-BR"),
    hora: new Date().toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit"
    }),
    createdAt: serverTimestamp()
  });
}

async function removerTransacao(id) {
  if (!confirm("Remover esta transação?")) return;
  await deleteDoc(doc(db, "transactions", id));
}

/* ================= DÍVIDAS ================= */
function ouvirDividas() {
  onSnapshot(collection(db, "debts"), snapshot => {
    dividas = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    // Ordenar por vencimento
    dividas.sort((a, b) =>
      new Date(a.vencimento) - new Date(b.vencimento)
    );

    renderizarDividas();
  });
}

async function adicionarDivida(nome, valor, usuario, vencimento) {
  if (!vencimento) return alert("Selecione a data de vencimento");

  await addDoc(collection(db, "debts"), {
    nome,
    valor: Number(valor),
    usuario,
    vencimento,
    criadaEm: serverTimestamp()
  });
}

async function removerDivida(id) {
  if (!confirm("Excluir esta dívida?")) return;
  await deleteDoc(doc(db, "debts", id));
}

async function darBaixa(divida) {
  await adicionarTransacao(
    "saida",
    divida.valor,
    `Baixa da dívida: ${divida.nome}`,
    divida.usuario
  );

  await removerDivida(divida.id);
}

/* ================= SALDOS ================= */
function atualizarSaldos() {
  let totalCasal = 0;
  let saldoGabriel = 0;
  let saldoAna = 0;

  transacoes.forEach(t => {
    const valor = t.tipo === "entrada" ? t.valor : -t.valor;
    totalCasal += valor;
    if (t.usuario === "gabriel") saldoGabriel += valor;
    if (t.usuario === "ana") saldoAna += valor;
  });

  document.getElementById("saldo-casal").innerText =
    totalCasal.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

  document.getElementById("saldo-gabriel").innerText =
    saldoGabriel.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

  document.getElementById("saldo-ana").innerText =
    saldoAna.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

/* ================= RENDER ================= */
function renderizarTransacoes() {
  const lista = document.getElementById("lista-transacoes");
  lista.innerHTML = "";

  transacoes.forEach(t => {
    const li = document.createElement("li");
    li.innerHTML = `
      <strong>${t.descricao}</strong><br>
      ${USERS[t.usuario]} • ${t.data} ${t.hora}<br>
      <span class="${t.tipo}">
        ${t.tipo === "entrada" ? "+" : "-"}
        R$ ${t.valor.toFixed(2)}
      </span>
      <button onclick="window.removerTransacao('${t.id}')">🗑</button>
    `;
    lista.appendChild(li);
  });
}

function renderizarDividas() {
  const lista = document.getElementById("lista-dividas");
  lista.innerHTML = "";

  dividas.forEach(d => {
    const data = new Date(d.vencimento).toLocaleDateString("pt-BR");

    const li = document.createElement("li");
    li.innerHTML = `
      <strong>${d.nome}</strong><br>
      ${USERS[d.usuario]} • R$ ${d.valor.toFixed(2)}<br>
      Vencimento: ${data}<br>
      <button onclick='window.darBaixa(${JSON.stringify(d)})'>✔ Dar baixa</button>
      <button onclick="window.removerDivida('${d.id}')">🗑</button>
    `;
    lista.appendChild(li);
  });
}

/* ================= GLOBAL ================= */
window.adicionarTransacao = adicionarTransacao;
window.removerTransacao = removerTransacao;
window.adicionarDivida = adicionarDivida;
window.removerDivida = removerDivida;
window.darBaixa = darBaixa;

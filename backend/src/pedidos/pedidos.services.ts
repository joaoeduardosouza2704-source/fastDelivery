import * as pedidosRepository from "./pedidos.repository.js";
import * as clientesRepository from "../cliente/cliente.repository.js";
import * as restaurantesRepository from "../restaurantes/restaurantes.repository.js";
import * as cardapioRepository from "../cardapio/cardapio.repository.js";
import * as entregadorRepository from "../entregador/entregador.repository.js";

const STATUS_PERMITIDOS = [
  "criado",
  "em_preparo",
  "saiu_para_entrega",
  "entregue",
  "cancelado",
] as const;

export type StatusPedido = (typeof STATUS_PERMITIDOS)[number];

export async function criarPedido(
  id_cliente: number,
  id_restaurante: number,
  forma_pagamento: string,
  itens: { id_produto: number; quantidade: number }[]
) {
  const cliente = await clientesRepository.findById(id_cliente);
  const restaurante = await restaurantesRepository.findById(id_restaurante);

  if (!cliente) {
    throw new Error("Usuário não existe");
  }
  if (!restaurante) {
    throw new Error("Restaurante não existe");
  }

  if (restaurante.status !== "Aberto") {
    throw new Error("Restaurante fechado");
  }

  let subtotal = 0;
  const itensComPreco: {
    id_produto: number;
    quantidade: number;
    preco_unitario: number;
  }[] = [];

  for (const item of itens) {
    const produto = await cardapioRepository.findById(item.id_produto);
    if (
      !produto ||
      produto.disponibilidade !== true ||
      produto.id_restaurante !== id_restaurante
    ) {
      throw new Error("Produto inválido");
    }

    const precoUnitario = Number(produto.valor);
    subtotal += precoUnitario * item.quantidade;

    itensComPreco.push({
      id_produto: item.id_produto,
      quantidade: item.quantidade,
      preco_unitario: precoUnitario,
    });
  }

  if (subtotal < Number(restaurante.pedido_minimo)) {
    throw new Error(
      "O valor dessa compra não ultrapassa o pedido mínimo do restaurante"
    );
  }

  const valor_total = Number(
    (subtotal + Number(restaurante.taxa_base)).toFixed(2)
  );

  return pedidosRepository.criarPedido(
    id_cliente,
    id_restaurante,
    forma_pagamento,
    valor_total,
    itensComPreco
  );
}

export async function acessar_pedido(id: number) {
  const pedido = await pedidosRepository.getbyID(id);
  if (!pedido) {
    throw new Error("Pedido não encontrado");
  }
  return pedido;
}

export async function atualizarStatus(idPedido: number, status: string) {
  if (!STATUS_PERMITIDOS.includes(status as StatusPedido)) {
    throw new Error(`Status inválido: "${status}".`);
  }

  const pedido = await pedidosRepository.getbyID(idPedido);
  if (!pedido) {
    throw new Error("O pedido não existe");
  }

  if (
    pedido.status_pedido === "entregue" ||
    pedido.status_pedido === "cancelado"
  ) {
    throw new Error(
      `Não é possível alterar o status de um pedido já ${pedido.status_pedido}.`
    );
  }

  if (pedido.status_pedido === status) {
    return pedido;
  }

  return pedidosRepository.update(idPedido, status as StatusPedido);
}

export async function atribuirEntregador(
  id_pedido: number,
  id_entregador: number
) {
  const pedido = await pedidosRepository.getbyID(id_pedido);
  if (!pedido) {
    throw new Error("O pedido não existe");
  }

  if (pedido.id_entregador !== null) {
    throw new Error("Este pedido já possui um entregador vinculado.");
  }

  if (pedido.status_pedido !== "em_preparo") {
    throw new Error("Este pedido não pode ser vinculado a nenhum entregador");
  }

  const entregador = await entregadorRepository.getbyID(id_entregador);
  if (!entregador) {
    throw new Error("Entregador não existe");
  }

  if (entregador.status_conta !== "Ativo") {
    throw new Error("Este entregador não pode receber entregas");
  }

  if (entregador.status === "Em entrega") {
    throw new Error("Este entregador já está em uma entrega");
  }

  return pedidosRepository.atribuirEntregador(id_pedido, id_entregador);
}
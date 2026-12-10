import * as pedidosRepository from "./pedidos.repository.js";
import * as clientesRepository from "../cliente/cliente.repository.js";
import * as restaurantesRepository from "../restaurantes/restaurantes.repository.js";
import * as cardapioRepository from "../cardapio/cardapio.repository.js";
import * as entregadorRepository from "../entregador/entregador.repository.js";
import { AppError } from "../errors/AppError.js";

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
  if (!cliente) {
    throw new AppError("Usuário não existe", 404, "USER_NOT_FOUND");
  }

  const restaurante = await restaurantesRepository.findById(id_restaurante);
  if (!restaurante) {
    throw new AppError("Restaurante não existe", 404, "RESTAURANT_NOT_FOUND");
  }

  if (restaurante.status !== "Aberto") {
    throw new AppError("Restaurante fechado", 409, "RESTAURANT_CLOSED");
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
      throw new AppError("Produto inválido ou indisponível", 400, "INVALID_PRODUCT");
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
    throw new AppError(
      "O valor dessa compra não ultrapassa o pedido mínimo do restaurante",
      422,
      "MINIMUM_ORDER_NOT_REACHED"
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
    throw new AppError("Pedido não encontrado", 404, "ORDER_NOT_FOUND");
  }
  return pedido;
}

export async function atualizarStatus(idPedido: number, status: string) {
  if (!STATUS_PERMITIDOS.includes(status as StatusPedido)) {
    throw new AppError(`Status inválido: "${status}".`, 400, "INVALID_STATUS");
  }

  const pedido = await pedidosRepository.getbyID(idPedido);
  if (!pedido) {
    throw new AppError("O pedido não existe", 404, "ORDER_NOT_FOUND");
  }

  if (
    pedido.status_pedido === "entregue" ||
    pedido.status_pedido === "cancelado"
  ) {
    throw new AppError(
      `Não é possível alterar o status de um pedido já ${pedido.status_pedido}.`,
      409,
      "ORDER_FINALIZED"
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
    throw new AppError("O pedido não existe", 404, "ORDER_NOT_FOUND");
  }

  if (pedido.id_entregador !== null) {
    throw new AppError(
      "Este pedido já possui um entregador vinculado.",
      409,
      "DRIVER_ALREADY_ASSIGNED"
    );
  }

  if (pedido.status_pedido !== "em_preparo") {
    throw new AppError(
      "Este pedido não pode ser vinculado a nenhum entregador",
      409,
      "INVALID_ORDER_STATE"
    );
  }

  const entregador = await entregadorRepository.getbyID(id_entregador);
  if (!entregador) {
    throw new AppError("Entregador não existe", 404, "DRIVER_NOT_FOUND");
  }

  if (entregador.status_conta !== "Ativo") {
    throw new AppError(
      "Este entregador não pode receber entregas",
      403,
      "DRIVER_INACTIVE"
    );
  }

  if (entregador.status === "Em entrega") {
    throw new AppError(
      "Este entregador já está em uma entrega",
      409,
      "DRIVER_BUSY"
    );
  }

  return pedidosRepository.atribuirEntregador(id_pedido, id_entregador);
}
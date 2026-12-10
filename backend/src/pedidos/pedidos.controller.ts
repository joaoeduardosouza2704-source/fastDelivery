import type { Request, Response, NextFunction } from "express";
import * as pedidosServices from "./pedidos.services.js";

export async function create(req: Request, res: Response, next: NextFunction) {
  const { id_cliente, id_restaurante, forma_pagamento, itens } = req.body;

  if (
    !id_cliente ||
    !id_restaurante ||
    !forma_pagamento ||
    typeof forma_pagamento !== "string" ||
    forma_pagamento.trim() === "" ||
    !Array.isArray(itens) ||
    itens.length === 0
  ) {
    return res.status(400).json({
      error: "Dados obrigatórios ausentes ou inválidos.",
    });
  }

  const itemInvalido = itens.some(
    (item) => !item.id_produto || !item.quantidade || item.quantidade <= 0
  );

  if (itemInvalido) {
    return res.status(400).json({
      error: "Todos os itens devem ter id_produto e quantidade maior que zero.",
    });
  }

  try {
    const pedido = await pedidosServices.criarPedido(
      Number(id_cliente),
      Number(id_restaurante),
      forma_pagamento,
      itens
    );
    return res.status(201).json(pedido);
  } catch (err) {
    next(err);
  }
}

export async function get(req: Request, res: Response, next: NextFunction) {
  const idPedido = Number(req.params.id);

  if (!idPedido || Number.isNaN(idPedido)) {
    return res.status(400).json({
      error: "ID do pedido ausente ou inválido.",
    });
  }

  try {
    const pedido = await pedidosServices.acessar_pedido(idPedido);
    return res.status(200).json(pedido);
  } catch (err) {
    next(err);
  }
}

export async function atualizarStatus(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const idPedido = Number(req.params.id);
  const { status } = req.body;

  if (!idPedido || idPedido < 1) {
    return res.status(400).json({
      error: "O id do pedido é inválido.",
    });
  }

  if (typeof status !== "string" || status.trim() === "") {
    return res.status(400).json({
      error: "O campo status deve ser um texto válido.",
    });
  }

  try {
    const atualizado = await pedidosServices.atualizarStatus(
      idPedido,
      status.trim()
    );
    return res.status(200).json(atualizado);
  } catch (err) {
    next(err);
  }
}

export async function atribuirEntregador(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const id_pedido = Number(req.params.id);
  const id_entregador = Number(req.body.id_entregador);

  if (!id_pedido || id_pedido < 1 || !id_entregador || id_entregador < 1) {
    return res.status(400).json({
      error: "ID do pedido ou do entregador inválido.",
    });
  }

  try {
    const pedidoAtualizado = await pedidosServices.atribuirEntregador(
      id_pedido,
      id_entregador
    );
    return res.status(200).json(pedidoAtualizado);
  } catch (err) {
    next(err);
  }
}
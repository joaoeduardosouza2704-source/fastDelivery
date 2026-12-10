import { supabase } from "../db.js";
import type { StatusPedido } from "./pedidos.services";
interface ItemPedidoComPreco {
  id_produto: number;
  quantidade: number;
  preco_unitario: number;
}

export async function criarPedido(id_cliente: number,id_restaurante: number,forma_pagamento: string,valor_total: number,itensComPreco: ItemPedidoComPreco[]
) {
  const { data: pedido, error: errorPedido } = await supabase.from("pedido").insert({ id_cliente, id_restaurante, status_pedido: "criado" }).select().single();

  if (errorPedido || !pedido) {
    throw new Error(`Erro ao criar pedido: ${errorPedido?.message}`);
  }

  for (let item of itensComPreco) {
    const { error: erroItem } = await supabase.from("itens_pedido").insert({
        id_pedido: pedido.id_pedido,
        id_produto: item.id_produto,
        quantidade: item.quantidade,
        preco_unitario: item.preco_unitario,
      });

    if (erroItem) {
      throw new Error(`Erro ao inserir item: ${erroItem.message}`);
    }
  }

  const { data: pagamento, error: erroPagamento } = await supabase.from("pagamento").insert({
      id_pedido: pedido.id_pedido,
      forma_pagamento: forma_pagamento,
      valor_total: valor_total,
      status: "pendente",
    }).select().single();

  if (erroPagamento || !pagamento) {
    throw new Error(`Erro ao registrar pagamento: ${erroPagamento?.message}`);
  }

  return {
    pedido,
    itens: itensComPreco,
    pagamento,
  };
}
export async function getbyID(id:number){
  const { data:pedido, error:errorPedido } = await supabase.from("pedido").select(`
    *,
    restaurante ( nome_restaurante, taxa_base ),
    itens_pedido ( quantidade, preco_unitario, cardapio ( nome ) ),
    pagamento ( forma_pagamento, valor_total, status )
  `)
  .eq("id_pedido", id)
  .single();
  if(errorPedido || !pedido){
    throw new Error("Erro ao acessar pedido");
  }
  return pedido;
}
export async function update(idPedido: number, status: StatusPedido) {
  const dadosAtualizacao: { status_pedido: StatusPedido; data_entrega?: string } = {
    status_pedido: status,
  };

  if (status === "entregue") {
    dadosAtualizacao.data_entrega = new Date().toISOString();
  }

  const { data: pedido, error: errorPedido } = await supabase
    .schema("delivery")
    .from("pedido")
    .update(dadosAtualizacao)
    .eq("id_pedido", idPedido)
    .select()
    .single();

  if (errorPedido || !pedido) {
    throw new Error(`Erro ao atualizar o status do pedido: ${errorPedido?.message}`);
  }

  return pedido;
}
export async function atribuirEntregador(id_pedido: number, id_entregador: number) {
  const { data, error } = await supabase
    .schema("delivery")
    .from("pedido")
    .update({
      id_entregador,
      status_pedido: "saiu_para_entrega",
    })
    .eq("id_pedido", id_pedido)
    .select()
    .single();

  if (error || !data) {
    throw new Error(`Erro ao atribuir entregador ao pedido: ${error?.message}`);
  }

  return data;
}
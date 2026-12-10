import * as entregadorRepository from "./entregador.repository";

export async function getbyID(id_entregador:number){
    const entregador = await entregadorRepository.getbyID(id_entregador);
    if(!entregador){
        throw new Error("Entregador não encontrado");
    }
    return entregador;

}
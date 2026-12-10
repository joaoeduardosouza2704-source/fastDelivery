import * as cardapioRepository from './cardapio.repository';


export async function listarCardapio(id_restaurante:number){
    return cardapioRepository.listAll(id_restaurante);
}
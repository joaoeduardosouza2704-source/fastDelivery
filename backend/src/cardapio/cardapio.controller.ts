import * as cardapioServices from './cardapio.services';
import type {Request, Response , NextFunction} from "express";

export async function getCardapio(req:Request, res:Response, next:NextFunction){
    const idRestaurante = Number(req.params.id);
    if (Number.isNaN(idRestaurante)) {
  return res.status(400).json({ error: 'ID do restaurante inválido.' });
}
try{
    const cardapio = await cardapioServices.listarCardapio(idRestaurante);
    return res.status(201).json(cardapio);
}
catch(err){
    next(err);
}

}
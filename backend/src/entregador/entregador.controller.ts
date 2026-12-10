import * as entregadorServices from "./entregador.services";
import type { Request, Response, NextFunction } from "express";

export async function getbyID(req:Request, res:Response, next:NextFunction){
    const id_entregador = Number(req.params.id) ;
    if(!id_entregador || id_entregador < 1){
        return res.status(400).json({
            error:"ID do entregador inválido"});
    }
    try{
        const entregador = await entregadorServices.getbyID(id_entregador);
        return res.status(200).json(entregador);
    }
    catch(err){
        next(err);
    }


}
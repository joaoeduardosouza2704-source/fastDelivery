import * as restaurantesServices from './restaurantes.services'
import type {Request, Response, NextFunction} from 'express';

export async function listarTodos(req:Request, res:Response, next:NextFunction){
    try {
        const restaurantes = await restaurantesServices.listarRestaurantes();
        return res.status(200).json(restaurantes);
       }
    catch(err){
        next(err);
    }
}
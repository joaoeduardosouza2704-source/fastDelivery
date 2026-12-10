import * as entregadorRepository from "./entregador.repository.js";
import { AppError } from "../errors/AppError.js";

export async function getbyID(id_entregador: number) {
  const entregador = await entregadorRepository.getbyID(id_entregador);
  if (!entregador) {
    throw new AppError("Entregador não encontrado", 404, "DRIVER_NOT_FOUND");
  }
  return entregador;
}
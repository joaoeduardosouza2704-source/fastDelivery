import * as cardapioRepository from "./cardapio.repository.js";
import * as restaurantesRepository from "../restaurantes/restaurantes.repository.js";
import { AppError } from "../errors/AppError.js";

export async function listarCardapio(id_restaurante: number) {
  const restaurante = await restaurantesRepository.findById(id_restaurante);
  if (!restaurante) {
    throw new AppError("Restaurante não encontrado", 404, "RESTAURANT_NOT_FOUND");
  }

  return cardapioRepository.listAll(id_restaurante);
}
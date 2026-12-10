import * as restaurantesRepository from "./restaurantes.repository.js";

export async function listarRestaurantes() {
  return await restaurantesRepository.getAll();
}

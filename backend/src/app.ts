import express, { type Request, type Response, type NextFunction } from "express";
import { loadConfig } from "./config.js";
import { restaurantesRoutes } from "./restaurantes/restaurante.routes.js";
import { cardapioRoutes } from "./cardapio/cardapio.router.js";
import { pedidosRoutes } from "./pedidos/pedidos.routes.js";
import { entregadorRoutes } from "./entregador/entregador.routes.js";
import { errorHandler } from "./errors/errorHandler.js";
import { AppError } from "./errors/AppError.js";

const config = loadConfig();
const app = express();

app.use(express.json());

app.use(restaurantesRoutes);
app.use(cardapioRoutes);
app.use(pedidosRoutes);
app.use(entregadorRoutes);
app.use(eventsRoutes);

app.use((req: Request, res: Response, next: NextFunction) => {
const err: AppError = new AppError("A rota solicitada não existe.",
404, "ROUTE_NOT_FOUND");
next(err);
});

app.use(errorHandler);

app.listen(3000, () => {
  console.log("Rodando na porta 3000");
});
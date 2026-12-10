import express, { type Request, type Response, type NextFunction } from "express";
import { loadConfig } from "./config.js";
import { restaurantesRoutes } from "./restaurantes/restaurante.routes.js";
import { cardapioRoutes } from "./cardapio/cardapio.router.js";
import { pedidosRoutes } from "./pedidos/pedidos.routes.js";
import { entregadorRoutes } from "./entregador/entregador.routes.js";

const config = loadConfig();
const app = express();

app.use(express.json());

// Rotas
app.use(restaurantesRoutes);
app.use(cardapioRoutes);
app.use(pedidosRoutes);
app.use(entregadorRoutes);

// Middleware global de tratamento de erros (precisa ter os 4 parâmetros)
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error(err.message);

  // Retorna 404 para erros de "não encontrado/existe", e 400 para regras de negócio
  const isNotFound =
    err.message.toLowerCase().includes("não encontrado") ||
    err.message.toLowerCase().includes("não existe");

  const statusCode = isNotFound ? 404 : 400;

  return res.status(statusCode).json({
    error: err.message || "Erro interno do servidor.",
  });
});

app.listen(3000, () => {
  console.log("Rodando na porta 3000");
});
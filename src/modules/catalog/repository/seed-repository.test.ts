import { verificarContrato } from "./contract-suite";
import { criarSeedRepository } from "./seed-repository";

verificarContrato("seed em memória", async () => criarSeedRepository());

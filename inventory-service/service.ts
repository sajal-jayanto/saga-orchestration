import { createServer } from "http2";
import { ConnectRouter } from "@connectrpc/connect";
import { connectNodeAdapter } from "@connectrpc/connect-node";
import { ReserveInventoryReq, ReleaseInventoryReq, InventoryService } from "../proto/gen/orchestrator_pb";

const reserveInventory = async (_req: ReserveInventoryReq) => {
  return { message: "Inventory has been reserved for the order." };
}

const releaseInventory = async (_req: ReleaseInventoryReq) => {
  return { message: "Inventory has been released back to stock." };
}

const routes = (router: ConnectRouter) => {
  router.service(InventoryService, { reserveInventory, releaseInventory });
};

const server = createServer(connectNodeAdapter({ routes }));
server.listen(50052);

console.log("Server running on :50052");

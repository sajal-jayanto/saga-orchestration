import { createServer } from "http2";
import { ConnectRouter } from "@connectrpc/connect";
import { connectNodeAdapter } from "@connectrpc/connect-node";
import { CreateOrderReq, CancelOrderReq, OrderService } from "../proto/gen/orchestrator_pb";

const createOrder = async (_req: CreateOrderReq) => {
  return { message: "Order has been created." };
}

const cancelOrder = async (_req: CancelOrderReq) => {
  return { message: "Order has been cancelled." };
}

const routes = (router: ConnectRouter) => {
  router.service(OrderService, { createOrder, cancelOrder });
};

const server = createServer(connectNodeAdapter({ routes }));
server.listen(50053);

console.log("Server running on :50053");

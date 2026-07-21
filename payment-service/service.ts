import { v4 as generateUuid  } from 'uuid';
import { createServer } from "http2";
import { ConnectRouter } from "@connectrpc/connect";
import { connectNodeAdapter } from "@connectrpc/connect-node";
import { CancelPaymentReq, InitiatePaymentReq, PaymentService } from "../proto/gen/orchestrator_pb";

const initiatePayment = async (_req: InitiatePaymentReq) => {
  return { message: "Payment has been collected from user.", paymentTransactionId: generateUuid() };
}

const cancelPayment = async (_req: CancelPaymentReq) => {
  return { message : "Payment has been refunded to the user." };
}

const routes = (router: ConnectRouter) => {
  router.service(PaymentService, { initiatePayment, cancelPayment });
};

const server = createServer(connectNodeAdapter({ routes }));
server.listen(50051);

console.log("Server running on :50051");
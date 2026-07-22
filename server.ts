import { v4 as generateUuid  } from 'uuid';
import { SagaOrchestrator } from './saga-orchestrator';

import { createClient } from "@connectrpc/connect";
import { createGrpcTransport } from "@connectrpc/connect-node";
import { PaymentService, InventoryService, OrderService } from './proto/gen/orchestrator_pb';

const paymentTransport = createGrpcTransport({   
  baseUrl:  "http://localhost:50051" 
});
const orderTransport = createGrpcTransport({ 
  baseUrl:  "http://localhost:50053" 
});
const inventoryTransport = createGrpcTransport({ 
  baseUrl:  "http://localhost:50052" 
});

const paymentServiceClient = createClient(PaymentService, paymentTransport);
const inventoryServiceClient = createClient(InventoryService, inventoryTransport);
const orderServiceClient = createClient(OrderService, orderTransport);

const orderPayload: OrderPayload = {
  orderId: generateUuid(),
  userId: generateUuid(),
  amount: 12034,
  productId: generateUuid(),
  paymentTransactionId: generateUuid(),
};

async function main() {
  const orchestrator = new SagaOrchestrator<OrderPayload>(orderPayload);

  const orderTransaction = {
    id: generateUuid(),
    name: 'Order-service',
    execute: async (payload: OrderPayload) => {
      const res = await orderServiceClient.createOrder(payload);
      console.log(res.message);
    },
    rollback: async (payload: OrderPayload) => {
      const res = await orderServiceClient.cancelOrder(payload);
      console.log(res.message);
    },
  };

  const inventoryTransaction = {
    id: generateUuid(),
    name: 'inventory-service',
    execute: async (payload: OrderPayload) => {
      const res = await inventoryServiceClient.reserveInventory(payload);
      console.log(res.message);
    },
    rollback: async (payload: OrderPayload) => {
      const res = await inventoryServiceClient.releaseInventory(payload);
      console.log(res.message);
    },
  };

  const paymentTransaction = {
    id: generateUuid(),
    name: 'Payment-service',
    execute: async (payload: OrderPayload) => { 
      const res = await paymentServiceClient.initiatePayment(payload);
      console.log(res.message);
    },
    rollback: async (payload: OrderPayload) => { 
      const res = await paymentServiceClient.cancelPayment(payload);
      console.log(res.message);
    },
  };

  orchestrator
    .addTransaction(orderTransaction)
    .addTransaction(inventoryTransaction)
    .addTransaction(paymentTransaction)

  const result = await orchestrator.executeTransaction();
  console.log(result);
}

main();

export interface OrderPayload {
  orderId: string;
  userId: string;
  amount: number;
  productId: string;
  paymentTransactionId?: string;
}
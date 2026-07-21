# Saga Orchestration

A small demo of the **orchestration-based Saga pattern** for distributed transactions, built with TypeScript and [Connect RPC](https://connectrpc.com/) (gRPC over Node).

A central orchestrator (`saga-orchestrator.ts`) drives a multi-step "create order" workflow across three independent gRPC services. If any step fails, the orchestrator rolls back all previously completed steps in reverse order — the core idea behind the Saga pattern.

## How it works

- **Order service** (`:50053`) — creates / cancels an order
- **Inventory service** (`:50052`) — reserves / releases stock
- **Payment service** (`:50051`) — initiates / cancels a payment

`server.ts` acts as the saga client: it registers each step (`execute` + `rollback`) with the `SagaOrchestrator`, then runs them in sequence:

1. Create order → 2. Reserve inventory → 3. Initiate payment

If a step throws, the orchestrator calls `rollback` on every step that already succeeded, in reverse order, so the system returns to a consistent state.

Service contracts are defined in [`proto/orchestrator.proto`](proto/orchestrator.proto) and compiled to TypeScript in `proto/gen/orchestrator_pb.ts` via [Buf](https://buf.build/).

## Install

Requires Node.js and npm.

```bash
npm install
```

This installs dependencies for the root project and the three service workspaces (`order-service`, `inventory-service`, `payment-service`).

## Running the project

Each service runs as its own process and must be started before the orchestrator client. Open four terminals (or run each in the background):

```bash
npm run start:order      # starts Order service on :50053
npm run start:inventory  # starts Inventory service on :50052
npm run start:payment    # starts Payment service on :50051
```

Once all three services are up, run the saga client:

```bash
npm start
```

This kicks off `server.ts`, which builds a sample order payload, executes the saga across all three services, and logs each step (and any rollback) to the console.

## Regenerating proto code

If you change `proto/orchestrator.proto`, regenerate the TypeScript bindings with Buf (config in `proto/buf.gen.yaml`):

```bash
npx buf generate proto
```

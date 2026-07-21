
export class SagaOrchestrator<TPayload> {
  private transactions: TransactionsStep<TPayload>[] = [];
  private readonly initialPayload: TPayload;

  constructor(initialPayload: TPayload) {
    this.initialPayload = initialPayload;
  }

  public addTransaction(transaction: TransactionsStep<TPayload>): this {
    this.transactions.push(transaction);
    return this;
  }

  public async executeTransaction(): Promise<TransactionResult<TPayload>> {
    const payload = { ...this.initialPayload };
    const completedSteps: TransactionsStep<TPayload>[] = [];

    console.log(`[Saga Started] Total registered steps: ${this.transactions.length}`);

    for(const tx of this.transactions) {
      try {
        console.log(`[transaction Started] ${tx.name}..`);
        await tx.execute(payload);
        completedSteps.push(tx);
        console.log(`[transaction Success] ${tx.name} finalized.`);
      } catch(error: unknown){
        const message = error instanceof Error ? error.message : String(error);
        console.error(`[Step Failed] ${tx.name} encountered an error:`, message);
        await this.rollbackTransaction(completedSteps, payload);
        return {
          success: false,
          payload,
          completedTxs: completedSteps.map(tx => ({ id: tx.id, name: tx.name })),
          error: message
        };
      }
    }
    return { success : true , payload , completedTxs: completedSteps.map(tx => ({ id: tx.id, name: tx.name })) }
  }

  public async rollbackTransaction(completedSteps: TransactionsStep<TPayload>[], payload: TPayload): Promise<void> {
    console.log('[Rollback Triggered] Reversing completed steps...');

    const reverseCompletedTxs = [...completedSteps].reverse();

    for(const tx of reverseCompletedTxs) {
      try { 
        console.log(`[Rollback Step] Undoing ${tx.name}...`);
        await tx.rollback(payload);
        console.log(`[Rollback Success] ${tx.name} reverted.`);
      } catch(error: any){
        console.error(`[CRITICAL] Rollback failed for ${tx.name}:`, error.message);
      }
    }
    console.log('[Saga Rollback Completed]');
  }
};

export interface TransactionsStep<TPayload> {
  id: string
  name: string;
  execute: (payload: TPayload) => Promise<any>;
  rollback: (payload: TPayload) => Promise<any>;
}

export interface CompletedTxs {
  id: string;
  name: string
}

export interface TransactionResult<TPayload> {
  success: boolean;
  payload: TPayload;
  completedTxs: CompletedTxs[];
  error?: string;
}
import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { INITIAL_BANK_DATA } from "../data";
import { fetchNui, isFiveMEnv } from "@/lib/nui";

export type Transaction = {
  id: string;
  label: string;
  amount: number;
};

type BankContextType = {
  balance: number;
  cash: number;
  bankAccount: number;
  transactions: Transaction[];
  setBankData: (data: { balance: number; cash: number; bankAccount: number; transactions: Transaction[] }) => void;
  transferMoney: (targetNumber: string, amount: number) => Promise<boolean>;
};

const BankContext = createContext<BankContextType | null>(null);

export function BankProvider({ children }: { children: ReactNode }) {
  const [bankData, setBankDataState] = useState(INITIAL_BANK_DATA);

  const setBankData = useCallback(
    (data: { balance: number; cash: number; bankAccount: number; transactions: Transaction[] }) => {
      setBankDataState(data);
    },
    [],
  );

  const transferMoney = useCallback(async (targetNumber: string, amount: number): Promise<boolean> => {
    if (isFiveMEnv()) {
      const res = await fetchNui<{ success: boolean; newBalance?: number }>("transferMoney", {
        targetNumber,
        amount,
      });
      if (res?.success && typeof res.newBalance === "number") {
        setBankDataState((prev) => ({
          ...prev,
          bankAccount: res.newBalance!,
          balance: prev.cash + res.newBalance!,
        }));
        return true;
      }
      return false;
    }

    // Dev fallback
    if (amount <= bankData.bankAccount) {
      setBankDataState((prev) => ({
        ...prev,
        bankAccount: prev.bankAccount - amount,
        balance: prev.balance - amount,
        transactions: [
          { id: Math.random().toString(36).substring(2, 9), label: `Átutalás — ${targetNumber}`, amount: -amount },
          ...prev.transactions,
        ],
      }));
      return true;
    }
    return false;
  }, [bankData.bankAccount]);

  return (
    <BankContext.Provider
      value={{
        balance: bankData.balance,
        cash: bankData.cash,
        bankAccount: bankData.bankAccount,
        transactions: bankData.transactions,
        setBankData,
        transferMoney,
      }}
    >
      {children}
    </BankContext.Provider>
  );
}

export function useBankStore() {
  const ctx = useContext(BankContext);
  if (!ctx) throw new Error("useBankStore must be used inside <BankProvider>");
  return ctx;
}

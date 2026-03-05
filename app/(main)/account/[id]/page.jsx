import { getAccountWithTransactions } from '@/actions/accounts'
import { notFound } from 'next/navigation';
import React, { Suspense } from 'react'
import TransactionTable from '../_components/transaction-table';
import AccountChart from '../_components/account-chart';

import { BarLoader } from "react-spinners";

const AccountsPage = async ({ params }) => {
  // In Next.js App Router, params is now a Promise that needs to be awaited
  const resolvedParams = await params;
  
  // Make sure params.id exists before using it
  if (!resolvedParams || !resolvedParams.id) {
    notFound();
  }
  
  const accountId = resolvedParams.id;
  const accountData = await getAccountWithTransactions(accountId);

  if (!accountData) {
    notFound();
  }

  const { transactions, ...account } = accountData;

  return <div className="space-y-8 px-5">    
      <div className="flex gap-4 items-end justify-between">
        <div>
          <h1 className="text-5xl sm:text-6xl font-extrabold tracking-tight gradient-title font-[family-name:var(--font-display)] capitalize">
            {account.name}
          </h1>
          <p className="text-muted-foreground">
            {account.type.charAt(0) + account.type.slice(1).toLowerCase()}{" "}
            Account
          </p>
        </div>

        <div className="text-right pb-2">
          <div className="text-xl sm:text-2xl font-bold font-[family-name:var(--font-display)] text-foreground">
            ₹{parseFloat(account.balance).toFixed(2)}
          </div>
          <p className="text-sm text-muted-foreground">
            {account._count.transactions} Transactions
          </p>
        </div>
      </div>

    {/* Chart Section */}
    <Suspense
        fallback={<BarLoader className="mt-4" width={"100%"} color="#00e5ff" />}
      >
      <AccountChart transactions={transactions} />
    </Suspense>

    {/* Transaction Table */}
    <Suspense
        fallback={<BarLoader className="mt-4" width={"100%"} color="#00e5ff" />}
      >
      <TransactionTable transactions={transactions} />
    </Suspense>
  </div>;
}

export default AccountsPage
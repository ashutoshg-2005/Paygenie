"use server";

import { db } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";

export async function getCurrentBudget() {
  try {
    const { userId } = await auth();
    if (!userId) throw new Error("Unauthorized");

    const user = await db.user.findUnique({
      where: { clerkUserId: userId },
    });

    if (!user) {
      throw new Error("User not found");
    }
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth();
    const currentYear = currentDate.getFullYear();

    const categoryBudgets = await db.categoryBudget.aggregate({
      where: {
        userId: user.id,
        month: currentMonth,
        year: currentYear,
      },
      _sum: {
        amount: true,
      },
    });

    const totalBudgetAmount = categoryBudgets._sum.amount ? categoryBudgets._sum.amount.toNumber() : 0;

    // Get current month's expenses
    const startOfMonth = new Date(currentYear, currentMonth, 1);
    const endOfMonth = new Date(currentYear, currentMonth + 1, 0, 23, 59, 59, 999);

    const expenses = await db.transaction.aggregate({
      where: {
        userId: user.id,
        type: "EXPENSE",
        date: {
          gte: startOfMonth,
          lte: endOfMonth,
        },
      },
      _sum: {
        amount: true,
      },
    });

    return {
      budget: totalBudgetAmount > 0 ? { amount: totalBudgetAmount } : null,
      currentExpenses: expenses._sum.amount
        ? expenses._sum.amount.toNumber()
        : 0,
    };
  } catch (error) {
    console.error("Error fetching budget:", error);
    throw error;
  }
}

export async function updateBudget(amount) {
  try {
    const { userId } = await auth();
    if (!userId) throw new Error("Unauthorized");

    const user = await db.user.findUnique({
      where: { clerkUserId: userId },
    });

    if (!user) throw new Error("User not found");

    // Update or create budget
    const budget = await db.budget.upsert({
      where: {
        userId: user.id,
      },
      update: {
        amount,
      },
      create: {
        userId: user.id,
        amount,
      },
    });

    revalidatePath("/dashboard");
    return {
      success: true,
      data: { ...budget, amount: budget.amount.toNumber() },
    };
  } catch (error) {
    console.error("Error updating budget:", error);
    return { success: false, error: error.message };
  }
}

export async function getBudgetData(month, year) {
  try {
    const { userId } = await auth();
    if (!userId) throw new Error("Unauthorized");

    const user = await db.user.findUnique({
      where: { clerkUserId: userId },
    });

    if (!user) throw new Error("User not found");

    // Get category budgets for the specified month/year
    const categoryBudgets = await db.categoryBudget.findMany({
      where: {
        userId: user.id,
        month,
        year,
      },
    });

    // Calculate start and end dates for the selected month
    const startOfMonth = new Date(year, month, 1);
    const endOfMonth = new Date(year, month + 1, 0, 23, 59, 59, 999);

    // Get expenses for the month
    const expenses = await db.transaction.groupBy({
      by: ["category"],
      where: {
        userId: user.id,
        type: "EXPENSE",
        date: {
          gte: startOfMonth,
          lte: endOfMonth,
        },
      },
      _sum: {
        amount: true,
      },
    });

    // Format the response
    const budgetsMap = {};
    categoryBudgets.forEach((b) => {
      budgetsMap[b.category] = b.amount.toNumber();
    });

    const expensesMap = {};
    expenses.forEach((e) => {
      if (e._sum.amount) {
        expensesMap[e.category] = e._sum.amount.toNumber();
      }
    });

    return {
      success: true,
      data: {
        budgets: budgetsMap,
        expenses: expensesMap,
      },
    };
  } catch (error) {
    console.error("Error fetching budget data:", error);
    return { success: false, error: error.message };
  }
}

export async function updateCategoryBudget(category, amount, month, year) {
  try {
    const { userId } = await auth();
    if (!userId) throw new Error("Unauthorized");

    const user = await db.user.findUnique({
      where: { clerkUserId: userId },
    });

    if (!user) throw new Error("User not found");

    if (amount === null || amount === 0) {
      // Delete the budget if amount is 0 or null
      await db.categoryBudget.deleteMany({
        where: {
          userId: user.id,
          category,
          month,
          year,
        },
      });
    } else {
      // Upsert the budget
      await db.categoryBudget.upsert({
        where: {
          userId_category_month_year: {
            userId: user.id,
            category,
            month,
            year,
          },
        },
        update: {
          amount,
        },
        create: {
          userId: user.id,
          category,
          amount,
          month,
          year,
        },
      });
    }

    revalidatePath("/budgets");
    return { success: true };
  } catch (error) {
    console.error("Error updating category budget:", error);
    return { success: false, error: error.message };
  }
}
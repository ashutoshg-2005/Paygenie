"use client";

import { ArrowUpRight, ArrowDownRight, CreditCard } from "lucide-react";
import { Switch } from "@/components/ui/switch";

import { useEffect } from "react";
import useFetch from "@/hooks/use-fetch";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import Link from "next/link";
import { updateDefaultAccount } from "@/actions/accounts";
import { toast } from "sonner";

const AccountCard = ({ account }) => {
    const { name, type, balance, id, isDefault } = account;

    const{
        loading: updateDefaultLoading,
        fn: updateDefaultFn,
        data: updatedAccount,
        error,
    } = useFetch(updateDefaultAccount);

    const handleDefaultChange = async (event) => {
        event.preventDefault(); // Prevent navigation

        if (isDefault) {
        toast.warning("You need atleast 1 default account");
        return; // Don't allow toggling off the default account
        }

        await updateDefaultFn(id);
    };

    useEffect(() => {
    if (updatedAccount?.success) {
      toast.success("Default account updated successfully");
    }
    }, [updatedAccount]);

  useEffect(() => {
    if (error) {
      toast.error(error.message || "Failed to update default account");
    }
    }, [error]);
    
  return (
    <Card className="transition-all duration-300 group relative hover:border-[#00e5ff]/30 hover:shadow-[0_0_20px_rgba(0,229,255,0.1)] card-arcade">
        <Link href={`/account/${id}`}>
            <CardHeader>
                <CardTitle className="text-foreground">{ name }</CardTitle>
                <Switch
                    checked={isDefault}
                    onClick={handleDefaultChange}
                    disabled={updateDefaultLoading}
                    />
            </CardHeader>        
            <CardContent>
                <div className="text-2xl font-bold font-[family-name:var(--font-display)] text-foreground">
                    ₹{parseFloat(balance).toFixed(2)}
                </div>
                <p className="text-xs text-muted-foreground capitalize">
                    {type.charAt(0) + type.slice(1).toLowerCase()} Account
                </p>
            </CardContent>
            <CardFooter className="flex justify-between text-sm text-muted-foreground">
            <div className="flex items-center">
                <ArrowUpRight className="mr-1 h-4 w-4 text-[#00ff88]" />
                Income
            </div>
            <div className="flex items-center">
                <ArrowDownRight className="mr-1 h-4 w-4 text-[#ff2d78]" />
                Expense
            </div>
            </CardFooter>
        </Link>
    </Card>

  )
};

export  {AccountCard};
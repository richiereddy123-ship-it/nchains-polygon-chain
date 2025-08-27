"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
    whitelistAuthority,
    removeWhitelistedAuthority,
    updateNotarizationFee,
    updatePriceTolerance,
    withdrawFunds
} from "@/utils/contract";

const AdminPage = () => {
    const router = useRouter();

    const [whitelistAddress, setWhitelistAddress] = useState("");
    const [authorityName, setAuthorityName] = useState("");
    const [removeAddress, setRemoveAddress] = useState("");
    const [fee, setFee] = useState<number>(0);
    const [tolerance, setTolerance] = useState<number>(0);

    const [loadingButton, setLoadingButton] = useState<string | null>(null);
    const [success, setSuccess] = useState("");
    const [error, setError] = useState("");

    const showMessage = (type: "success" | "error", message: string) => {
        if (type === "success") {
            setSuccess(message);
            setError("");
        } else {
            setError(message);
            setSuccess("");
        }
        setTimeout(() => {
            setSuccess("");
            setError("");
        }, 5000);
    };

    const handleWhitelist = async () => {
        if (!whitelistAddress || !authorityName) {
            return showMessage("error", "Please fill in both address and name.");
        }

        setLoadingButton("whitelist");
        try {
            const tx = await whitelistAuthority(whitelistAddress, authorityName);
            await tx.wait();
            showMessage("success", "Authority successfully whitelisted ✅");
            setWhitelistAddress("");
            setAuthorityName("");
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : "Whitelisting failed ❌";
            showMessage("error", message);
        } finally {
            setLoadingButton(null);
        }
    };

    const handleRemove = async () => {
        if (!removeAddress) {
            return showMessage("error", "Please enter address to remove.");
        }

        setLoadingButton("remove");
        try {
            const tx = await removeWhitelistedAuthority(removeAddress);
            await tx.wait();
            showMessage("success", "Authority successfully removed ✅");
            setRemoveAddress("");
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : "Removal failed ❌";
            showMessage("error", message);
        } finally {
            setLoadingButton(null);
        }
    };

    const handleFeeUpdate = async () => {
        if (!fee || fee <= 0) {
            return showMessage("error", "Enter a valid fee (e.g. 10 = $1)");
        }

        setLoadingButton("fee");
        try {
            const tx = await updateNotarizationFee(fee);
            await tx.wait();
            showMessage("success", "Fee updated successfully ✅");
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : "Fee update failed ❌";
            showMessage("error", message);
        } finally {
            setLoadingButton(null);
        }
    };

    const handleToleranceUpdate = async () => {
        if (!tolerance || tolerance < 0) {
            return showMessage("error", "Enter a valid tolerance (e.g. 2 for ±2%)");
        }

        setLoadingButton("tolerance");
        try {
            const tx = await updatePriceTolerance(tolerance);
            await tx.wait();
            showMessage("success", "Tolerance updated successfully ✅");
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : "Tolerance update failed ❌";
            showMessage("error", message);
        } finally {
            setLoadingButton(null);
        }
    };

    const handleWithdraw = async () => {
        setLoadingButton("withdraw");
        try {
            const tx = await withdrawFunds();
            await tx.wait();
            showMessage("success", "Funds withdrawn successfully ✅");
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : "Withdraw failed ❌";
            showMessage("error", message);
        } finally {
            setLoadingButton(null);
        }
    };

    return (
        <div className="bg-[#0a0a12] text-white min-h-screen">
            {/* Navbar */}
            <nav className="flex justify-between items-center p-6">
                <div className="text-xl font-bold">NotaryChains Admin</div>
                <Button onClick={() => router.push("/")} className="bg-purple-600 hover:bg-purple-700">
                    Home
                </Button>
            </nav>

            <section className="px-6 py-10 max-w-2xl mx-auto space-y-10">
                <h1 className="text-3xl font-bold text-center text-purple-500">Admin Dashboard</h1>

                {success && (
                    <div className="bg-green-600 text-white p-3 rounded text-center font-medium border border-green-400">
                        ✅ {success}
                    </div>
                )}
                {error && (
                    <div className="bg-red-600 text-white p-3 rounded text-center font-medium border border-red-400">
                        ❌ {error}
                    </div>
                )}

                {/* Whitelist Authority */}
                <div className="bg-gray-800 p-6 rounded-xl shadow-lg space-y-4">
                    <h2 className="text-xl font-semibold text-yellow-400">Whitelist New Authority</h2>
                    <input
                        type="text"
                        placeholder="Authority Wallet Address"
                        value={whitelistAddress}
                        onChange={(e) => setWhitelistAddress(e.target.value)}
                        className="w-full p-2 rounded bg-gray-900 text-white border border-gray-600"
                    />
                    <input
                        type="text"
                        placeholder="Authority Name"
                        value={authorityName}
                        onChange={(e) => setAuthorityName(e.target.value)}
                        className="w-full p-2 rounded bg-gray-900 text-white border border-gray-600"
                    />
                    <Button
                        className="bg-purple-600 hover:bg-purple-700 w-full"
                        onClick={handleWhitelist}
                        disabled={loadingButton === "whitelist"}
                    >
                        {loadingButton === "whitelist" ? "Processing..." : "Whitelist Authority"}
                    </Button>
                </div>

                {/* Remove Authority */}
                <div className="bg-gray-800 p-6 rounded-xl shadow-lg space-y-4">
                    <h2 className="text-xl font-semibold text-red-400">Remove Authority</h2>
                    <input
                        type="text"
                        placeholder="Authority Wallet Address"
                        value={removeAddress}
                        onChange={(e) => setRemoveAddress(e.target.value)}
                        className="w-full p-2 rounded bg-gray-900 text-white border border-gray-600"
                    />
                    <Button
                        className="bg-red-600 hover:bg-red-700 w-full"
                        onClick={handleRemove}
                        disabled={loadingButton === "remove"}
                    >
                        {loadingButton === "remove" ? "Processing..." : "Remove Authority"}
                    </Button>
                </div>

                {/* Fee and Tolerance */}
                <div className="bg-gray-800 p-6 rounded-xl shadow-lg space-y-4">
                    <h2 className="text-xl font-semibold text-blue-400">Fee & Tolerance Settings</h2>
                    <input
                        type="number"
                        placeholder="New Notarization Fee (e.g. 10 for $1)"
                        onChange={(e) => setFee(parseInt(e.target.value))}
                        className="w-full p-2 rounded bg-gray-900 text-white border border-gray-600"
                    />
                    <Button
                        className="bg-blue-600 hover:bg-blue-700 w-full"
                        onClick={handleFeeUpdate}
                        disabled={loadingButton === "fee"}
                    >
                        {loadingButton === "fee" ? "Processing..." : "Update Notarization Fee"}
                    </Button>

                    <input
                        type="number"
                        placeholder="New Price Tolerance (e.g. 2 for ±2%)"
                        onChange={(e) => setTolerance(parseInt(e.target.value))}
                        className="w-full p-2 rounded bg-gray-900 text-white border border-gray-600"
                    />
                    <Button
                        className="bg-indigo-600 hover:bg-indigo-700 w-full"
                        onClick={handleToleranceUpdate}
                        disabled={loadingButton === "tolerance"}
                    >
                        {loadingButton === "tolerance" ? "Processing..." : "Update Price Tolerance"}
                    </Button>
                </div>

                {/* Withdraw Funds */}
                <div className="bg-gray-800 p-6 rounded-xl shadow-lg space-y-4">
                    <h2 className="text-xl font-semibold text-green-400">Withdraw Funds</h2>
                    <Button
                        className="bg-green-600 hover:bg-green-700 w-full"
                        onClick={handleWithdraw}
                        disabled={loadingButton === "withdraw"}
                    >
                        {loadingButton === "withdraw" ? "Processing..." : "Withdraw MATIC to Owner"}
                    </Button>
                </div>
            </section>

            <footer className="text-center p-6 bg-gray-900 text-gray-400">
                <p>Only the contract owner can perform these actions</p>
            </footer>
        </div>
    );
};

export default AdminPage;

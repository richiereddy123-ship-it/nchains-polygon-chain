"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { getCertifiedAuthorityName } from "@/utils/contract";

const Home = () => {
  const router = useRouter();

  // State for authority verification
  const [inputAddress, setInputAddress] = useState("");
  const [authorityName, setAuthorityName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleVerifyAuthority = async () => {
    setLoading(true);
    setError(null);
    setAuthorityName(null);
    try {
      const name = await getCertifiedAuthorityName(inputAddress.trim());
      setAuthorityName(name || "Unknown Authority");
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Verification failed");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#0a0a12] text-white min-h-screen">
      {/* Navbar */}
      <nav className="flex justify-between items-center p-6">
        <div className="text-xl font-bold">NotaryChains</div>
        <div className="space-x-6">{/* Optional nav buttons */}</div>
        <Button
          className="bg-purple-600 hover:bg-purple-700"
          onClick={() => router.push("/notarize")}
        >
          Get Started
        </Button>
      </nav>

      {/* Hero Section */}
      <section className="text-center py-20 px-6">
        <h1 className="text-4xl font-bold">
          Securely Notarize & Sign Documents on{" "}
          <span className="text-purple-500">Polygon</span>
        </h1>
        <p className="mt-4">
          Digitally notarize files and sign contracts with multi-party support.
        </p>
        <div className="mt-6 flex justify-center gap-4">
          <Button
            className="bg-purple-600 hover:bg-purple-700"
            onClick={() => router.push("/notarize")}
          >
            Start Notarizing
          </Button>
          <Button
            variant="outline"
            className="border border-white text-black"
            onClick={() => router.push("/sign")}
          >
            Sign docs
          </Button>
        </div>
      </section>

      {/* Features Section */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 px-10 py-10 text-center">
        <div className="p-6 bg-gray-800 rounded-xl">
          <h3 className="text-xl font-semibold text-yellow-400">
            Blockchain Security
          </h3>
          <p className="mt-2 text-gray-300">
            Ensure document authenticity with immutable records.
          </p>
        </div>
        <div className="p-6 bg-gray-800 rounded-xl">
          <h3 className="text-xl font-semibold text-purple-400">
            Multi-Party Signing
          </h3>
          <p className="mt-2 text-gray-300">
            Sign contracts securely with multiple parties.
          </p>
        </div>
        <div className="p-6 bg-gray-800 rounded-xl">
          <h3 className="text-xl font-semibold text-red-400">
            Easy Verification
          </h3>
          <p className="mt-2 text-gray-300">
            Verify notarized documents with a simple check.
          </p>
        </div>
      </section>

      {/* Verify Certified Authority Section */}
      <section className="bg-gray-950 py-12 px-6 text-center">
        <h2 className="text-3xl font-bold text-white mb-6">
          Verify Certified Authority
        </h2>
        <p className="text-gray-400 mb-8 max-w-xl mx-auto">
          Enter an Ethereum address below to check if it belongs to a certified
          authority on the platform.
        </p>
        <div className="flex flex-col md:flex-row items-center justify-center gap-4">
          <input
            type="text"
            placeholder="0x123...abc"
            value={inputAddress}
            onChange={(e) => setInputAddress(e.target.value)}
            className="w-full md:w-[400px] p-3 rounded-lg border border-gray-700 bg-white text-black placeholder-gray-500 shadow-md focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
          <Button
            className="bg-purple-600 hover:bg-purple-700 px-6 py-3 rounded-lg text-white font-medium shadow-md"
            onClick={handleVerifyAuthority}
            disabled={loading || !inputAddress}
          >
            {loading ? "Verifying..." : "Verify"}
          </Button>
        </div>
        {authorityName && (
          <p className="mt-6 text-green-400 text-lg">
            ✅ Certified Authority:{" "}
            <span className="font-bold">{authorityName}</span>
          </p>
        )}
        {error && <p className="mt-6 text-red-500 text-lg">❌ {error}</p>}
      </section>

      {/* Footer */}
      <footer className="text-center p-6 bg-gray-900 text-gray-400">
        <p>100% on-chain process & verification</p>
      </footer>
    </div>
  );
};

export default Home;

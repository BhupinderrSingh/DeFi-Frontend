"use client";

import { useState } from "react";
import { useAccount } from "wagmi";
import { useScaffoldReadContract, useScaffoldWriteContract } from "~~/hooks/scaffold-eth";
import { formatEther, parseEther } from "viem";

// TODO: Paste your deployed WETH mock address here!
const WETH_ADDRESS = "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0"; 

export default function Home() {
  const { address } = useAccount();
  const [collateralAmount, setCollateralAmount] = useState("");
  const [dscAmount, setDscAmount] = useState("");

  // Hook to read data
  const { data: accountInfo } = useScaffoldReadContract({
    contractName: "DSCEngine",
    functionName: "getAccountInformation",
    args: [address],
  });

  // Hook to write data (execute transactions)
  const { writeContractAsync: writeDscEngine } = useScaffoldWriteContract("DSCEngine");

  const totalDscMinted = accountInfo?.[0] ? formatEther(accountInfo[0]) : "0.0";
  const collateralValueInUsd = accountInfo?.[1] ? formatEther(accountInfo[1]) : "0.0";

  const handleMint = async () => {
    try {
      await writeDscEngine({
        functionName: "depositCollateralAndMintDsc",
        args: [
          WETH_ADDRESS, 
          parseEther(collateralAmount), // Converts "1" to 1000000000000000000
          parseEther(dscAmount)
        ],
      });
      // Clear inputs on success
      setCollateralAmount("");
      setDscAmount("");
    } catch (e) {
      console.error("Minting failed:", e);
    }
  };

  return (
    <main className="flex items-center justify-center min-h-screen bg-base-200 p-4">
      <div className="w-full max-w-3xl p-8 bg-base-100 rounded-[2rem] shadow-2xl border border-primary/20">
        
        <h1 className="text-4xl font-bold text-center mb-2 text-primary tracking-tight">
          DeFi Stablecoin Engine
        </h1>
        <p className="text-center text-base-content/60 mb-10">
          Decentralized Overcollateralized Stablecoin Protocol
        </p>
        
        {/* User Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
          <div className="bg-base-300 p-6 rounded-2xl text-center shadow-inner">
            <p className="text-xs uppercase tracking-widest text-base-content/60 mb-2 font-bold">
              Your Minted DSC
            </p>
            <p className="text-4xl font-mono font-semibold text-white">
              ${totalDscMinted}
            </p>
          </div>
          
          <div className="bg-base-300 p-6 rounded-2xl text-center shadow-inner">
            <p className="text-xs uppercase tracking-widest text-base-content/60 mb-2 font-bold">
              Your Collateral Value
            </p>
            <p className="text-4xl font-mono font-semibold text-success">
              ${collateralValueInUsd}
            </p>
          </div>
        </div>

        {/* Deposit & Mint Form */}
        <div className="bg-base-300 p-8 rounded-2xl shadow-inner border border-base-content/10">
          <h2 className="text-xl font-bold mb-6 text-center">Deposit WETH & Mint DSC</h2>
          
          <div className="flex flex-col gap-4">
            <div>
              <label className="text-sm font-semibold ml-1 mb-1 block">WETH Collateral Amount</label>
              <input 
                type="number" 
                placeholder="e.g. 1.5" 
                className="input input-bordered w-full bg-base-200" 
                value={collateralAmount}
                onChange={(e) => setCollateralAmount(e.target.value)}
              />
            </div>
            
            <div>
              <label className="text-sm font-semibold ml-1 mb-1 block">DSC to Mint</label>
              <input 
                type="number" 
                placeholder="e.g. 100" 
                className="input input-bordered w-full bg-base-200" 
                value={dscAmount}
                onChange={(e) => setDscAmount(e.target.value)}
              />
            </div>

            <button 
              className="btn btn-primary mt-4 w-full text-lg"
              onClick={handleMint}
              disabled={!collateralAmount || !dscAmount}
            >
              Execute Transaction
            </button>
          </div>
        </div>

      </div>
    </main>
  );
}
"use client";
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import crypto from "crypto";
import jsPDF from "jspdf";
import QRCode from "qrcode";
import {
    addDocumentVersion,
    getCertifiedAuthorityName,
    getDocumentHistory,
} from "@/utils/contract";
import { getAccount } from "@/utils/web3";

function generateFileId() {
    const now = Date.now().toString();
    return now.padStart(14, "0").slice(0, 14);
}

interface DocumentHistoryItem {
    title: string;
    description: string;
    otherData: string;
    authorityName: string;
    timestamp: number | string;
    fileHash: string;
}

async function generateCertificatePDF(data: {
    fileId: string;
    fileHash: string;
    title: string;
    description: string;
    otherData: string;
    authority: string;
    wallet: string;
    txHash: string;
}) {
    const doc = new jsPDF();

    const marginLeft = 20;
    const lineHeight = 10;
    let cursorY = 20;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.text("Document Notarization Certificate", 105, cursorY, {
        align: "center",
    });
    cursorY += 15;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(12);

    const entries = [
        ["File ID", data.fileId],
        ["File Hash", data.fileHash],
        ["Title", data.title],
        ["Description", data.description],
        ["Other Data", data.otherData],
        ["Certified Authority", data.authority],
        ["Wallet", data.wallet],
        ["Transaction Hash", data.txHash],
        ["Verification", "✔ Verified"],
    ];

    for (const [label, value] of entries) {
        const lines = doc.splitTextToSize(`${label}: ${value}`, 170);
        doc.text(lines, marginLeft, cursorY);
        cursorY += lines.length * lineHeight;
    }

    const qrDataURL = await QRCode.toDataURL(data.fileId);
    doc.addImage(qrDataURL, "PNG", 80, cursorY + 10, 50, 50);
    doc.save(`certificate_${data.fileId}.pdf`);
}

export default function NotarizePage() {
    const [tab, setTab] = useState("notary");
    const [fileId] = useState(generateFileId());
    const [hash, setHash] = useState("");
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [otherData, setOtherData] = useState("");
    const [inputId, setInputId] = useState("");
    const [status, setStatus] = useState("");
    const [loading, setLoading] = useState(false);
    const [history, setHistory] = useState<DocumentHistoryItem[]>([]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = async (e) => {
            const buffer = Buffer.from(e.target?.result as ArrayBuffer);
            const sha256 = crypto.createHash("sha256").update(buffer).digest("hex");
            setHash("0x" + sha256);
        };
        reader.readAsArrayBuffer(file);
    };

    const handleNotarizeOrModify = async (mode: "notary" | "modify") => {
        if (!hash || !title) return setStatus("Missing file or title");
        setLoading(true);
        setStatus("Submitting to blockchain...");
        try {
            const docId = mode === "notary" ? fileId : inputId;
            const tx = await addDocumentVersion(
                docId,
                hash,
                title,
                description,
                otherData
            );
            const wallet = await getAccount();
            const authority = await getCertifiedAuthorityName(wallet);
            await generateCertificatePDF({
                fileId: docId,
                fileHash: hash,
                title,
                description,
                otherData,
                authority,
                wallet,
                txHash: tx.hash,
            });
            setStatus("Success! Certificate downloaded.");
            setTimeout(() => location.reload(), 1000);
        } catch (err: unknown) {
            if (err instanceof Error) {
                setStatus("Error: " + err.message);
            } else {
                setStatus("Error: Transaction failed");
            }
        } finally {
            setLoading(false);
        }
    };

    const handleVerify = async () => {
        if (!inputId) return setStatus("Enter a File ID to verify.");
        setLoading(true);
        setStatus("Fetching document history...");
        try {
            const result = await getDocumentHistory(inputId);
            setHistory(result);
            setStatus(result.length ? "History found." : "No records found.");
        } catch (err: unknown) {
            if (err instanceof Error) {
                setStatus("Error: " + err.message);
            } else {
                setStatus("Error: Verification failed");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-[#0a0a12] text-white min-h-screen py-10 flex flex-col items-center">
            <h1 className="text-3xl font-bold mb-6">Document Notarization</h1>
            <div className="flex gap-6 mb-6">
                {["notary", "modify", "verify"].map((t) => (
                    <button
                        key={t}
                        className={`px-6 py-3 rounded-lg text-lg font-semibold transition-all ${tab === t ? "bg-purple-600" : "bg-gray-700"
                            }`}
                        onClick={() => {
                            setTab(t);
                            setStatus("");
                            setHistory([]);
                        }}
                    >
                        {t.charAt(0).toUpperCase() + t.slice(1)}
                    </button>
                ))}
            </div>

            <div className="bg-gray-800 p-6 rounded-xl w-[95%] max-w-xl text-center">
                {(tab === "notary" || tab === "modify") && (
                    <>
                        {tab === "notary" && (
                            <input
                                type="text"
                                value={fileId}
                                readOnly
                                className="w-full mb-3 p-2 bg-gray-900 rounded text-white"
                            />
                        )}
                        {tab === "modify" && (
                            <input
                                type="text"
                                placeholder="Enter File ID"
                                value={inputId}
                                onChange={(e) => setInputId(e.target.value)}
                                className="w-full mb-3 p-2 bg-gray-900 rounded text-white"
                            />
                        )}
                        <input
                            type="text"
                            placeholder="Title"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="w-full mb-3 p-2 bg-gray-900 rounded text-white"
                        />
                        <textarea
                            placeholder="Description"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="w-full mb-3 p-2 bg-gray-900 rounded text-white"
                        />
                        <input
                            type="text"
                            placeholder="Other Data"
                            value={otherData}
                            onChange={(e) => setOtherData(e.target.value)}
                            className="w-full mb-3 p-2 bg-gray-900 rounded text-white"
                        />
                        <label className="block bg-purple-600 hover:bg-purple-700 text-white font-semibold py-2 px-4 rounded-lg cursor-pointer mb-4">
                            Upload File
                            <input
                                type="file"
                                onChange={handleFileChange}
                                className="hidden"
                            />
                        </label>
                        {hash && (
                            <p className="break-all text-sm bg-gray-900 p-3 rounded-md text-left">
                                SHA-256: {hash}
                            </p>
                        )}
                        <Button
                            className="w-full mt-4 bg-purple-600 hover:bg-purple-700"
                            onClick={() =>
                                handleNotarizeOrModify(tab as "notary" | "modify")
                            }
                        >
                            {tab === "notary" ? "Notarize" : "Modify"}
                        </Button>
                    </>
                )}

                {tab === "verify" && (
                    <>
                        <input
                            type="text"
                            placeholder="Enter File ID"
                            value={inputId}
                            onChange={(e) => setInputId(e.target.value)}
                            className="w-full mb-4 p-2 bg-gray-900 rounded text-white"
                        />
                        <Button
                            onClick={handleVerify}
                            className="w-full bg-purple-600 hover:bg-purple-700"
                        >
                            Verify
                        </Button>
                        {history.length > 0 && (
                            <div className="mt-4 text-left text-sm bg-gray-700 p-3 rounded">
                                {history.map((item, idx) => (
                                    <div
                                        key={idx}
                                        className="mb-2 border-b border-gray-600 pb-2"
                                    >
                                        <p>
                                            <strong>Title:</strong> {item.title}
                                        </p>
                                        <p>
                                            <strong>Description:</strong> {item.description}
                                        </p>
                                        <p>
                                            <strong>Other Data:</strong> {item.otherData}
                                        </p>
                                        <p>
                                            <strong>Authority:</strong> {item.authorityName}
                                        </p>
                                        <p>
                                            <strong>Timestamp:</strong>{" "}
                                            {new Date(Number(item.timestamp) * 1000).toLocaleString()}
                                        </p>
                                        <p>
                                            <strong>Hash:</strong> {item.fileHash}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </>
                )}

                {loading && (
                    <p className="mt-4 text-sm text-yellow-400">
                        Loading, please confirm in MetaMask...
                    </p>
                )}
                {status && (
                    <p className="mt-4 text-sm bg-gray-700 p-2 rounded">{status}</p>
                )}
            </div>
        </div>
    );
}
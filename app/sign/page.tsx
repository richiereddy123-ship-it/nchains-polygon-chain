"use client";
import React, { useState } from "react";
import crypto from "crypto";
import { Button } from "@/components/ui/button";

const SignDocsPage = () => {
    // Set building = true; will change later if needed.
    const building = true;

    const [activeTab, setActiveTab] = useState("sign");
    // We only need the setter for file; ignore the file variable by destructuring with a blank first element.
    const [, setFile] = useState<File | null>(null);
    const [hash, setHash] = useState<string>("");
    const [contacts, setContacts] = useState<string[]>([]);
    const [contactInput, setContactInput] = useState<string>("");
    const [signers, setSigners] = useState<string[]>([]);
    const [signerInput, setSignerInput] = useState<string>("");

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files && event.target.files[0]) {
            const uploadedFile = event.target.files[0];
            setFile(uploadedFile);
            calculateHash(uploadedFile);
        }
    };

    const calculateHash = (file: File) => {
        const reader = new FileReader();
        reader.onload = (e: ProgressEvent<FileReader>) => {
            if (e.target && e.target.result) {
                const buffer = Buffer.from(e.target.result as ArrayBuffer);
                const sha256Hash = crypto.createHash("sha256").update(buffer).digest("hex");
                setHash(sha256Hash);
            }
        };
        reader.readAsArrayBuffer(file);
    };

    const addContact = () => {
        if (contactInput.trim() !== "") {
            setContacts([...contacts, contactInput]);
            setContactInput("");
        }
    };

    const addSigner = () => {
        if (signerInput.trim() !== "") {
            setSigners([...signers, signerInput]);
            setSignerInput("");
        }
    };

    if (building) {
        return (
            <div className="bg-[#0a0a12] text-white min-h-screen flex flex-col items-center py-10">
                <h1 className="text-3xl font-bold mb-6">Sign Documents</h1>
                <div className="mt-8 p-6 bg-gray-800 rounded-xl w-96 text-center shadow-lg">
                    <h2 className="text-xl font-semibold mb-4">Coming Soon</h2>
                    <p className="text-sm text-gray-400">Stay tuned for updates!</p>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-[#0a0a12] text-white min-h-screen flex flex-col items-center py-10">
            <h1 className="text-3xl font-bold mb-6">Sign Documents</h1>
            <div className="flex gap-6">
                <button
                    className={`px-6 py-3 rounded-lg text-lg font-semibold transition-all ${activeTab === "sign" ? "bg-purple-600" : "bg-gray-700"}`}
                    onClick={() => setActiveTab("sign")}
                >
                    Docs to Sign
                </button>
                <button
                    className={`px-6 py-3 rounded-lg text-lg font-semibold transition-all ${activeTab === "yourDocs" ? "bg-purple-600" : "bg-gray-700"}`}
                    onClick={() => setActiveTab("yourDocs")}
                >
                    Your Docs
                </button>
                <button
                    className={`px-6 py-3 rounded-lg text-lg font-semibold transition-all ${activeTab === "contacts" ? "bg-purple-600" : "bg-gray-700"}`}
                    onClick={() => setActiveTab("contacts")}
                >
                    Contacts
                </button>
            </div>

            <div className="mt-8 p-6 bg-gray-800 rounded-xl w-96 text-center shadow-lg">
                {activeTab === "sign" ? (
                    <div>
                        <h2 className="text-xl font-semibold mb-4">Upload Document to Sign</h2>
                        <label className="block bg-purple-600 hover:bg-purple-700 text-white font-semibold py-2 px-4 rounded-lg cursor-pointer inline-block mb-4">
                            Choose File
                            <input type="file" onChange={handleFileChange} className="hidden" />
                        </label>
                        {hash && (
                            <p className="break-all text-sm bg-gray-900 p-3 rounded-md text-left">
                                SHA-256: {hash}
                            </p>
                        )}
                        <h2 className="text-lg font-semibold mt-4">Add Signers</h2>
                        <input
                            type="text"
                            placeholder="Enter signer address"
                            value={signerInput}
                            onChange={(e) => setSignerInput(e.target.value)}
                            className="w-full p-3 rounded-md bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 mb-2"
                        />
                        <Button onClick={addSigner} className="bg-purple-600 hover:bg-purple-700 w-full mb-4">
                            Add Signer
                        </Button>
                        <div className="text-left">
                            {signers.map((signer, index) => (
                                <p key={index} className="text-sm bg-gray-900 p-2 rounded-md mb-1">
                                    {signer}
                                </p>
                            ))}
                        </div>
                        <Button className="mt-4 bg-purple-600 hover:bg-purple-700 w-full">Sign Document</Button>
                    </div>
                ) : activeTab === "yourDocs" ? (
                    <div>
                        <h2 className="text-xl font-semibold mb-4">Your Signed Documents</h2>
                        <p className="text-sm text-gray-400">No signed documents available.</p>
                    </div>
                ) : (
                    <div>
                        <h2 className="text-xl font-semibold mb-4">Add Contacts</h2>
                        <input
                            type="text"
                            placeholder="Enter contact address"
                            value={contactInput}
                            onChange={(e) => setContactInput(e.target.value)}
                            className="w-full p-3 rounded-md bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 mb-2"
                        />
                        <Button onClick={addContact} className="bg-purple-600 hover:bg-purple-700 w-full mb-4">
                            Add Contact
                        </Button>
                        <div className="text-left">
                            {contacts.map((contact, index) => (
                                <p key={index} className="text-sm bg-gray-900 p-2 rounded-md mb-1">
                                    {contact}
                                </p>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default SignDocsPage;

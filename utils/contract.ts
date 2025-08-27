import { Contract, InfuraProvider, Signer } from 'ethers';
import type { Provider } from 'ethers';
import { getSigner } from './web3';
import { CONTRACT_ADDRESS, INFURA_PROJECT_KEY } from './keyConstants';
import { abi as notaryAbi } from './contractConfig';
import { formatEther } from 'ethers';

const provider = new InfuraProvider('matic', INFURA_PROJECT_KEY);

function getContract(signerOrProvider?: Signer | Provider): Contract {
    return new Contract(CONTRACT_ADDRESS!, notaryAbi, signerOrProvider ?? provider);
}

/**
 * Add a new document version with dynamic MATIC fee
 */
export async function addDocumentVersion(
    documentIdStr: string,
    fileHash: string,
    title: string,
    description: string,
    otherData: string
): Promise<any> {
    if (!documentIdStr || !fileHash || !title) {
        throw new Error('Missing required fields');
    }

    try {
        const signer = await getSigner();
        const contract = getContract(signer);

        // Get required MATIC fee from contract
        const requiredFee = await contract.getMaticForUSD(); // returns BigNumber (wei)

        // Call contract with fee
        const tx = await contract.addDocumentVersion(
            documentIdStr,
            fileHash,
            title,
            description,
            otherData,
            { value: requiredFee }
        );

        return tx;
    } catch (err: any) {
        console.error('Failed to add document version:', err);
        throw new Error(err?.reason || err?.message || 'Add document version failed');
    }
}

/**
 * Get complete document history
 */
export async function getDocumentHistory(documentIdStr: string): Promise<any[]> {
    try {
        const contract = getContract();
        return await contract.getDocumentHistory(documentIdStr);
    } catch (err: any) {
        throw new Error(err?.message || 'Could not retrieve document history');
    }
}

/**
 * Check if a file hash exists for a document
 */
export async function isFileHashPresent(documentIdStr: string, fileHash: string): Promise<boolean> {
    try {
        const contract = getContract();
        return await contract.isFileHashPresent(documentIdStr, fileHash);
    } catch (err: any) {
        throw new Error(err?.message || 'File hash check failed');
    }
}

/**
 * Get timestamps of all document versions
 */
export async function getDocumentTimestamps(documentIdStr: string): Promise<number[]> {
    try {
        const contract = getContract();
        return await contract.getDocumentTimestamps(documentIdStr);
    } catch (err: any) {
        throw new Error(err?.message || 'Could not fetch document timestamps');
    }
}

/**
 * Get the certified authority name from wallet address
 */
export async function getCertifiedAuthorityName(address: string): Promise<string> {
    try {
        const contract = getContract();
        return await contract.getAuthorityName(address);
    } catch (err: any) {
        throw new Error(err?.message || 'Could not fetch authority name');
    }
}

/**
 * Whitelist a new authority (admin only)
 */
export async function whitelistAuthority(authorityAddress: string, authorityName: string): Promise<any> {
    if (!authorityAddress || !authorityName) {
        throw new Error('Missing authority address or name');
    }

    try {
        const signer = await getSigner();
        const contract = getContract(signer);
        const tx = await contract.whitelistAuthority(authorityAddress, authorityName);
        return tx;
    } catch (err: any) {
        console.error('Failed to whitelist authority:', err);
        throw new Error(err?.reason || err?.message || 'Whitelisting authority failed');
    }
}

/**
 * Remove a whitelisted authority (admin only)
 */
export async function removeWhitelistedAuthority(authorityAddress: string): Promise<any> {
    if (!authorityAddress) {
        throw new Error('Missing authority address');
    }

    try {
        const signer = await getSigner();
        const contract = getContract(signer);
        const tx = await contract.removeWhitelistedAuthority(authorityAddress);
        return tx;
    } catch (err: any) {
        console.error('Failed to remove authority:', err);
        throw new Error(err?.reason || err?.message || 'Removing authority failed');
    }
}

/**
 * Optional: Fetch current fee in human-readable MATIC
 */
export async function getNotarizationFeeInMatic(): Promise<string> {
    try {
        const contract = getContract();
        const fee = await contract.getMaticForUSD(); // BigNumber in wei
        return formatEther(fee); // string in MATIC (e.g. "0.0012")
    } catch (err: any) {
        throw new Error('Could not fetch fee estimate');
    }
}


// Update notarization fee (USD equivalent, passed as integer — e.g. 10 = $1)
export async function updateNotarizationFee(newFee: number): Promise<any> {
    const signer = await getSigner();
    const contract = getContract(signer);
    return contract.updateFees(newFee);
}

// Update price tolerance (e.g. 2 = 2%)
export async function updatePriceTolerance(newTolerance: number): Promise<any> {
    const signer = await getSigner();
    const contract = getContract(signer);
    return contract.updatePriceTolerance(newTolerance);
}

// Withdraw all funds
export async function withdrawFunds(): Promise<any> {
    const signer = await getSigner();
    const contract = getContract(signer);
    return contract.withdraw();
}

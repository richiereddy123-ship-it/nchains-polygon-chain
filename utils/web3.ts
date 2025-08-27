import { BrowserProvider } from 'ethers';

const polygonChainIdHex = '0x89'; // Polygon Mainnet chainId in hex
const polygonChainIdDec = BigInt(137); // Polygon Mainnet chainId as bigint using BigInt()

export async function getSigner() {
    if (typeof window === 'undefined' || !window.ethereum) {
        throw new Error(
            'MetaMask is not installed. Please install MetaMask and try again.'
        );
    }

    // Request account access if not already connected
    await window.ethereum.request({ method: 'eth_requestAccounts' });

    const provider = new BrowserProvider(window.ethereum);
    const network = await provider.getNetwork();

    // Compare chain IDs as bigints
    if (BigInt(network.chainId) !== polygonChainIdDec) {
        try {
            // Attempt to switch to Polygon Mainnet
            await window.ethereum.request({
                method: 'wallet_switchEthereumChain',
                params: [{ chainId: polygonChainIdHex }],
            });
        } catch (switchError: any) {
            console.warn("please go to your metamask wallet and add polygon mainnet to use this dapp");
            throw new Error("please go to your metamask wallet and add polygon mainnet configuration to use this dapp");
        }
    }

    return provider.getSigner();
}


export async function getAccount(): Promise<string> {
    if (typeof window === 'undefined' || !window.ethereum) {
        throw new Error(
            'MetaMask is not installed. Please install MetaMask and try again.'
        );
    }

    // Request account access if not already connected
    const accounts: string[] = await window.ethereum.request({ method: 'eth_requestAccounts' });

    if (!accounts || accounts.length === 0) {
        throw new Error('No Ethereum accounts found.');
    }

    return accounts[0];
}

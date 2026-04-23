import React, { useContext, useMemo } from 'react';
import { AppContext } from '../context/AppContext';

const StatusBadge = ({ status }) => {
  const badgeClass =
    status === 'connected' ? 'bg-green-500 text-black' : 'bg-red-500 text-white';
  const badgeText = status === 'connected' ? 'Connected' : 'Not Connected';

  return <span className={`py-1 px-4 ${badgeClass}`}>{badgeText}</span>;
}

const WalletStatus = () => {
  const { walletAddress, isConnected, connectWallet, disconnectWallet } = useContext(AppContext);

  const truncatedWalletAddress = useMemo(() => {
    if (!walletAddress) return '';
    return `${walletAddress.substring(0, 6)}...${walletAddress.substring(walletAddress.length - 4)}`;
  }, [walletAddress]);

  return (
    <div className="w-full max-w-lg mx-auto p-4 text-center space-y-5">
      <h2 className="text-xl font-semibold uppercase tracking-wide">Wallet Status</h2>

      <div className="space-y-2 flex flex-col items-center">
        {isConnected ? (
          <>
            <span className="wallet-address">{truncatedWalletAddress}</span>
            <StatusBadge status="connected" />
            <button className="wallet-disconnect-btn" onClick={disconnectWallet}>
              Disconnect
            </button>
          </>
        ) : (
          <>
            <StatusBadge status="not connected" />
            <button className="wallet-connect-btn" onClick={connectWallet}>
              Connect Wallet
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default WalletStatus;

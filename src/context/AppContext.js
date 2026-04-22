import React, { createContext, useCallback, useEffect, useState } from 'react';
import PubNub from 'pubnub';
import { PubNubProvider } from 'pubnub-react';
import { useDispatch, useSelector } from 'react-redux';
import { getAuthUser } from '../store/authSlice';
import { getInitialCounts } from '../store/dashboardSlice';

export const AppContext = createContext({});

const AppProvider = ({ children }) => {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.value.user);
  const [fetchingUser, setFetchingUser] = React.useState(true);

  const [walletAddress, setWalletAddress] = useState(null);
  const [isConnected, setIsConnected] = useState(false);

  const pubnub = new PubNub({
    publishKey: process.env.REACT_APP_PUBNUB_PUBLISH,
    subscribeKey: process.env.REACT_APP_PUBNUB_SUBSCRIBE,
    userId: user?.username ?? 'testing',
    autoNetworkDetection: true,
    restore: true
  });

  useEffect(() => {
    if (!user) {
      dispatch(
        getAuthUser({
          callback: () => setFetchingUser(false)
        })
      );
    }

    if (user) {
      setFetchingUser(false);
      dispatch(getInitialCounts({}));
    }
  }, [user, dispatch]);

  const handleAccountsChanged = useCallback(
    (accounts) => {
      if (accounts.length > 0) {
        setWalletAddress(accounts[0]);
        setIsConnected(true);
      } else {
        setWalletAddress(null);
        setIsConnected(false);
      }
    }, 
    []
  );

  useEffect(() => {
    if (!window || !window.ethereum) return;

    window.ethereum.request({ method: 'eth_accounts' }).then((accounts) => {
      if (accounts.length > 0) {
        setWalletAddress(accounts[0]);
        setIsConnected(true);
      }
    });

    window.ethereum.on('accountsChanged', handleAccountsChanged);

    return () => {
      window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
    };
  }, [handleAccountsChanged]);

  const connectWallet = useCallback(async () => {
    if (!window || !window.ethereum) {
      alert('MetaMask is not yet installed.');
      return;
    }

    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      setWalletAddress(accounts[0]);
      setIsConnected(true);
    } catch (err) {
      setWalletAddress(null);
      setIsConnected(false);
    }
  }, []);

  const disconnectWallet = useCallback(() => {
    setWalletAddress(null);
    setIsConnected(false);
  }, []);

  return (
    <AppContext.Provider value={{ walletAddress, isConnected, connectWallet, disconnectWallet }}>
      <PubNubProvider client={pubnub}>{!fetchingUser && children}</PubNubProvider>
    </AppContext.Provider>
  );
};

export default AppProvider;

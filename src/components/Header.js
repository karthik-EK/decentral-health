import React from 'react';
import { Activity, Wallet } from 'lucide-react';
import './Header.css';

function Header({ account, networkId }) {
  const formatAddress = (address) => {
    if (!address) return '';
    return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
  };

  return (
    <header className="header">
      <div className="header-content">
        <div className="logo">
          <div className="logo-icon">
            <Activity size={32} />
          </div>
          <div className="logo-text">
            <h1>DecentralHealth</h1>
            <p>Healthcare Blockchain Consortium</p>
          </div>
        </div>
        
        <div className="account-info">
          <div className="network-badge">
            <div className={`network-indicator ${networkId ? 'connected' : 'disconnected'}`}></div>
            <span>Network: {networkId || 'Not Connected'}</span>
          </div>
          <div className="account-badge">
            <Wallet size={16} />
            <span>{formatAddress(account)}</span>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;

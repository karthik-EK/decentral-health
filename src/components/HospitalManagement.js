import React, { useState, useEffect } from 'react';
import { Building2, Plus, Trash2, CheckCircle, AlertCircle, Users } from 'lucide-react';
import './HospitalManagement.css';

function HospitalManagement({ web3, contract, account, hospitals, onHospitalsUpdated }) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    address: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [txHash, setTxHash] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    checkAdminStatus();
  }, [contract, account]);

  const checkAdminStatus = async () => {
    if (!contract || !account) return;
    
    try {
      const admin = await contract.methods.admin().call();
      setIsAdmin(admin.toLowerCase() === account.toLowerCase());
    } catch (error) {
      console.error('Error checking admin status:', error);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleAddHospital = async (e) => {
    e.preventDefault();
    
    if (!formData.name || !formData.address) {
      setError('Please fill in all fields');
      return;
    }

    if (!web3.utils.isAddress(formData.address)) {
      setError('Please enter a valid Ethereum address');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess(false);
    setTxHash('');

    try {
      // Check if contract is available
      if (!contract) {
        throw new Error('Contract not connected. Please refresh the page and try again.');
      }
      
      // Check if account is connected
      if (!account) {
        throw new Error('No account connected. Please connect MetaMask and try again.');
      }

      // Check if user is admin
      if (!isAdmin) {
        throw new Error('Only the contract admin can register hospitals.');
      }

      console.log('Registering hospital:', formData.name, formData.address);
      
      // Estimate gas first
      const gasEstimate = await contract.methods
        .registerHospital(formData.address, formData.name)
        .estimateGas({ from: account });
      
      console.log('Gas estimate:', gasEstimate);
      
      // Add 20% buffer to gas estimate
      const gasLimit = Math.floor(Number(gasEstimate) * 1.2);
      
      console.log('Gas limit:', gasLimit);
      
      // Register hospital on blockchain
      const result = await contract.methods
        .registerHospital(formData.address, formData.name)
        .send({ 
          from: account, 
          gas: gasLimit,
          gasPrice: '20000000000' // 20 gwei
        });

      setTxHash(result.transactionHash);
      setSuccess(true);
      setShowAddForm(false);
      
      // Reset form
      setFormData({ name: '', address: '' });
      
      // Update parent component
      if (onHospitalsUpdated) {
        onHospitalsUpdated();
      }

    } catch (error) {
      console.error('Error registering hospital:', error);
      
      // Handle specific error types
      if (error.code === 4001) {
        setError('Transaction was rejected by user. Please try again.');
      } else if (error.code === -32603) {
        setError('Internal JSON-RPC error. Please check your network connection.');
      } else if (error.message && error.message.includes('insufficient funds')) {
        setError('Insufficient funds for gas. Please add ETH to your account.');
      } else if (error.message && error.message.includes('gas')) {
        setError('Gas estimation failed. Please try again.');
      } else if (error.message && error.message.includes('Hospital already registered')) {
        setError('This hospital address is already registered.');
      } else if (error.message && error.message.includes('Only admin')) {
        setError('Only the contract admin can register hospitals.');
      } else {
        setError(error.message || 'Failed to register hospital. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const formatAddress = (address) => {
    if (!address) return '';
    return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
  };

  const getGanacheAccounts = async () => {
    if (!web3) return [];
    
    try {
      const accounts = await web3.eth.getAccounts();
      console.log(accounts)
      return accounts.slice(1, 10); // Get accounts 1-9 (skip admin account 0)
    } catch (error) {
      console.error('Error getting Ganache accounts:', error);
      return [];
    }
  };

  const fillWithGanacheAccount = async (index) => {
    const accounts = await getGanacheAccounts();
    if (accounts[index]) {
      setFormData({
        ...formData,
        address: accounts[index]
      });
    }
  };

  if (!isAdmin) {
    return (
      <div className="hospital-management">
        <div className="error-box">
          <AlertCircle size={24} />
          <div>
            <h3>Access Denied</h3>
            <p>Only the contract admin can manage hospitals. Please switch to the admin account in MetaMask.</p>
            <p><strong>Admin Account:</strong> The first account in your Ganache setup (Account 0)</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="hospital-management">
      <div className="info-box">
        <h3>🏥 Hospital Management</h3>
        <p>
          Register new hospitals in the healthcare consortium. Only the contract admin can add hospitals.
          Each hospital will be able to access patient records based on permissions.
        </p>
      </div>

      {/* Add Hospital Form */}
      <div className="card">
        <h2>
          <Plus size={24} />
          Add New Hospital
        </h2>

        {!showAddForm ? (
          <button 
            className="btn btn-primary"
            onClick={() => setShowAddForm(true)}
          >
            <Plus size={18} />
            Add Hospital
          </button>
        ) : (
          <form onSubmit={handleAddHospital}>
            <div className="form-group">
              <label>Hospital Name *</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter hospital name"
                required
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label>Hospital Address *</label>
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleChange}
                placeholder="0x..."
                required
                disabled={loading}
                className="address-input"
              />
              <small>Enter the Ethereum address for this hospital</small>
            </div>

            {/* Ganache Account Helper */}
            <div className="ganache-helper">
              <h4>Quick Select from Ganache Accounts:</h4>
              <div className="ganache-accounts">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((index) => (
                  <button
                    key={index}
                    type="button"
                    className="btn btn-secondary btn-small"
                    onClick={() => fillWithGanacheAccount(index - 1)}
                    disabled={loading}
                  >
                    Account {index}
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <div className="error-box">
                <AlertCircle size={20} />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="success-box">
                <CheckCircle size={20} />
                <div>
                  <strong>Hospital registered successfully!</strong>
                  <div className="tx-hash">
                    <strong>Transaction Hash:</strong><br />
                    {txHash}
                  </div>
                </div>
              </div>
            )}

            <div className="form-actions">
              <button 
                type="submit" 
                className="btn btn-success"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <div className="spinner-small"></div>
                    Registering Hospital...
                  </>
                ) : (
                  <>
                    <Plus size={18} />
                    Register Hospital
                  </>
                )}
              </button>
              
              <button 
                type="button" 
                className="btn btn-secondary"
                onClick={() => {
                  setShowAddForm(false);
                  setFormData({ name: '', address: '' });
                  setError('');
                  setSuccess(false);
                }}
                disabled={loading}
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Current Hospitals */}
      <div className="card">
        <h2>
          <Building2 size={24} />
          Registered Hospitals ({hospitals.length})
        </h2>

        {hospitals.length === 0 ? (
          <div className="info-box">
            <p>No hospitals registered yet. Add your first hospital above.</p>
          </div>
        ) : (
          <div className="hospitals-list">
            {hospitals.map((hospital, index) => (
              <div key={index} className="hospital-item">
                <div className="hospital-info">
                  <div className="hospital-header">
                    <Building2 size={20} />
                    <h3>{hospital.name}</h3>
                    <span className="badge badge-success">Active</span>
                  </div>
                  <div className="hospital-address">
                    <strong>Address:</strong>
                    <p className="address-text">{hospital.address}</p>
                    <p className="address-short">{formatAddress(hospital.address)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Instructions */}
      <div className="card">
        <h2>📋 Instructions</h2>
        <div className="instructions-grid">
          <div className="instruction-item">
            <h3>1. Get Hospital Address</h3>
            <p>Use Ganache to get a new account address, or use an existing Ethereum address.</p>
          </div>
          <div className="instruction-item">
            <h3>2. Enter Details</h3>
            <p>Fill in the hospital name and address in the form above.</p>
          </div>
          <div className="instruction-item">
            <h3>3. Register</h3>
            <p>Click "Register Hospital" and confirm the transaction in MetaMask.</p>
          </div>
          <div className="instruction-item">
            <h3>4. Verify</h3>
            <p>Check that the hospital appears in the list below after registration.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default HospitalManagement;

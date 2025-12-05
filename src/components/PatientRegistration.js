import React, { useState, useEffect } from 'react';
import { UserPlus, CheckCircle, AlertCircle } from 'lucide-react';
import './PatientRegistration.css';

function PatientRegistration({ web3, contract, account, onPatientRegistered }) {
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    bloodType: 'O+',
    uniqueId: ''
  });
  const [loading, setLoading] = useState(false);
  const [txHash, setTxHash] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);
  const [patientInfo, setPatientInfo] = useState(null);

  useEffect(() => {
    checkIfRegistered();
  }, [contract, account]);

  const checkIfRegistered = async () => {
    if (!contract || !account) return;

    try {
      const patient = await contract.methods.patients(account).call();
      if (patient.exists) {
        setIsRegistered(true);
        setPatientInfo(patient);
      }
    } catch (error) {
      console.error('Error checking registration:', error);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const checkUniqueId = async (uniqueId) => {
    try {
      if (!contract) return false;
      const isAvailable = await contract.methods.isUniqueIdAvailable(uniqueId).call();
      return isAvailable;
    } catch (error) {
      console.error('Error checking unique ID:', error);
      return false;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name || !formData.age || !formData.uniqueId) {
      setError('Please fill in all required fields');
      return;
    }

    // Validate unique ID format (12-digit Aadhaar number)
    const uniqueIdRegex = /^\d{12}$/;
    if (!uniqueIdRegex.test(formData.uniqueId)) {
      setError('Please enter a valid 12-digit unique ID');
      return;
    }

    // Check if unique ID is available
    const isIdAvailable = await checkUniqueId(formData.uniqueId);
    if (!isIdAvailable) {
      setError('This unique ID is already registered. Please use a different one.');
      return;
    }

    if (formData.age < 0 || formData.age > 150) {
      setError('Please enter a valid age');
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
      
      console.log('Starting patient registration...');
      console.log('Account:', account);
      console.log('Contract address:', contract.options.address);
      
      // Estimate gas first
      const gasEstimate = await contract.methods
        .registerPatient(formData.name, formData.age, formData.bloodType, formData.uniqueId)
        .estimateGas({ from: account });
      
      console.log('Gas estimate:', gasEstimate);
      
      // Add 20% buffer to gas estimate
      const gasLimit = Math.floor(Number(gasEstimate) * 1.2);
      
      console.log('Gas limit:', gasLimit);
      
      // Register patient on blockchain
      const result = await contract.methods
        .registerPatient(formData.name, formData.age, formData.bloodType, formData.uniqueId)
        .send({ 
          from: account, 
          gas: gasLimit,
          gasPrice: '20000000000' // 20 gwei
        });

      setTxHash(result.transactionHash);
      setSuccess(true);
      
      // Store patient in localStorage for demo purposes
      const storedPatients = JSON.parse(localStorage.getItem('registeredPatients') || '[]');
      storedPatients.push({
        address: account,
        name: formData.name,
        age: formData.age,
        bloodType: formData.bloodType,
        uniqueId: formData.uniqueId
      });
      localStorage.setItem('registeredPatients', JSON.stringify(storedPatients));

      // Reset form
      setFormData({ name: '', age: '', bloodType: 'O+' });
      
      // Update parent component
      if (onPatientRegistered) {
        onPatientRegistered();
      }

      // Check registration status
      setTimeout(() => {
        checkIfRegistered();
      }, 2000);

    } catch (error) {
      console.error('Error registering patient:', error);
      
      // Handle specific error types
      if (error.code === 4001) {
        setError('Transaction was rejected by user. Please try again.');
      } else if (error.code === -32603) {
        setError('Internal JSON-RPC error. Please check your network connection.');
      } else if (error.message && error.message.includes('insufficient funds')) {
        setError('Insufficient funds for gas. Please add ETH to your account.');
      } else if (error.message && error.message.includes('gas')) {
        setError('Gas estimation failed. Please try again.');
      } else {
        setError(error.message || 'Failed to register patient. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const formatAddress = (address) => {
    if (!address) return '';
    return `${address.substring(0, 10)}...${address.substring(address.length - 8)}`;
  };

  if (isRegistered && patientInfo) {
    return (
      <div className="patient-registration">
        <div className="success-box">
          <CheckCircle size={24} />
          <div>
            <h3>Patient Already Registered</h3>
            <p>This account is already registered as a patient in the system.</p>
          </div>
        </div>

        <div className="card">
          <h2>
            <UserPlus size={24} />
            Your Patient Information
          </h2>
          <div className="patient-info-grid">
            <div className="info-item">
              <label>Name:</label>
              <p>{patientInfo.name}</p>
            </div>
            <div className="info-item">
              <label>Age:</label>
              <p>{patientInfo.age.toString()} years</p>
            </div>
            <div className="info-item">
              <label>Blood Type:</label>
              <p>{patientInfo.bloodType}</p>
            </div>
            <div className="info-item">
              <label>Status:</label>
              <p>
                <span className={patientInfo.isConscious ? 'badge badge-success' : 'badge-danger'}>
                  {patientInfo.isConscious ? 'Conscious' : 'Unconscious'}
                </span>
              </p>
            </div>
            <div className="info-item">
              <label>Unique ID:</label>
              <p>{patientInfo.uniqueId || 'N/A'}</p>
            </div>
            <div className="info-item full-width">
              <label>Patient Address:</label>
              <p className="address-text">{account}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="patient-registration">
      <div className="info-box">
        <h3>📋 Patient Registration</h3>
        <p>
          Register as a patient in the DecentralHealth system. Your information will be stored on the blockchain
          with cryptographic security. This transaction will require MetaMask confirmation.
        </p>
      </div>

      <div className="card">
        <h2>
          <UserPlus size={24} />
          Register New Patient
        </h2>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Full Name *</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter patient's full name"
              required
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label>Age *</label>
            <input
              type="number"
              name="age"
              value={formData.age}
              onChange={handleChange}
              placeholder="Enter age"
              min="0"
              max="150"
              required
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label>Blood Type *</label>
            <select
              name="bloodType"
              value={formData.bloodType}
              onChange={handleChange}
              required
              disabled={loading}
            >
              <option value="A+">A+</option>
              <option value="A-">A-</option>
              <option value="B+">B+</option>
              <option value="B-">B-</option>
              <option value="AB+">AB+</option>
              <option value="AB-">AB-</option>
              <option value="O+">O+</option>
              <option value="O-">O-</option>
            </select>
          </div>

          <div className="form-group">
            <label>Unique ID*</label>
            <input
              type="text"
              name="uniqueId"
              value={formData.uniqueId}
              onChange={handleChange}
              placeholder="Enter 12-digit unique ID"
              maxLength="12"
              pattern="\d{12}"
              title="Please enter a 12-digit number"
              required
              disabled={loading}
            />
            {/* <small className="form-text text-muted">12-digit unique identification number</small> */}
          </div>

          <div className="form-group">
            <label>Wallet Address (Current Account)</label>
            <input
              type="text"
              value={account}
              disabled
              className="address-input"
            />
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
                <strong>Patient registered successfully!</strong>
                <div className="tx-hash">
                  <strong>Transaction Hash:</strong><br />
                  {txHash}
                </div>
              </div>
            </div>
          )}

          <button 
            type="submit" 
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? (
              <>
                <div className="spinner-small"></div>
                Processing Transaction...
              </>
            ) : (
              <>
                <UserPlus size={18} />
                Register Patient
              </>
            )}
          </button>
        </form>

        {loading && (
          <div className="info-box" style={{ marginTop: '20px' }}>
            <p>
              ⏳ Please confirm the transaction in MetaMask. 
              This will register your patient information on the blockchain.
            </p>
          </div>
        )}
      </div>

      {/* Demo Instructions */}
      <div className="card">
        <h2>Demo Instructions</h2>
        <div className="demo-steps">
          <div className="demo-step">
            <div className="step-number">1</div>
            <div className="step-content">
              <h3>Fill Patient Information</h3>
              <p>Enter the patient's name, age, and blood type in the form above.</p>
            </div>
          </div>
          <div className="demo-step">
            <div className="step-number">2</div>
            <div className="step-content">
              <h3>Submit Registration</h3>
              <p>Click "Register Patient" to initiate the blockchain transaction.</p>
            </div>
          </div>
          <div className="demo-step">
            <div className="step-number">3</div>
            <div className="step-content">
              <h3>Confirm in MetaMask</h3>
              <p>MetaMask will popup asking you to confirm the transaction with gas fees.</p>
            </div>
          </div>
          <div className="demo-step">
            <div className="step-number">4</div>
            <div className="step-content">
              <h3>View Transaction Hash</h3>
              <p>Once confirmed, you'll see the transaction hash proving the registration on blockchain.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PatientRegistration;

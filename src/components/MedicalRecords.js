import React, { useState, useEffect } from 'react';
import { FileText, Plus, Search, CheckCircle, AlertCircle } from 'lucide-react';
import './MedicalRecords.css';

function MedicalRecords({ web3, contract, account, hospitals, patients }) {
  const [selectedPatient, setSelectedPatient] = useState('');
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    recordType: 'Consultation',
    diagnosis: '',
    treatment: '',
    notes: ''
  });
  const [txHash, setTxHash] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (selectedPatient && contract) {
      loadPatientRecords();
    }
  }, [selectedPatient, contract]);

  const loadPatientRecords = async () => {
    setLoading(true);
    try {
      // const recordCount = await contract.methods.getPatientRecordCount(selectedPatient).call();
      // Here we are using Number() because of the result of the function is a big int, results in type error
      const recordCount = Number(await contract.methods.getPatientRecordCount(selectedPatient).call());
      const loadedRecords = [];

      for (let i = 0; i < recordCount; i++) {
        const record = await contract.methods.getPatientRecord(selectedPatient, i).call();
        
        // Get record data from localStorage (simulating IPFS)
        const recordData = JSON.parse(localStorage.getItem(record[0]) || '{}');
        
        loadedRecords.push({
          hash: record[0],
          type: record[1],
          // here record[2] is a string is a bigint ig so that is why Number() conversion is necessary
          timestamp: new Date(Number(record[2]) * 1000).toLocaleString(),
          addedBy: record[3],
          isEmergency: record[4],
          data: recordData
        });
      }

      setRecords(loadedRecords);
    } catch (error) {
      console.error('Error loading records:', error);
      setError('Failed to load medical records');
    } finally {
      setLoading(false);
    }
  };

  const generateHash = (data) => {
    // Simple hash generation for demo (in production, use proper hashing)
    return web3.utils.sha3(JSON.stringify(data) + Date.now());
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleAddRecord = async (e) => {
    e.preventDefault();
    
    if (!selectedPatient) {
      setError('Please select a patient');
      return;
    }

    if (!formData.diagnosis || !formData.treatment) {
      setError('Please fill in all required fields');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess(false);
    setTxHash('');

    try {
      // Create record data
      const recordData = {
        type: formData.recordType,
        diagnosis: formData.diagnosis,
        treatment: formData.treatment,
        notes: formData.notes,
        timestamp: new Date().toISOString()
      };

      // Generate hash
      const recordHash = generateHash(recordData);

      // Store actual data in localStorage (simulating IPFS)
      localStorage.setItem(recordHash, JSON.stringify(recordData));

      // Estimate gas first
      const gasEstimate = await contract.methods
        .addMedicalRecord(selectedPatient, recordHash, formData.recordType)
        .estimateGas({ from: account });
      
      // Add 20% buffer to gas estimate
      // const gasLimit = Math.floor(gasEstimate * 1.2);
      const gasEstimateNum = parseInt(gasEstimate.toString(),10);
      const gasLimit = Math.floor(gasEstimateNum * 1.5);

      // Store hash and metadata on blockchain
      const result = await contract.methods
        .addMedicalRecord(selectedPatient, recordHash, formData.recordType)
        .send({ 
          from: account, 
          gas: gasLimit.toString(),
          // gasPrice: '20000000000' // 20 gwei
          gasPrice: web3.utils.toWei('20','gwei')
        });

      setTxHash(result.transactionHash);
      setSuccess(true);
      setShowAddForm(false);
      
      // Reset form
      setFormData({
        recordType: 'Consultation',
        diagnosis: '',
        treatment: '',
        notes: ''
      });

      console.log('Selected patient:', selectedPatient);
      console.log('Record hash length:', recordHash.length);
      console.log('Record type:', formData.recordType);
      console.log('Account:', account);

      // Reload records
      setTimeout(() => {
        loadPatientRecords();
      }, 2000);

    } catch (error) {
      console.error('Error adding record:', error);
      console.error('Full error object:', JSON.stringify(error, Object.getOwnPropertyNames(error)));
      
      // Handle specific error types
      if (error.code === 4001) {
        setError('Transaction was rejected by user. Please try again.');
      } else if (error.code === -32603) {
        setError('Internal JSON-RPC error. Please check your network connection.');
      } else if (error.message && error.message.includes('insufficient funds')) {
        setError('Insufficient funds for gas. Please add ETH to your account.');
      } else if (error.message && error.message.includes('gas')) {
        setError('Gas estimation failed. Please try again.');
      } else if (error.message && error.message.includes('No permission')) {
        setError('You do not have permission to add records for this patient.');
      } else {
        setError(error.message || 'Failed to add medical record. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const formatAddress = (address) => {
    if (!address) return '';
    return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
  };

  const getHospitalName = (address) => {
    const hospital = hospitals.find(h => h.address.toLowerCase() === address.toLowerCase());
    return hospital ? hospital.name : formatAddress(address);
  };

  return (
    <div className="medical-records">
      <div className="info-box">
        <h3>📄 Medical Records Management</h3>
        <p>
          Add and view medical records for patients. Record hashes are stored on blockchain while 
          actual medical data is stored off-chain (simulated with localStorage, representing IPFS in production).
        </p>
      </div>

      {/* Patient Selection */}
      <div className="card">
        <h2>
          <Search size={24} />
          Select Patient
        </h2>
        <div className="form-group">
          <label>Patient Address</label>
          <select
            value={selectedPatient}
            onChange={(e) => setSelectedPatient(e.target.value)}
            className="patient-select"
          >
            <option value="">-- Select a patient --</option>
            {patients.map((patient, index) => (
              <option key={index} value={patient.address}>
                {patient.name} ({formatAddress(patient.address)})
              </option>
            ))}
          </select>
        </div>

        {selectedPatient && (
          <button 
            className="btn btn-primary"
            onClick={() => setShowAddForm(!showAddForm)}
            disabled={loading}
          >
            <Plus size={18} />
            {showAddForm ? 'Cancel' : 'Add New Record'}
          </button>
        )}
      </div>

      {/* Add Record Form */}
      {showAddForm && selectedPatient && (
        <div className="card">
          <h2>
            <Plus size={24} />
            Add Medical Record
          </h2>

          <form onSubmit={handleAddRecord}>
            <div className="form-group">
              <label>Record Type *</label>
              <select
                name="recordType"
                value={formData.recordType}
                onChange={handleChange}
                required
                disabled={loading}
              >
                <option value="Consultation">Consultation</option>
                <option value="Lab Test">Lab Test</option>
                <option value="Prescription">Prescription</option>
                <option value="Surgery">Surgery</option>
                <option value="Vaccination">Vaccination</option>
                <option value="Emergency">Emergency</option>
                <option value="Follow-up">Follow-up</option>
              </select>
            </div>

            <div className="form-group">
              <label>Diagnosis *</label>
              <textarea
                name="diagnosis"
                value={formData.diagnosis}
                onChange={handleChange}
                placeholder="Enter diagnosis details"
                required
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label>Treatment *</label>
              <textarea
                name="treatment"
                value={formData.treatment}
                onChange={handleChange}
                placeholder="Enter treatment details"
                required
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label>Additional Notes</label>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                placeholder="Enter any additional notes"
                disabled={loading}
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
                  <strong>Medical record added successfully!</strong>
                  <div className="tx-hash">
                    <strong>Transaction Hash:</strong><br />
                    {txHash}
                  </div>
                </div>
              </div>
            )}

            <button 
              type="submit" 
              className="btn btn-success"
              disabled={loading}
            >
              {loading ? (
                <>
                  <div className="spinner-small"></div>
                  Processing...
                </>
              ) : (
                <>
                  <Plus size={18} />
                  Add Record to Blockchain
                </>
              )}
            </button>
          </form>
        </div>
      )}

      {/* Records List */}
      {selectedPatient && (
        <div className="card">
          <h2>
            <FileText size={24} />
            Medical Records
          </h2>

          {loading && !showAddForm && (
            <div className="loading-text">
              <div className="spinner"></div>
              Loading medical records...
            </div>
          )}

          {!loading && records.length === 0 && (
            <div className="info-box">
              <p>No medical records found for this patient.</p>
            </div>
          )}

          {!loading && records.length > 0 && (
            <div className="records-list">
              {records.map((record, index) => (
                <div key={index} className="record-card">
                  <div className="record-header">
                    <div>
                      <h3>{record.type}</h3>
                      <span className={record.isEmergency ? 'badge badge-danger' : 'badge badge-info'}>
                        {record.isEmergency ? 'Emergency' : 'Normal'}
                      </span>
                    </div>
                    <div className="record-meta">
                      <p>{record.timestamp}</p>
                      <p>By: {getHospitalName(record.addedBy)}</p>
                    </div>
                  </div>

                  {record.data && Object.keys(record.data).length > 0 && (
                    <div className="record-details">
                      {record.data.diagnosis && (
                        <div className="detail-item">
                          <strong>Diagnosis:</strong>
                          <p>{record.data.diagnosis}</p>
                        </div>
                      )}
                      {record.data.treatment && (
                        <div className="detail-item">
                          <strong>Treatment:</strong>
                          <p>{record.data.treatment}</p>
                        </div>
                      )}
                      {record.data.notes && (
                        <div className="detail-item">
                          <strong>Notes:</strong>
                          <p>{record.data.notes}</p>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="record-footer">
                    <div className="record-hash">
                      <strong>Record Hash (On Blockchain):</strong>
                      <p>{record.hash}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Privacy Notice */}
      <div className="card">
        <h2>🔐 Privacy & Security</h2>
        <div className="privacy-grid">
          <div className="privacy-item">
            <h3>On-Chain Data</h3>
            <p>Only record hashes, metadata, and access logs are stored on the blockchain.</p>
          </div>
          <div className="privacy-item">
            <h3>Off-Chain Data</h3>
            <p>Actual medical records are stored off-chain (IPFS in production, localStorage in demo).</p>
          </div>
          <div className="privacy-item">
            <h3>Cryptographic Security</h3>
            <p>Records are hashed using SHA-3 ensuring data integrity and immutability.</p>
          </div>
          <div className="privacy-item">
            <h3>Access Control</h3>
            <p>Smart contracts enforce permission-based access to medical records.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MedicalRecords;

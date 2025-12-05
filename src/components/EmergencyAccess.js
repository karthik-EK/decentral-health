import React, { useState, useEffect } from 'react';
import { AlertTriangle, Activity, CheckCircle, AlertCircle } from 'lucide-react';
import './EmergencyAccess.css';

function EmergencyAccess({ web3, contract, account, hospitals, patients }) {
  const [selectedPatient, setSelectedPatient] = useState('');
  const [patientInfo, setPatientInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [txHash, setTxHash] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [accessLevel, setAccessLevel] = useState('None');

  useEffect(() => {
    if (selectedPatient && contract) {
      loadPatientInfo();
      checkAccessLevel();
    }
  }, [selectedPatient, contract]);

  const loadPatientInfo = async () => {
    try {
      const info = await contract.methods.getPatientInfo(selectedPatient).call();
      const registrationTimestamp = Number(info[4]);
      setPatientInfo({
        name: info[0],
        age: info[1],
        bloodType: info[2],
        isConscious: info[3],
        registrationTime: new Date(registrationTimestamp * 1000).toLocaleString()
      });
    } catch (error) {
      console.error('Error loading patient info:', error);
    }
  };

  const checkAccessLevel = async () => {
    try {
      const level = await contract.methods.getAccessLevel(account, selectedPatient).call();
      const levels = ['None', 'Basic', 'Full'];
      setAccessLevel(levels[level]);
    } catch (error) {
      console.error('Error checking access level:', error);
    }
  };

  const handleConsciousnessToggle = async (isConscious) => {
    setLoading(true);
    setError('');
    setSuccess(false);
    setTxHash('');

    try {
      const result = await contract.methods
        .setConsciousness(selectedPatient, isConscious)
        .send({ from: account, gas: 3000000 });

      setTxHash(result.transactionHash);
      setSuccess(true);

      // Reload patient info
      setTimeout(() => {
        loadPatientInfo();
        checkAccessLevel();
      }, 2000);

    } catch (error) {
      console.error('Error updating consciousness:', error);
      setError(error.message || 'Failed to update patient status');
    } finally {
      setLoading(false);
    }
  };

  const formatAddress = (address) => {
    if (!address) return '';
    return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
  };

  const isHospital = hospitals.some(h => h.address.toLowerCase() === account.toLowerCase());

  return (
    <div className="emergency-access">
      <div className="warning-box">
        <AlertTriangle size={24} />
        <div>
          <h3>⚠️ Emergency Access System</h3>
          <p>
            This system demonstrates automatic permission changes during medical emergencies. 
            When a patient is marked as unconscious, all hospitals automatically gain full access to their records.
          </p>
        </div>
      </div>

      {!isHospital && (
        <div className="error-box">
          <AlertCircle size={24} />
          <div>
            <strong>Access Denied</strong>
            <p>Only registered hospitals can modify patient consciousness status. Please switch to a hospital account in MetaMask.</p>
          </div>
        </div>
      )}

      {/* Patient Selection */}
      <div className="card">
        <h2>
          <Activity size={24} />
          Select Patient
        </h2>
        <div className="form-group">
          <label>Patient Address</label>
          <select
            value={selectedPatient}
            onChange={(e) => setSelectedPatient(e.target.value)}
            className="patient-select"
            disabled={!isHospital}
          >
            <option value="">-- Select a patient --</option>
            {patients.map((patient, index) => (
              <option key={index} value={patient.address}>
                {patient.name} ({formatAddress(patient.address)})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Patient Status */}
      {selectedPatient && patientInfo && (
        <>
          <div className="card">
            <h2>Patient Status</h2>
            <div className="status-grid">
              <div className="status-item">
                <label>Name:</label>
                <p>{patientInfo.name}</p>
              </div>
              <div className="status-item">
                <label>Age:</label>
                <p>{patientInfo.age.toString()} years</p>
              </div>
              <div className="status-item">
                <label>Blood Type:</label>
                <p>{patientInfo.bloodType}</p>
              </div>
              <div className="status-item">
                <label>Current Status:</label>
                <p>
                  <span className={patientInfo.isConscious ? 'badge badge-success' : 'badge badge-danger'}>
                    {patientInfo.isConscious ? '✓ Conscious' : '⚠ Unconscious'}
                  </span>
                </p>
              </div>
              <div className="status-item">
                <label>Your Access Level:</label>
                <p>
                  <span className={`badge ${accessLevel === 'Full' ? 'badge-success' : accessLevel === 'Basic' ? 'badge-warning' : 'badge-danger'}`}>
                    {accessLevel}
                  </span>
                </p>
              </div>
            </div>
          </div>

          {/* Emergency Controls */}
          {isHospital && (
            <div className="card">
              <h2>
                <AlertTriangle size={24} />
                Emergency Controls
              </h2>

              <div className="emergency-controls">
                <div className="control-section">
                  <h3>Simulate Emergency Scenario</h3>
                  <p>
                    Toggle the patient's consciousness status to demonstrate automatic permission changes.
                  </p>
                  
                  <div className="button-group">
                    <button
                      className="btn btn-danger"
                      onClick={() => handleConsciousnessToggle(false)}
                      disabled={loading || !patientInfo.isConscious}
                    >
                      <AlertTriangle size={18} />
                      Mark as Unconscious (Emergency)
                    </button>
                    
                    <button
                      className="btn btn-success"
                      onClick={() => handleConsciousnessToggle(true)}
                      disabled={loading || patientInfo.isConscious}
                    >
                      <CheckCircle size={18} />
                      Mark as Conscious (Recovered)
                    </button>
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
                      <strong>Patient status updated successfully!</strong>
                      <div className="tx-hash">
                        <strong>Transaction Hash:</strong><br />
                        {txHash}
                      </div>
                    </div>
                  </div>
                )}

                {loading && (
                  <div className="info-box">
                    <div className="spinner-small"></div>
                    <p>Updating patient status on blockchain...</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Access Level Explanation */}
          <div className="card">
            <h2>Access Level Explanation</h2>
            <div className="access-levels">
              <div className="access-level-card none">
                <h3>None</h3>
                <p>No access to patient records. Hospital has not been granted permission.</p>
              </div>
              <div className="access-level-card basic">
                <h3>Basic</h3>
                <p>Access to basic patient information only. Requires explicit patient permission.</p>
              </div>
              <div className="access-level-card full">
                <h3>Full (Emergency)</h3>
                <p>Complete access to all medical records. Automatically granted when patient is unconscious.</p>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Demo Scenario */}
      <div className="card">
        <h2>Demo Scenario: Emergency Access</h2>
        <div className="demo-scenario">
          <div className="scenario-step">
            <div className="scenario-number">1</div>
            <div className="scenario-content">
              <h3>Normal State</h3>
              <p>Patient is conscious. Hospitals only have access if explicitly granted permission by the patient.</p>
              <span className="badge badge-success">Conscious</span>
              <span className="badge badge-warning">Limited Access</span>
            </div>
          </div>

          <div className="scenario-arrow">↓</div>

          <div className="scenario-step emergency">
            <div className="scenario-number">2</div>
            <div className="scenario-content">
              <h3>Emergency Triggered</h3>
              <p>Patient arrives unconscious. Hospital marks patient as unconscious in the system.</p>
              <span className="badge badge-danger">Unconscious</span>
              <span className="badge badge-warning">Emergency Activated</span>
            </div>
          </div>

          <div className="scenario-arrow">↓</div>

          <div className="scenario-step">
            <div className="scenario-number">3</div>
            <div className="scenario-content">
              <h3>Automatic Access Grant</h3>
              <p>Smart contract automatically grants ALL hospitals full access to patient's medical history.</p>
              <span className="badge badge-danger">Unconscious</span>
              <span className="badge badge-success">Full Access Granted</span>
            </div>
          </div>

          <div className="scenario-arrow">↓</div>

          <div className="scenario-step">
            <div className="scenario-number">4</div>
            <div className="scenario-content">
              <h3>Treatment & Recovery</h3>
              <p>Hospitals can view complete medical history and provide appropriate emergency treatment.</p>
              <span className="badge badge-info">Treatment in Progress</span>
            </div>
          </div>

          <div className="scenario-arrow">↓</div>

          <div className="scenario-step">
            <div className="scenario-number">5</div>
            <div className="scenario-content">
              <h3>Recovery</h3>
              <p>Patient regains consciousness. Access automatically reverts to normal permission-based system.</p>
              <span className="badge badge-success">Conscious</span>
              <span className="badge badge-warning">Normal Access Restored</span>
            </div>
          </div>
        </div>
      </div>

      {/* Audit Trail Note */}
      <div className="info-box">
        <h3>📋 Audit Trail</h3>
        <p>
          All emergency access events are permanently logged on the blockchain with timestamps and hospital identification.
          Check the Audit Trail tab to see all access logs.
        </p>
      </div>
    </div>
  );
}

export default EmergencyAccess;

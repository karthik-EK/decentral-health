import React, { useState, useEffect } from 'react';
import { Shield, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import './PermissionManagement.css';

function PermissionManagement({ web3, contract, account, hospitals, patients }) {
  const [permissions, setPermissions] = useState({});
  const [loading, setLoading] = useState(false);
  const [txHash, setTxHash] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [isPatient, setIsPatient] = useState(false);

  useEffect(() => {
    checkUserRole();
    if (contract) {
      loadPermissions();
    }
  }, [contract, account]);

  const checkUserRole = async () => {
    if (!contract || !account) return;
    
    try {
      const patient = await contract.methods.patients(account).call();
      setIsPatient(patient.exists);
    } catch (error) {
      console.error('Error checking user role:', error);
    }
  };

  const loadPermissions = async () => {
    if (!isPatient) return;

    const permissionMap = {};
    
    for (const hospital of hospitals) {
      try {
        const level = await contract.methods.getAccessLevel(hospital.address, account).call();
        const levels = ['None', 'Basic', 'Full'];
        permissionMap[hospital.address] = levels[level];
      } catch (error) {
        console.error('Error loading permission:', error);
        permissionMap[hospital.address] = 'None';
      }
    }
    
    setPermissions(permissionMap);
  };

  const handleGrantPermission = async (hospitalAddress, level) => {
    setLoading(true);
    setError('');
    setSuccess(false);
    setTxHash('');

    try {
      const levelMap = { 'None': 0, 'Basic': 1, 'Full': 2 };
      
      const result = await contract.methods
        .grantPermission(hospitalAddress, levelMap[level])
        .send({ from: account, gas: 3000000 });

      setTxHash(result.transactionHash);
      setSuccess(true);

      // Reload permissions
      setTimeout(() => {
        loadPermissions();
      }, 2000);

    } catch (error) {
      console.error('Error granting permission:', error);
      setError(error.message || 'Failed to grant permission');
    } finally {
      setLoading(false);
    }
  };

  const handleRevokePermission = async (hospitalAddress) => {
    setLoading(true);
    setError('');
    setSuccess(false);
    setTxHash('');

    try {
      const result = await contract.methods
        .revokePermission(hospitalAddress)
        .send({ from: account, gas: 3000000 });

      setTxHash(result.transactionHash);
      setSuccess(true);

      // Reload permissions
      setTimeout(() => {
        loadPermissions();
      }, 2000);

    } catch (error) {
      console.error('Error revoking permission:', error);
      setError(error.message || 'Failed to revoke permission');
    } finally {
      setLoading(false);
    }
  };

  const formatAddress = (address) => {
    if (!address) return '';
    return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
  };

  const getPermissionBadgeClass = (level) => {
    switch (level) {
      case 'Full':
        return 'badge-success';
      case 'Basic':
        return 'badge-warning';
      default:
        return 'badge-danger';
    }
  };

  if (!isPatient) {
    return (
      <div className="permission-management">
        <div className="error-box">
          <AlertCircle size={24} />
          <div>
            <strong>Patient Account Required</strong>
            <p>Only registered patients can manage permissions. Please switch to a patient account or register as a patient first.</p>
          </div>
        </div>

        <div className="card">
          <h2>About Permission Management</h2>
          <p>
            The permission management system allows patients to control which hospitals can access their medical records.
            Patients can grant different levels of access (Basic or Full) to different hospitals and revoke access at any time.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="permission-management">
      <div className="info-box">
        <h3>🔐 Permission Management</h3>
        <p>
          Control which hospitals can access your medical records. You can grant Basic or Full access to hospitals
          and revoke permissions at any time. All permission changes are recorded on the blockchain.
        </p>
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
            <strong>Permission updated successfully!</strong>
            <div className="tx-hash">
              <strong>Transaction Hash:</strong><br />
              {txHash}
            </div>
          </div>
        </div>
      )}

      {/* Permission Matrix */}
      <div className="card">
        <h2>
          <Shield size={24} />
          Hospital Access Permissions
        </h2>

        <div className="permission-matrix">
          {hospitals.map((hospital, index) => (
            <div key={index} className="permission-row">
              <div className="hospital-info">
                <h3>{hospital.name}</h3>
                <p>{formatAddress(hospital.address)}</p>
              </div>

              <div className="permission-status">
                <span className={`badge ${getPermissionBadgeClass(permissions[hospital.address] || 'None')}`}>
                  {permissions[hospital.address] || 'None'}
                </span>
              </div>

              <div className="permission-actions">
                <select
                  className="permission-select"
                  onChange={(e) => {
                    if (e.target.value === 'None') {
                      handleRevokePermission(hospital.address);
                    } else {
                      handleGrantPermission(hospital.address, e.target.value);
                    }
                    e.target.value = '';
                  }}
                  disabled={loading}
                >
                  <option value="">Change Access...</option>
                  <option value="Basic">Grant Basic Access</option>
                  <option value="Full">Grant Full Access</option>
                  <option value="None">Revoke Access</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Access Level Descriptions */}
      <div className="card">
        <h2>Access Level Descriptions</h2>
        <div className="access-descriptions">
          <div className="access-desc-card none">
            <div className="access-icon">
              <XCircle size={32} />
            </div>
            <h3>None</h3>
            <p>Hospital has no access to your medical records. They cannot view any of your information.</p>
            <ul>
              <li>No access to basic information</li>
              <li>No access to medical records</li>
              <li>Cannot add new records</li>
            </ul>
          </div>

          <div className="access-desc-card basic">
            <div className="access-icon">
              <Shield size={32} />
            </div>
            <h3>Basic</h3>
            <p>Hospital can view basic patient information but not detailed medical records.</p>
            <ul>
              <li>Access to name, age, blood type</li>
              <li>Limited medical history</li>
              <li>Can add new records</li>
            </ul>
          </div>

          <div className="access-desc-card full">
            <div className="access-icon">
              <CheckCircle size={32} />
            </div>
            <h3>Full</h3>
            <p>Hospital has complete access to all your medical records and history.</p>
            <ul>
              <li>Full access to all information</li>
              <li>Complete medical history</li>
              <li>Can add and view all records</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Permission Management Tips */}
      <div className="card">
        <h2>Permission Management Best Practices</h2>
        <div className="tips-grid">
          <div className="tip-card">
            <h3>🏥 Primary Care</h3>
            <p>Grant Full access to your primary care hospital for comprehensive treatment.</p>
          </div>
          <div className="tip-card">
            <h3>🚑 Emergency Services</h3>
            <p>Consider granting Basic access to emergency clinics for faster emergency response.</p>
          </div>
          <div className="tip-card">
            <h3>🔄 Regular Review</h3>
            <p>Periodically review and update permissions based on your current healthcare needs.</p>
          </div>
          <div className="tip-card">
            <h3>🔒 Privacy First</h3>
            <p>Only grant access to hospitals you trust and actively use for medical care.</p>
          </div>
          <div className="tip-card">
            <h3>⚡ Quick Revocation</h3>
            <p>You can revoke access instantly at any time if you change hospitals or preferences.</p>
          </div>
          <div className="tip-card">
            <h3>📋 Audit Trail</h3>
            <p>All permission changes are logged on blockchain for your security and transparency.</p>
          </div>
        </div>
      </div>

      {/* Emergency Access Note */}
      <div className="warning-box">
        <AlertCircle size={24} />
        <div>
          <h3>Emergency Access Override</h3>
          <p>
            In medical emergencies when you're unconscious, ALL hospitals automatically receive Full access
            to your records regardless of these permissions. This ensures you receive proper emergency care.
            Normal permissions are restored when you regain consciousness.
          </p>
        </div>
      </div>
    </div>
  );
}

export default PermissionManagement;

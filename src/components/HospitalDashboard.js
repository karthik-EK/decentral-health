import React, { useState, useEffect } from "react";
import { Building2, Activity, Users, FileText, TrendingUp } from "lucide-react";
import "./HospitalDashboard.css";

function HospitalDashboard({ web3, contract, hospitals, account }) {
  const [stats, setStats] = useState({
    totalHospitals: 0,
    totalPatients: 0,
    totalRecords: 0,
    totalAccessLogs: 0,
  });
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (contract) {
      loadDashboardData();
      loadRecentEvents();
    }
  }, [contract]);

  const loadDashboardData = async () => {
    try {
      const hospitalCount = await contract.methods.hospitalCount().call();
      const patientCount = await contract.methods.patientCount().call();
      const accessLogCount = await contract.methods.accessLogCount().call();

      setStats({
        totalHospitals: hospitalCount,
        totalPatients: patientCount,
        totalRecords: 0, // This would need to be calculated
        totalAccessLogs: accessLogCount,
      });

      setLoading(false);
    } catch (error) {
      console.error("Error loading dashboard data:", error);
      setLoading(false);
    }
  };

  const loadRecentEvents = async () => {
    if (!contract) return;
    
    try {
      // Get recent events from the last 10 blocks
      const currentBlock = await web3.eth.getBlockNumber();
      const fromBlock = Math.max(0, Number(currentBlock) - 10);
      
      const events = await contract.getPastEvents('allEvents', {
        fromBlock: fromBlock,
        toBlock: 'latest'
      });
      
      // Process events and add to recent transactions
      events.forEach(event => {
        addTransaction(event);
      });
    } catch (error) {
      console.error('Error loading recent events:', error);
    }
  };

  const addTransaction = (event) => {
    const transaction = {
      id: event.id,
      type: event.event,
      blockNumber: event.blockNumber,
      transactionHash: event.transactionHash,
      timestamp: new Date().toLocaleString(),
      data: event.returnValues,
    };

    setRecentTransactions((prev) => [transaction, ...prev].slice(0, 10));
  };

  const formatAddress = (address) => {
    if (!address) return "";
    return `${address.substring(0, 6)}...${address.substring(
      address.length - 4
    )}`;
  };

  const getEventIcon = (eventType) => {
    switch (eventType) {
      case "PatientRegistered":
        return "👤";
      case "HospitalRegistered":
        return "🏥";
      case "MedicalRecordAdded":
        return "📄";
      case "PermissionGranted":
        return "✅";
      case "PermissionRevoked":
        return "❌";
      case "EmergencyAccessTriggered":
        return "🚨";
      case "ConsciousnessChanged":
        return "💊";
      default:
        return "📋";
    }
  };

  if (loading) {
    return (
      <div className="card">
        <div className="spinner"></div>
        <p className="loading-text">Loading hospital network...</p>
      </div>
    );
  }

  return (
    <div className="hospital-dashboard">
      <div className="info-box">
        <h3>🏥 Healthcare Consortium Network</h3>
        <p>
          This dashboard displays the connected hospitals in the blockchain
          consortium. All transactions are recorded on the blockchain, providing
          transparency and immutability.
        </p>
      </div>

      {/* Statistics Cards */}
      <div className="grid-4">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: "#dbeafe" }}>
            <Building2 size={24} color="#3b82f6" />
          </div>
          <div className="stat-info">
            <h3>{stats.totalHospitals}</h3>
            <p>Connected Hospitals</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: "#d1fae5" }}>
            <Users size={24} color="#10b981" />
          </div>
          <div className="stat-info">
            <h3>{stats.totalPatients}</h3>
            <p>Registered Patients</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: "#fef3c7" }}>
            <FileText size={24} color="#f59e0b" />
          </div>
          <div className="stat-info">
            <h3>{stats.totalAccessLogs}</h3>
            <p>Access Logs</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: "#e0e7ff" }}>
            <TrendingUp size={24} color="#667eea" />
          </div>
          <div className="stat-info">
            <h3>Active</h3>
            <p>Network Status</p>
          </div>
        </div>
      </div>

      {/* Hospital Network */}
      <div className="card">
        <h2>
          <Building2 size={24} />
          Hospital Consortium Members
        </h2>
        <div className="grid-2">
          {hospitals.map((hospital, index) => (
            <div key={index} className="hospital-card">
              <div className="hospital-header">
                <div className="hospital-icon">
                  <Building2 size={20} />
                </div>
                <div>
                  <h3>{hospital.name}</h3>
                  <span className="badge badge-success">Active</span>
                </div>
              </div>
              <div className="hospital-details">
                <p>
                  <strong>Address:</strong>
                </p>
                <p className="address-text">{hospital.address}</p>
                <p className="address-short">
                  {formatAddress(hospital.address)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Blockchain Transactions */}
      <div className="card">
        <h2>
          <Activity size={24} />
          Real-Time Blockchain Transactions
        </h2>
        {recentTransactions.length === 0 ? (
          <div className="info-box">
            <p>
              No recent transactions. Perform actions to see blockchain activity
              here.
            </p>
          </div>
        ) : (
          <div className="transactions-list">
            {recentTransactions.map((tx, index) => (
              <div key={index} className="transaction-item">
                <div className="tx-icon">{getEventIcon(tx.type)}</div>
                <div className="tx-details">
                  <div className="tx-header">
                    <span className="tx-type">{tx.type}</span>
                    <span className="tx-time">{tx.timestamp}</span>
                  </div>
                  <div className="tx-hash">
                    <strong>TX Hash:</strong>{" "}
                    {formatAddress(tx.transactionHash)}
                  </div>
                  <div className="tx-block">
                    <strong>Block:</strong> #{tx.blockNumber}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Blockchain Benefits */}
      <div className="card">
        <h2>Why Blockchain for Healthcare?</h2>
        <div className="grid-3">
          <div className="benefit-card">
            <h3>🔒 Security</h3>
            <p>
              Cryptographic security ensures data integrity and prevents
              unauthorized access.
            </p>
          </div>
          <div className="benefit-card">
            <h3>🔗 Immutability</h3>
            <p>
              Once recorded, medical records cannot be altered, ensuring audit
              trail integrity.
            </p>
          </div>
          <div className="benefit-card">
            <h3>🌐 Decentralization</h3>
            <p>
              No single point of failure. Data is distributed across the
              network.
            </p>
          </div>
          <div className="benefit-card">
            <h3>👁️ Transparency</h3>
            <p>
              All transactions are visible and verifiable by authorized parties.
            </p>
          </div>
          <div className="benefit-card">
            <h3>⚡ Efficiency</h3>
            <p>Automated smart contracts reduce administrative overhead.</p>
          </div>
          <div className="benefit-card">
            <h3>🔐 Privacy</h3>
            <p>
              Only hashes stored on-chain. Actual medical data remains
              off-chain.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default HospitalDashboard;


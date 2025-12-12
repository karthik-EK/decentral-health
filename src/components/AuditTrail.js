import React, { useState, useEffect } from 'react';
import { FileText, Filter, AlertTriangle, CheckCircle } from 'lucide-react';
import './AuditTrail.css';

function AuditTrail({ web3, contract, account }) {
  const [logs, setLogs] = useState([]);
  const [filteredLogs, setFilteredLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [searchAddress, setSearchAddress] = useState('');

  useEffect(() => {
    if (contract) {
      loadAuditLogs();
    }
  }, [contract]);

  useEffect(() => {
    applyFilters();
  }, [filter, searchAddress, logs]);

  const loadAuditLogs = async () => {
    setLoading(true);
    try {
      const logCount = await contract.methods.accessLogCount().call();
      const loadedLogs = [];

      for (let i = 0; i < logCount; i++) {
        try {
          const log = await contract.methods.getAccessLog(i).call();
          loadedLogs.push({
            id: i,
            accessor: log[0],
            patient: log[1],
            action: log[2],
            timestamp: new Date(Number(log[3]) * 1000).toLocaleString(),
            timestampRaw: parseInt(log[3]),
            wasEmergency: log[4]
          });
        } catch (error) {
          console.error(`Error loading log ${i}:`, error);
        }
      }

      // Sort by timestamp (newest first)
      loadedLogs.sort((a, b) => b.timestampRaw - a.timestampRaw);
      
      setLogs(loadedLogs);
    } catch (error) {
      console.error('Error loading audit logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...logs];

    // Filter by type
    if (filter === 'emergency') {
      filtered = filtered.filter(log => log.wasEmergency);
    } else if (filter === 'normal') {
      filtered = filtered.filter(log => !log.wasEmergency);
    } else if (filter === 'myActivity') {
      filtered = filtered.filter(log => 
        log.accessor.toLowerCase() === account.toLowerCase() || 
        log.patient.toLowerCase() === account.toLowerCase()
      );
    }

    // Filter by address search
    if (searchAddress) {
      const search = searchAddress.toLowerCase();
      filtered = filtered.filter(log =>
        log.accessor.toLowerCase().includes(search) ||
        log.patient.toLowerCase().includes(search)
      );
    }

    setFilteredLogs(filtered);
  };

  const formatAddress = (address) => {
    if (!address) return '';
    return `${address.substring(0, 8)}...${address.substring(address.length - 6)}`;
  };

  const getActionIcon = (action) => {
    if (action.includes('Emergency')) return '🚨';
    if (action.includes('Registration')) return '👤';
    if (action.includes('Record')) return '📄';
    if (action.includes('Permission')) return '🔐';
    if (action.includes('Consciousness')) return '💊';
    return '📋';
  };

  const getActionColor = (log) => {
    if (log.wasEmergency) return 'emergency';
    if (log.action.includes('Permission Granted')) return 'success';
    if (log.action.includes('Permission Revoked')) return 'warning';
    return 'normal';
  };

  return (
    <div className="audit-trail">
      <div className="info-box">
        <h3>📋 Comprehensive Audit Trail</h3>
        <p>
          All access to patient data is permanently logged on the blockchain. This immutable audit trail
          ensures transparency, accountability, and compliance with healthcare regulations.
        </p>
      </div>

      {/* Filters */}
      <div className="card">
        <h2>
          <Filter size={24} />
          Filter Audit Logs
        </h2>

        <div className="filter-controls">
          <div className="filter-group">
            <label>Filter by Type:</label>
            <div className="filter-buttons">
              <button
                className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
                onClick={() => setFilter('all')}
              >
                All Logs
              </button>
              <button
                className={`filter-btn ${filter === 'emergency' ? 'active' : ''}`}
                onClick={() => setFilter('emergency')}
              >
                Emergency Only
              </button>
              <button
                className={`filter-btn ${filter === 'normal' ? 'active' : ''}`}
                onClick={() => setFilter('normal')}
              >
                Normal Only
              </button>
              <button
                className={`filter-btn ${filter === 'myActivity' ? 'active' : ''}`}
                onClick={() => setFilter('myActivity')}
              >
                My Activity
              </button>
            </div>
          </div>

          <div className="filter-group">
            <label>Search by Address:</label>
            <input
              type="text"
              placeholder="Enter wallet address..."
              value={searchAddress}
              onChange={(e) => setSearchAddress(e.target.value)}
              className="search-input"
            />
          </div>
        </div>

        <div className="stats-row">
          <div className="stat-item">
            <strong>Total Logs:</strong> {logs.length}
          </div>
          <div className="stat-item">
            <strong>Filtered Results:</strong> {filteredLogs.length}
          </div>
          <div className="stat-item">
            <strong>Emergency Events:</strong> {logs.filter(l => l.wasEmergency).length}
          </div>
        </div>
      </div>

      {/* Audit Logs */}
      <div className="card">
        <h2>
          <FileText size={24} />
          Access Logs
        </h2>

        {loading && (
          <div className="loading-text">
            <div className="spinner"></div>
            Loading audit trail...
          </div>
        )}

        {!loading && filteredLogs.length === 0 && (
          <div className="info-box">
            <p>No audit logs found matching your filters.</p>
          </div>
        )}

        {!loading && filteredLogs.length > 0 && (
          <div className="logs-container">
            {filteredLogs.map((log, index) => (
              <div key={index} className={`log-entry ${getActionColor(log)}`}>
                <div className="log-icon">
                  {getActionIcon(log.action)}
                </div>
                
                <div className="log-content">
                  <div className="log-header">
                    <h3>{log.action}</h3>
                    {log.wasEmergency && (
                      <span className="badge badge-danger">
                        <AlertTriangle size={14} />
                        Emergency
                      </span>
                    )}
                  </div>

                  <div className="log-details">
                    <div className="log-detail-item">
                      <strong>Accessor:</strong>
                      <span className="address-badge">{formatAddress(log.accessor)}</span>
                      <span className="address-full">{log.accessor}</span>
                    </div>
                    <div className="log-detail-item">
                      <strong>Patient:</strong>
                      <span className="address-badge">{formatAddress(log.patient)}</span>
                      <span className="address-full">{log.patient}</span>
                    </div>
                    <div className="log-detail-item">
                      <strong>Timestamp:</strong>
                      <span>{log.timestamp}</span>
                    </div>
                    <div className="log-detail-item">
                      <strong>Log ID:</strong>
                      <span>#{log.id}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Audit Trail Benefits */}
      <div className="card">
        <h2>Why Blockchain Audit Trails Matter</h2>
        <div className="benefits-grid">
          <div className="benefit-item">
            <div className="benefit-icon">🔒</div>
            <h3>Immutability</h3>
            <p>Once recorded, audit logs cannot be altered or deleted, ensuring data integrity.</p>
          </div>
          <div className="benefit-item">
            <div className="benefit-icon">👁️</div>
            <h3>Transparency</h3>
            <p>All stakeholders can verify who accessed what data and when.</p>
          </div>
          <div className="benefit-item">
            <div className="benefit-icon">⚖️</div>
            <h3>Compliance</h3>
            <p>Meets HIPAA and other healthcare regulations requiring access logging.</p>
          </div>
          <div className="benefit-item">
            <div className="benefit-icon">🔍</div>
            <h3>Accountability</h3>
            <p>Every action is tied to a specific wallet address, ensuring accountability.</p>
          </div>
          <div className="benefit-item">
            <div className="benefit-icon">🚨</div>
            <h3>Emergency Tracking</h3>
            <p>Clearly identifies emergency access events for review and compliance.</p>
          </div>
          <div className="benefit-item">
            <div className="benefit-icon">📊</div>
            <h3>Analytics</h3>
            <p>Enables analysis of access patterns and potential security issues.</p>
          </div>
        </div>
      </div>

      {/* Compliance Note */}
      <div className="success-box">
        <CheckCircle size={24} />
        <div>
          <h3>HIPAA Compliance</h3>
          <p>
            This audit trail system helps meet HIPAA requirements for tracking access to protected health information (PHI).
            All access attempts are logged with timestamps, user identification, and action details.
          </p>
        </div>
      </div>
    </div>
  );
}

export default AuditTrail;

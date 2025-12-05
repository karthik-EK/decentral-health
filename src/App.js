import React, { useState, useEffect } from 'react';
import Web3 from 'web3';
import './App.css';
import HealthcareConsortium from './contracts/HealthcareConsortium.json';
import Header from './components/Header';
import HospitalDashboard from './components/HospitalDashboard';
import PatientRegistration from './components/PatientRegistration';
import MedicalRecords from './components/MedicalRecords';
import EmergencyAccess from './components/EmergencyAccess';
import PermissionManagement from './components/PermissionManagement';
import AuditTrail from './components/AuditTrail';
import HospitalManagement from './components/HospitalManagement';
import { Activity } from 'lucide-react';

function App() {
  const [web3, setWeb3] = useState(null);
  const [account, setAccount] = useState('');
  const [contract, setContract] = useState(null);
  //------------------------------------------------------
  //-----------------------------------------------------
  const [loading, setLoading] = useState(true);
  const [hospitals, setHospitals] = useState([]);
  const [patients, setPatients] = useState([]);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [networkId, setNetworkId] = useState(null);
  const [isMetaMaskInstalled, setIsMetaMaskInstalled] = useState(false);
  const [demoDataInitialized, setDemoDataInitialized] = useState(false);

  useEffect(() => {
    initWeb3();
  }, []);
  //-----------------------------------------------------------------------------
  const initWeb3 = async () => {
    try {
      // Check if MetaMask is installed
      if (window.ethereum) {
        setIsMetaMaskInstalled(true);
        const web3Instance = new Web3(window.ethereum);
        
        // Check if already connected to avoid double requests
        let accounts = await web3Instance.eth.getAccounts();
        
        // Only request accounts if none are connected
        if (accounts.length === 0) {
          try {
            accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
          } catch (error) {
            console.error('User rejected connection:', error);
            setLoading(false);
            return;
          }
        }
        
        const networkId = await web3Instance.eth.net.getId();
        
        setWeb3(web3Instance);
        setAccount(accounts[0]);
        setNetworkId(networkId);
        
        // Get contract instance - convert BigInt to string for JSON lookup
        const networkIdString = networkId.toString();
        const deployedNetwork = HealthcareConsortium.networks[networkIdString];
        console.log('Network ID:', networkId);
        console.log('Network ID String:', networkIdString);
        console.log('Available networks:', Object.keys(HealthcareConsortium.networks));
        console.log('Deployed network:', deployedNetwork);
        
        if (deployedNetwork) {
          const contractInstance = new web3Instance.eth.Contract(
            HealthcareConsortium.abi,
            deployedNetwork.address
          );
          setContract(contractInstance);
          console.log('Contract instance created with address:', deployedNetwork.address);
          
          // Test contract connection
          try {
            const admin = await contractInstance.methods.admin().call();
            if (admin.toLowerCase() !== accounts[0].toLowerCase()) {
              alert('You are not the contract admin. Some actions may fail.');
            }
            console.log('Contract admin:', admin);
            console.log('Contract is working properly!');
          } catch (error) {
            console.error('Contract connection test failed:', error);
            alert('Contract is deployed but not responding. Please check the contract address and try again.');
          }
          
          if (!demoDataInitialized) {
            const hospitalCount = await contractInstance.methods.hospitalCount().call();
            if (parseInt(hospitalCount) === 0) {
              await initializeDemoData(contractInstance, accounts[0], web3Instance);
            } else {
              await loadHospitals(contractInstance, web3Instance);
              await loadPatients(contractInstance);
            }
            setDemoDataInitialized(true);
          }
        } else {
          console.error(`Smart contract not deployed to network ${networkIdString}`);
          console.log('Available networks:', Object.keys(HealthcareConsortium.networks));
          alert(`Smart contract not deployed to network ${networkIdString}. Available networks: ${Object.keys(HealthcareConsortium.networks).join(', ')}. Please make sure Ganache is running and the contract is deployed.`);
        }
        
        // Listen for account changes
        window.ethereum.on('accountsChanged', (newAccounts) => {
          if (newAccounts.length > 0) {
            setAccount(newAccounts[0]);
            window.location.reload();
          }
        });
        
        // Listen for network changes
        window.ethereum.on('chainChanged', () => {
          window.location.reload();
        });
        
        setLoading(false);
      } else {
        setIsMetaMaskInstalled(false);
        setLoading(false);
      }
    } catch (error) {
      console.error('Error initializing Web3:', error);
      setLoading(false);
    }
  };
  //---------------------------------------------------------------------------
  // const loadHospitals = async (contractInstance, web3Instance) => {
  //   try {
  //     const hospitalCount = await contractInstance.methods.hospitalCount().call();
  //     const registeredHospitals = [];
  //     const accounts = await web3Instance.eth.getAccounts();
  //     let found = 0;
  //     for (let i = 0; i < accounts.length && found < hospitalCount; i++) {
  //       const hospitalInfo = await contractInstance.methods.hospitals(accounts[i]).call();
  //       if (hospitalInfo.isActive) {
  //         registeredHospitals.push({
  //           address: accounts[i],
  //           name: hospitalInfo.name
  //         });
  //         found++;
  //       }
  //     }
  //     setHospitals(registeredHospitals);
  //   } catch (error) {
  //     console.error('Error loading hospitals:', error);
  //   }
  // };
  const loadHospitals = async (contractInstance) => {
    try {
      const hospitalAddresses = await contractInstance.methods.getAllHospitalAddresses().call();

      const registeredHospitals = [];

      for (let i = 0; i < hospitalAddresses.length; i++) {
        const hospitalInfo = await contractInstance.methods
          .getHospitalInfo(hospitalAddresses[i])
          .call();

        if (hospitalInfo.isActive) {
          registeredHospitals.push({
            address: hospitalAddresses[i],
            name: hospitalInfo.name,
          });
        }
      }

      setHospitals(registeredHospitals);
      console.log("✅ Loaded hospitals:", registeredHospitals);
    } catch (error) {
      console.error("Error loading hospitals:", error);
    }
  };
  //---------------------------------------------------------------------------
  const initializeDemoData = async (contractInstance, adminAccount, web3Instance) => {
    try {
      const accounts = await web3Instance.eth.getAccounts();
      
      // Register 4 hospitals if not already registered
      const hospitalNames = [
        'City General Hospital',
        'St. Mary Medical Center',
        'University Hospital',
        'Emergency Care Clinic'
      ];
      
      const hospitalAddresses = accounts.slice(1, 5);
      const registeredHospitals = [];
      console.log(registeredHospitals)
      
      for (let i = 0; i < hospitalAddresses.length; i++) {
        try {
          const hospitalInfo = await contractInstance.methods.hospitals(hospitalAddresses[i]).call();
          if (!hospitalInfo.isActive) {
            await contractInstance.methods
              .registerHospital(hospitalAddresses[i], hospitalNames[i])
              .send({ from: adminAccount, gas: 3000000 });
          }
          registeredHospitals.push({
            address: hospitalAddresses[i],
            name: hospitalNames[i]
          });
        } catch (error) {
          console.log(`Hospital ${i} registration skipped or already exists`);
        }
      }
      
      setHospitals(registeredHospitals);
      
      // Load existing patients
      // await loadHospitals(contract);
      await loadHospitals(contractInstance);
      await loadPatients(contractInstance);
      
    } catch (error) {
      console.error('Error initializing demo data:', error);
    }
  };

  const loadPatients = async (contractInstance) => {
    try {
      const patientCount = await contractInstance.methods.patientCount().call();
      // For demo purposes, we'll track registered patients in localStorage
      const storedPatients = JSON.parse(localStorage.getItem('registeredPatients') || '[]');
      setPatients(storedPatients);
    } catch (error) {
      console.error('Error loading patients:', error);
    }
  };

  const refreshData = async () => {
    if (contract && web3) {
      await loadHospitals(contract); // <-- Add this line
      await loadPatients(contract);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading DecentralHealth...</p>
      </div>
    );
  }

  if (!isMetaMaskInstalled) {
    return (
      <div className="error-container">
        <Activity size={64} color="#667eea" />
        <h1>MetaMask Not Detected</h1>
        <p>Please install MetaMask browser extension to use DecentralHealth.</p>
        <a href="https://metamask.io/download/" target="_blank" rel="noopener noreferrer" className="install-button">
          Install MetaMask
        </a>
      </div>
    );
  }

  // Debug information component
  const DebugInfo = () => (
    <div className="card" style={{ background: '#f8f9fa', border: '1px solid #dee2e6' }}>
      <h3>🔧 Debug Information</h3>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '12px' }}>
        <div><strong>Account:</strong> {account || 'Not connected'}</div>
        <div><strong>Network ID:</strong> {networkId || 'Not connected'}</div>
        <div><strong>Contract:</strong> {contract ? 'Connected' : 'Not connected'}</div>
        <div><strong>Contract Address:</strong> {contract?.options?.address || 'N/A'}</div>
      </div>
    </div>
  );

  return (
    <div className="App">
      <Header account={account} networkId={networkId} />
      
      <div className="nav-tabs">
        <button 
          className={activeTab === 'dashboard' ? 'tab active' : 'tab'}
          onClick={() => setActiveTab('dashboard')}
        >
          Hospital Network
        </button>
        <button 
          className={activeTab === 'registration' ? 'tab active' : 'tab'}
          onClick={() => setActiveTab('registration')}
        >
          Patient Registration
        </button>
        <button 
          className={activeTab === 'records' ? 'tab active' : 'tab'}
          onClick={() => setActiveTab('records')}
        >
          Medical Records
        </button>
        <button 
          className={activeTab === 'emergency' ? 'tab active' : 'tab'}
          onClick={() => setActiveTab('emergency')}
        >
          Emergency Access
        </button>
        <button 
          className={activeTab === 'permissions' ? 'tab active' : 'tab'}
          onClick={() => setActiveTab('permissions')}
        >
          Permissions
        </button>
        <button 
          className={activeTab === 'audit' ? 'tab active' : 'tab'}
          onClick={() => setActiveTab('audit')}
        >
          Audit Trail
        </button>
        <button 
          className={activeTab === 'hospitals' ? 'tab active' : 'tab'}
          onClick={() => setActiveTab('hospitals')}
        >
          Hospital Management
        </button>
      </div>

      <div className="content">
        {activeTab === 'dashboard' && (
          <>
            <DebugInfo />
            <HospitalDashboard 
              web3={web3} 
              contract={contract} 
              hospitals={hospitals}
              account={account}
            />
          </>
        )}
        
        {activeTab === 'registration' && (
          <PatientRegistration 
            web3={web3} 
            contract={contract} 
            account={account}
            onPatientRegistered={refreshData}
          />
        )}
        
        {activeTab === 'records' && (
          <MedicalRecords 
            web3={web3} 
            contract={contract} 
            account={account}
            hospitals={hospitals}
            patients={patients}
          />
        )}
        
        {activeTab === 'emergency' && (
          <EmergencyAccess 
            web3={web3} 
            contract={contract} 
            account={account}
            hospitals={hospitals}
            patients={patients}
          />
        )}
        
        {activeTab === 'permissions' && (
          <PermissionManagement 
            web3={web3} 
            contract={contract} 
            account={account}
            hospitals={hospitals}
            patients={patients}
          />
        )}
        
        {activeTab === 'audit' && (
          <AuditTrail 
            web3={web3} 
            contract={contract} 
            account={account}
          />
        )}
        
        {activeTab === 'hospitals' && (
          <HospitalManagement 
            web3={web3} 
            contract={contract} 
            account={account}
            hospitals={hospitals}
            onHospitalsUpdated={refreshData}
          />
        )}
      </div>
    </div>
  );
}

export default App;

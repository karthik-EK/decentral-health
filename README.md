# DecentralHealth - Healthcare Blockchain Demo

A comprehensive healthcare blockchain demonstration system built with React.js, Solidity smart contracts, Ganache local blockchain, and MetaMask integration. This project showcases how blockchain technology can revolutionize healthcare data management with enhanced security, transparency, and patient control.

## 🎯 Project Overview

DecentralHealth is a proof-of-concept healthcare consortium network that demonstrates:
- **Patient Registration & Management** - Secure patient onboarding with blockchain verification
- **Medical Record Management** - Hash-based record storage with off-chain data simulation
- **Emergency Access Protocols** - Automatic permission changes during medical emergencies
- **Permission Management** - Patient-controlled access to medical records
- **Comprehensive Audit Trail** - Immutable logging of all data access events
- **Hospital Consortium Network** - Multi-hospital blockchain network demonstration

## 🏗️ Tech Stack

- **Frontend**: React.js 18 with modern hooks
- **Blockchain**: Ethereum (Ganache local network)
- **Smart Contracts**: Solidity 0.8.19
- **Web3 Integration**: Web3.js
- **Wallet**: MetaMask browser extension
- **Development Framework**: Truffle Suite
- **Styling**: Custom CSS with modern design

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

1. **Node.js** (v14 or higher)
   - Download from: https://nodejs.org/
   - Verify installation: `node --version`

2. **npm** (comes with Node.js)
   - Verify installation: `npm --version`

3. **Ganache** (Local Blockchain)
   - Download from: https://trufflesuite.com/ganache/
   - Install and launch the application

4. **MetaMask** (Browser Extension)
   - Install from: https://metamask.io/download/
   - Available for Chrome, Firefox, Brave, Edge

5. **Truffle** (Smart Contract Framework)
   - Will be installed via npm in the project

## 🚀 Installation & Setup

### Step 1: Clone or Navigate to Project Directory

```bash
cd "c:/Users/saipu/OneDrive/Desktop/Rough/Blockchain Project/blockchain-project"
```

### Step 2: Install Dependencies

```bash
npm install
```

This will install all required packages including:
- React and React-DOM
- Web3.js for blockchain interaction
- Truffle for smart contract compilation
- Lucide-react for icons
- All other dependencies

### Step 3: Start Ganache

1. Open the Ganache application
2. Click "Quickstart" to create a new workspace
3. Ganache will start a local blockchain on `http://127.0.0.1:7545`
4. You should see 10 accounts, each with 100 ETH
5. **Important**: Keep Ganache running throughout the demo

**Ganache Configuration to Verify:**
- Port: 7545
- Network ID: 5777 (or any, will auto-detect)
- Accounts: 10 accounts with 100 ETH each

### Step 4: Configure MetaMask

1. **Open MetaMask** in your browser
2. **Add Local Network**:
   - Click on the network dropdown (usually shows "Ethereum Mainnet")
   - Click "Add Network" or "Add Network Manually"
   - Enter the following details:
     - **Network Name**: Ganache Local
     - **RPC URL**: http://127.0.0.1:7545
     - **Chain ID**: 1337
     - **Currency Symbol**: ETH
   - Click "Save"

3. **Import Ganache Accounts**:
   - In Ganache, click the key icon next to any account to view the private key
   - In MetaMask, click the account icon → "Import Account"
   - Paste the private key
   - Repeat for at least 5 accounts (1 admin + 4 hospitals)

**Recommended Account Setup:**
- Account 1: Admin/Your account
- Accounts 2-5: Hospital accounts (will be auto-registered)
- Accounts 6-10: Patient accounts (for testing)

### Step 5: Compile Smart Contracts

```bash
npm run compile
```

This compiles the Solidity smart contracts and generates the ABI files needed for Web3 interaction.

**Expected Output:**
```
Compiling your contracts...
✔ Fetching solc version list from solc-bin
✔ Downloading compiler
> Compiling ./contracts/HealthcareConsortium.sol
> Compilation successful
```

### Step 6: Deploy Smart Contracts to Ganache

```bash
npm run migrate
```

This deploys the HealthcareConsortium contract to your local Ganache blockchain.

**Expected Output:**
```
Starting migrations...
======================
> Network name:    'development'
> Network id:      5777
> Block gas limit: 6721975

1_deploy_contracts.js
=====================

   Deploying 'HealthcareConsortium'
   ---------------------------------
   > transaction hash:    0x...
   > contract address:    0x...
   > block number:        1
   > account:             0x...
   > balance:             99.99...
   > gas used:            ...
   > gas price:           ...
   > value sent:          0 ETH
   ✔ Saved artifacts

Summary
=======
> Total deployments:   1
> Final cost:          ... ETH
```

**Important**: Copy the contract address - you can verify deployment in Ganache under the "Contracts" tab.

### Step 7: Start the React Application

```bash
npm start
```

The application will automatically open in your browser at `http://localhost:3000`

**Expected Behavior:**
- MetaMask will popup asking to connect
- Click "Connect" to authorize the application
- The app will automatically register 4 hospitals using accounts 2-5
- You'll see the Hospital Network dashboard

## 🎭 Demo Scenarios & How to Showcase

### Scenario 1: System Overview & Hospital Network

**Purpose**: Demonstrate the blockchain consortium network

1. **Navigate to "Hospital Network" tab** (should be default)
2. **Point out the key elements**:
   - Connected wallet address in the header
   - Network status indicator (green dot)
   - 4 registered hospitals with their addresses
   - Real-time statistics (hospitals, patients, logs)

3. **Explain the blockchain benefits** shown at the bottom:
   - Security, Immutability, Decentralization
   - Transparency, Efficiency, Privacy

**Key Talking Points**:
- "Each hospital is a node in the consortium blockchain"
- "All transactions are visible and verifiable"
- "No single point of failure - data is distributed"

### Scenario 2: Patient Registration

**Purpose**: Show blockchain transaction flow with MetaMask

1. **Switch to "Patient Registration" tab**
2. **Fill in patient details**:
   - Name: "John Doe"
   - Age: 35
   - Blood Type: O+
3. **Click "Register Patient"**
4. **MetaMask popup will appear**:
   - Point out the gas fee
   - Point out the contract interaction
   - Click "Confirm"
5. **Wait for transaction confirmation**
6. **Show the transaction hash** that appears
7. **Go to Ganache** and show the transaction in the "Transactions" tab

**Key Talking Points**:
- "Every registration is a blockchain transaction"
- "Transaction hash proves the registration is on the blockchain"
- "Data is cryptographically secured and immutable"
- "Gas fees represent computational cost (free in local demo)"

**Demo Tip**: Register 2-3 patients using different MetaMask accounts for later demos.

### Scenario 3: Medical Records Management

**Purpose**: Demonstrate on-chain/off-chain data architecture

1. **Switch to "Medical Records" tab**
2. **Select a registered patient** from the dropdown
3. **Click "Add New Record"**
4. **Fill in medical record**:
   - Record Type: Consultation
   - Diagnosis: "Seasonal allergies, mild symptoms"
   - Treatment: "Prescribed antihistamines, follow-up in 2 weeks"
   - Notes: "Patient advised to avoid known allergens"
5. **Click "Add Record to Blockchain"**
6. **Confirm in MetaMask**
7. **Show the record hash** in the displayed record

**Key Talking Points**:
- "Only the hash goes on blockchain - actual data stays off-chain"
- "In production, actual records would be in IPFS or secure database"
- "This preserves privacy while maintaining data integrity"
- "Hash proves the record hasn't been tampered with"

**Advanced Demo**: 
- Switch to a hospital account (accounts 2-5) in MetaMask
- Add a record as a hospital
- Show that the hospital name appears as "Added By"

### Scenario 4: Emergency Access System

**Purpose**: Demonstrate automatic permission changes

1. **Switch to "Emergency Access" tab**
2. **Switch MetaMask to a hospital account** (accounts 2-5)
3. **Select a patient** from the dropdown
4. **Show current status**:
   - Patient is "Conscious"
   - Access level is "None" or "Basic"
5. **Click "Mark as Unconscious (Emergency)"**
6. **Confirm in MetaMask**
7. **After confirmation, show**:
   - Patient status changed to "Unconscious"
   - Access level automatically changed to "Full"
   - Transaction hash displayed
8. **Explain the emergency scenario** using the visual flow diagram
9. **Click "Mark as Conscious (Recovered)"** to restore normal state
10. **Show access level returns to previous state**

**Key Talking Points**:
- "Smart contracts automatically handle emergency protocols"
- "No human intervention needed for access changes"
- "All hospitals get full access when patient is unconscious"
- "Ensures proper emergency care while maintaining audit trail"
- "Permissions automatically revert when patient recovers"

**Demo Flow Explanation**:
Walk through the 5-step scenario shown on the page:
1. Normal state with limited access
2. Emergency triggered
3. Automatic full access grant
4. Treatment with complete medical history
5. Recovery and access restoration

### Scenario 5: Permission Management

**Purpose**: Show patient control over their data

1. **Switch MetaMask back to a patient account**
2. **Navigate to "Permissions" tab**
3. **Show the permission matrix** with all hospitals
4. **Grant permissions**:
   - Select "Grant Full Access" for City General Hospital
   - Confirm in MetaMask
   - Show transaction hash
   - Permission badge updates to "Full"
5. **Grant different level**:
   - Select "Grant Basic Access" for St. Mary Medical Center
   - Confirm transaction
   - Show "Basic" badge
6. **Revoke permission**:
   - Select "Revoke Access" for a hospital
   - Confirm transaction
   - Show "None" badge

**Key Talking Points**:
- "Patients have complete control over their data"
- "Can grant different access levels to different hospitals"
- "Permissions can be changed instantly"
- "All changes are recorded on blockchain"
- "Emergency override ensures safety"

**Demo Tip**: Show the access level descriptions and best practices cards.

### Scenario 6: Comprehensive Audit Trail

**Purpose**: Demonstrate immutable logging and compliance

1. **Navigate to "Audit Trail" tab**
2. **Show all logged events**:
   - Patient registrations
   - Medical record additions
   - Permission changes
   - Emergency access events
3. **Use filters**:
   - Click "Emergency Only" to show emergency events
   - Click "My Activity" to show current account's actions
   - Use address search to find specific user activity
4. **Point out log details**:
   - Timestamp (immutable)
   - Accessor address
   - Patient address
   - Action description
   - Emergency flag
5. **Explain the benefits** shown at the bottom

**Key Talking Points**:
- "Every action is permanently logged on blockchain"
- "Logs cannot be altered or deleted"
- "Meets HIPAA compliance requirements"
- "Enables accountability and transparency"
- "Emergency access is clearly marked"
- "Can audit any suspicious activity"

**Advanced Demo**:
- Go back to Ganache
- Show the blocks created by all the transactions
- Show the gas used for each transaction
- Explain that each block is cryptographically linked

## 🔄 Complete Demo Flow (15-20 minutes)

### Introduction (2 minutes)
1. Explain the healthcare data management problem
2. Introduce blockchain as a solution
3. Show the DecentralHealth interface

### System Architecture (3 minutes)
1. Show Hospital Network dashboard
2. Explain consortium model
3. Point out connected hospitals and statistics

### Patient Journey (5 minutes)
1. Register a new patient (show MetaMask)
2. Add medical records (explain on-chain/off-chain)
3. Show record hash and verification

### Emergency Scenario (4 minutes)
1. Switch to hospital account
2. Trigger emergency access
3. Show automatic permission changes
4. Restore consciousness
5. Explain the workflow

### Patient Control (3 minutes)
1. Switch to patient account
2. Manage hospital permissions
3. Grant and revoke access
4. Explain patient empowerment

### Compliance & Audit (3 minutes)
1. Show comprehensive audit trail
2. Filter emergency events
3. Explain HIPAA compliance
4. Show immutability in Ganache

## 🧪 Testing the Application

### Test Case 1: Patient Registration
```
1. Navigate to Patient Registration tab
2. Fill in: Name="Test Patient", Age=30, Blood Type=A+
3. Click Register Patient
4. Confirm in MetaMask
5. Verify transaction hash appears
6. Check Ganache for new transaction
✅ Expected: Patient registered successfully with TX hash
```

### Test Case 2: Medical Record Addition
```
1. Navigate to Medical Records tab
2. Select a registered patient
3. Click Add New Record
4. Fill in diagnosis and treatment
5. Submit and confirm in MetaMask
6. Verify record appears with hash
✅ Expected: Record added with blockchain hash
```

### Test Case 3: Emergency Access
```
1. Switch to hospital account in MetaMask
2. Navigate to Emergency Access tab
3. Select a patient
4. Mark as Unconscious
5. Verify access level changes to Full
6. Mark as Conscious
7. Verify access level reverts
✅ Expected: Automatic permission changes work
```

### Test Case 4: Permission Management
```
1. Switch to patient account
2. Navigate to Permissions tab
3. Grant Full access to a hospital
4. Verify badge updates
5. Revoke access
6. Verify badge shows None
✅ Expected: Permissions update correctly
```

### Test Case 5: Audit Trail
```
1. Navigate to Audit Trail tab
2. Verify all previous actions are logged
3. Filter by Emergency Only
4. Search by address
5. Verify log details are accurate
✅ Expected: All actions logged correctly
```

## 🐛 Troubleshooting

### Issue: MetaMask not connecting
**Solution**:
- Ensure MetaMask is installed and unlocked
- Check that you're on the Ganache Local network
- Try refreshing the page
- Clear browser cache and restart

### Issue: "Contract not deployed" error
**Solution**:
- Ensure Ganache is running
- Run `npm run migrate` again
- Check that truffle-config.js port matches Ganache (7545)
- Verify contract deployment in Ganache "Contracts" tab

### Issue: Transaction fails with "out of gas"
**Solution**:
- Increase gas limit in MetaMask
- Check Ganache block gas limit
- Ensure account has sufficient ETH balance

### Issue: "Patient already registered" error
**Solution**:
- This is expected if you try to register the same account twice
- Switch to a different MetaMask account
- Or reset Ganache and redeploy contracts

### Issue: Hospitals not showing up
**Solution**:
- Ensure you're using account 1 (admin) when app loads
- Check browser console for errors
- Redeploy contracts: `npm run migrate`
- Refresh the page

### Issue: Records not loading
**Solution**:
- Check browser localStorage (F12 → Application → Local Storage)
- Ensure patient is registered
- Verify you have permission to view records
- Try clearing localStorage and re-adding records

### Issue: Ganache reset needed
**Solution**:
```bash
# In Ganache: Click the trash icon to reset
# Then redeploy:
npm run migrate
# Refresh browser and reconnect MetaMask
```

## 📁 Project Structure

```
blockchain-project/
├── contracts/
│   └── HealthcareConsortium.sol    # Main smart contract
├── migrations/
│   └── 1_deploy_contracts.js       # Deployment script
├── public/
│   └── index.html                  # HTML template
├── src/
│   ├── components/
│   │   ├── Header.js               # Navigation header
│   │   ├── Header.css
│   │   ├── HospitalDashboard.js    # Hospital network view
│   │   ├── HospitalDashboard.css
│   │   ├── PatientRegistration.js  # Patient registration
│   │   ├── PatientRegistration.css
│   │   ├── MedicalRecords.js       # Record management
│   │   ├── MedicalRecords.css
│   │   ├── EmergencyAccess.js      # Emergency protocols
│   │   ├── EmergencyAccess.css
│   │   ├── PermissionManagement.js # Access control
│   │   ├── PermissionManagement.css
│   │   ├── AuditTrail.js           # Audit logging
│   │   └── AuditTrail.css
│   ├── contracts/                  # Compiled contract ABIs
│   ├── App.js                      # Main application
│   ├── App.css                     # Global styles
│   ├── index.js                    # React entry point
│   └── index.css                   # Base styles
├── truffle-config.js               # Truffle configuration
├── package.json                    # Dependencies
└── README.md                       # This file
```

## 🔑 Key Features Explained

### 1. Patient Registration
- Blockchain-based identity management
- Immutable patient records
- MetaMask transaction signing
- Automatic patient ID generation

### 2. Medical Record Management
- Hash-based record storage (on-chain)
- Actual data storage simulation (off-chain)
- SHA-3 cryptographic hashing
- Timestamp and authorship tracking

### 3. Emergency Access Protocols
- Automatic permission escalation
- Consciousness status tracking
- Smart contract-based access control
- Immediate access for all hospitals

### 4. Permission Management
- Patient-controlled access
- Granular permission levels (None, Basic, Full)
- Real-time permission updates
- Blockchain-recorded changes

### 5. Audit Trail
- Immutable access logging
- Timestamp verification
- User identification
- Emergency event tracking
- HIPAA compliance support

## 🎓 Educational Value

This project demonstrates:

1. **Smart Contract Development**
   - Solidity programming
   - Contract deployment
   - Function modifiers and access control
   - Event emission and logging

2. **Web3 Integration**
   - Web3.js usage
   - MetaMask connectivity
   - Transaction handling
   - Contract interaction

3. **Blockchain Concepts**
   - Decentralization
   - Immutability
   - Transparency
   - Cryptographic security
   - Gas fees and transactions

4. **Healthcare IT**
   - HIPAA compliance
   - Access control
   - Audit trails
   - Emergency protocols
   - Data privacy

## 🚀 Future Enhancements

Potential improvements for production:

1. **IPFS Integration** - Replace localStorage with actual IPFS for off-chain storage
2. **Encryption** - Add end-to-end encryption for medical records
3. **Multi-signature** - Require multiple approvals for sensitive operations
4. **Role-based Access** - More granular roles (doctors, nurses, administrators)
5. **Patient Portal** - Dedicated patient interface with health dashboard
6. **Interoperability** - HL7 FHIR standard integration
7. **Mobile App** - React Native mobile application
8. **Analytics Dashboard** - Healthcare analytics and insights
9. **Notification System** - Real-time alerts for access events
10. **Backup & Recovery** - Disaster recovery mechanisms

## 📊 Performance Considerations

- **Gas Optimization**: Contract functions optimized for minimal gas usage
- **Batch Operations**: Consider batching for multiple record additions
- **Indexing**: Event logs enable efficient data retrieval
- **Caching**: Frontend caching reduces blockchain queries
- **Pagination**: Implement for large record sets

## 🔒 Security Features

- **Access Control**: Role-based permissions enforced by smart contracts
- **Data Privacy**: Only hashes stored on-chain
- **Audit Trail**: All actions permanently logged
- **MetaMask**: Secure transaction signing
- **Emergency Override**: Controlled emergency access with logging

## 📝 License

MIT License - Feel free to use this project for educational purposes.

## 👥 Support

For issues or questions:
1. Check the Troubleshooting section
2. Review Ganache and MetaMask configurations
3. Check browser console for errors
4. Verify all prerequisites are installed

## 🎉 Conclusion

DecentralHealth demonstrates how blockchain technology can transform healthcare data management by providing:
- **Security**: Cryptographic protection of sensitive data
- **Privacy**: Patient-controlled access to medical records
- **Transparency**: Immutable audit trails for compliance
- **Efficiency**: Automated smart contract protocols
- **Trust**: Decentralized, tamper-proof record keeping

This demo showcases the potential of blockchain in healthcare while maintaining a focus on practical implementation and user experience.

---

**Built with ❤️ for healthcare innovation and blockchain education**

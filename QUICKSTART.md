# DecentralHealth - Quick Start Guide

## ⚡ 5-Minute Setup

### 1. Install Prerequisites (One-time setup)
```bash
# Install Node.js from https://nodejs.org/
# Install Ganache from https://trufflesuite.com/ganache/
# Install MetaMask from https://metamask.io/download/
```

### 2. Setup Project
```bash
# Navigate to project directory
cd "c:/Users/saipu/OneDrive/Desktop/Rough/Blockchain Project/blockchain-project"

# Install dependencies
npm install
```

### 3. Start Ganache
- Open Ganache application
- Click "Quickstart"
- Keep it running (port 7545)

### 4. Configure MetaMask
- Add Network: Ganache Local
- RPC URL: http://127.0.0.1:7545
- Chain ID: 1337
- Import at least 5 accounts from Ganache (copy private keys)

### 5. Deploy & Run
```bash
# Compile contracts
npm run compile

# Deploy to Ganache
npm run migrate

# Start React app
npm start
```

### 6. Connect MetaMask
- Browser opens at http://localhost:3000
- Click "Connect" when MetaMask prompts
- Start using the application!

## 🎬 Quick Demo Script (5 minutes)

### Minute 1: Show Hospital Network
- Point out 4 connected hospitals
- Explain blockchain consortium
- Show real-time statistics

### Minute 2: Register Patient
- Go to Patient Registration tab
- Fill form: Name, Age, Blood Type
- Click Register → Confirm in MetaMask
- Show transaction hash

### Minute 3: Add Medical Record
- Go to Medical Records tab
- Select patient
- Add record with diagnosis/treatment
- Confirm transaction
- Show record hash (on-chain) vs actual data (off-chain)

### Minute 4: Emergency Access
- Switch to hospital account in MetaMask
- Go to Emergency Access tab
- Mark patient as unconscious
- Show automatic Full access grant
- Mark as conscious to restore

### Minute 5: Audit Trail
- Go to Audit Trail tab
- Show all logged events
- Filter by Emergency Only
- Explain immutability and compliance

## 🔧 Common Commands

```bash
# Install dependencies
npm install

# Compile contracts
npm run compile

# Deploy contracts
npm run migrate

# Reset and redeploy
npm run deploy

# Start React app
npm start

# Build for production
npm run build
```

## ✅ Pre-Demo Checklist

- [ ] Ganache is running on port 7545
- [ ] MetaMask is installed and configured
- [ ] At least 5 accounts imported to MetaMask
- [ ] Contracts compiled successfully
- [ ] Contracts deployed to Ganache
- [ ] React app running on localhost:3000
- [ ] MetaMask connected to application
- [ ] 4 hospitals auto-registered
- [ ] Browser console shows no errors

## 🎯 Key Demo Points

1. **Blockchain Benefits**: Security, Immutability, Transparency
2. **MetaMask Integration**: Show transaction confirmations
3. **Smart Contracts**: Automatic emergency access protocols
4. **Patient Control**: Permission management
5. **Compliance**: Immutable audit trail
6. **Privacy**: Only hashes on-chain, data off-chain

## 🚨 Quick Troubleshooting

**MetaMask not connecting?**
- Refresh page
- Check network is "Ganache Local"
- Unlock MetaMask

**Contract not deployed?**
- Ensure Ganache is running
- Run `npm run migrate` again

**Transaction failing?**
- Check account has ETH
- Increase gas limit in MetaMask

**Need to reset?**
- Reset Ganache (trash icon)
- Run `npm run migrate`
- Refresh browser

## 📱 Contact & Support

Check README.md for detailed documentation and troubleshooting.

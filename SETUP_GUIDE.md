# DecentralHealth - Setup & Debug Guide

## 🚀 Quick Start

### Prerequisites
1. **Node.js** (v16 or higher)
2. **MetaMask** browser extension
3. **Ganache** (local blockchain)

### Installation Steps

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Start Ganache**
   - Open Ganache GUI
   - Create a new workspace
   - Note the RPC URL (usually `http://127.0.0.1:7545`)

3. **Deploy Smart Contract**
   ```bash
   npm run compile
   npm run migrate
   ```

4. **Start React App**
   ```bash
   npm start
   ```

## 🔧 Fixed Issues

### 1. MetaMask Double Transactions
- **Problem**: App was requesting accounts twice, causing double MetaMask popups
- **Solution**: Added account connection check before requesting accounts
- **Files**: `src/App.js`

### 2. Transaction Failures
- **Problem**: Transactions failing due to gas estimation issues
- **Solution**: 
  - Added proper gas estimation with 20% buffer
  - Set appropriate gas price (20 gwei)
  - Improved error handling with specific error messages
- **Files**: `src/components/PatientRegistration.js`, `src/components/MedicalRecords.js`

### 3. WebSocket Connection Issues
- **Problem**: Complex WebSocket event subscription causing connection problems
- **Solution**: Simplified to use `getPastEvents` for loading recent events
- **Files**: `src/components/HospitalDashboard.js`

### 4. UI/UX Improvements
- **Problem**: Outdated styling and poor user experience
- **Solution**: 
  - Modern gradient backgrounds
  - Enhanced button animations
  - Improved form styling
  - Better loading states
  - Responsive design
- **Files**: `src/App.css`, `src/components/Header.css`, `src/components/PatientRegistration.css`

## 🧪 Testing Checklist

### MetaMask Integration
- [ ] MetaMask connects without double popups
- [ ] Account switching works properly
- [ ] Network changes are detected
- [ ] Connection status is displayed correctly

### Patient Registration
- [ ] Form validation works
- [ ] Gas estimation is accurate
- [ ] Transaction succeeds on first try
- [ ] Success/error messages are clear
- [ ] Patient info displays after registration

### Medical Records
- [ ] Patient selection works
- [ ] Record addition succeeds
- [ ] Gas estimation works
- [ ] Records display correctly
- [ ] Permission checks work

### Dashboard
- [ ] Statistics load correctly
- [ ] Hospital list displays
- [ ] Recent transactions show
- [ ] No WebSocket connection errors

## 🐛 Common Issues & Solutions

### Issue: "Smart contract not deployed"
**Solution**: 
1. Ensure Ganache is running
2. Run `npm run migrate` to deploy contracts
3. Check network ID matches (usually 5777 for Ganache)

### Issue: "Transaction failed"
**Solution**:
1. Check you have enough ETH for gas
2. Ensure you're on the correct network
3. Try increasing gas limit in MetaMask

### Issue: "No permission to add records"
**Solution**:
1. Register as a patient first
2. Grant permissions to hospitals
3. Check patient consciousness status

## 📱 Browser Compatibility

- ✅ Chrome (recommended)
- ✅ Firefox
- ✅ Safari
- ✅ Edge

## 🔒 Security Notes

- This is a demo application
- Never use real patient data
- Smart contract is for educational purposes
- In production, use proper IPFS for data storage

## 🚀 Performance Optimizations

- Gas estimation prevents failed transactions
- Event polling instead of WebSocket subscriptions
- Optimized re-renders with proper useEffect dependencies
- Modern CSS with hardware acceleration

## 📞 Support

If you encounter issues:
1. Check browser console for errors
2. Verify Ganache is running
3. Ensure MetaMask is connected
4. Check network connectivity

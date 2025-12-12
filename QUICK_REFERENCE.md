# DecentralHealth - Quick Reference Card

## 🚀 Setup Commands (Run in Order)

```bash
# 1. Install dependencies
npm install

# 2. Compile smart contracts
npm run compile

# 3. Deploy to Ganache
npm run migrate

# 4. Start application
npm start
```

## 🔧 Prerequisites Checklist

- [ ] Node.js installed (v14+)
- [ ] Ganache running on port 7545
- [ ] MetaMask installed and configured
- [ ] 5+ Ganache accounts imported to MetaMask

## 📱 MetaMask Configuration

**Network Settings:**
- Network Name: `Ganache Local`
- RPC URL: `http://127.0.0.1:7545`
- Chain ID: `1337`
- Currency: `ETH`

## 🎯 Account Setup

- **Account 1:** Admin (your account)
- **Accounts 2-5:** Hospitals (auto-registered)
- **Accounts 6-10:** Patients (for testing)

## 🎬 5-Minute Demo Flow

1. **Hospital Network** → Show 4 hospitals and statistics
2. **Patient Registration** → Register patient, show TX hash
3. **Medical Records** → Add record, show hash vs data
4. **Emergency Access** → Toggle unconscious, show auto-access
5. **Audit Trail** → Show all logged events

## 🐛 Quick Troubleshooting

| Problem | Solution |
|---------|----------|
| MetaMask not connecting | Refresh page, check network |
| Contract not deployed | Run `npm run migrate` |
| Transaction failing | Check ETH balance, increase gas |
| Hospitals not showing | Use account 1, refresh page |

## 📁 Key Files

| File | Purpose |
|------|---------|
| `contracts/HealthcareConsortium.sol` | Smart contract |
| `src/App.js` | Main application |
| `src/components/` | React components |
| `README.md` | Full documentation |
| `QUICKSTART.md` | 5-minute setup |
| `TESTING.md` | Test cases |
| `PRESENTATION_GUIDE.md` | Demo script |

## 🎤 Key Demo Points

✅ **Security** - Cryptographic protection  
✅ **Privacy** - Only hashes on-chain  
✅ **Control** - Patient-managed permissions  
✅ **Emergency** - Automatic access protocols  
✅ **Compliance** - Immutable audit trail  
✅ **Transparency** - All actions visible  

## 📊 Feature Summary

| Feature | Tab | Key Action |
|---------|-----|------------|
| Hospital Network | Dashboard | View consortium |
| Patient Registration | Registration | Register patient |
| Medical Records | Records | Add/view records |
| Emergency Access | Emergency | Toggle consciousness |
| Permissions | Permissions | Grant/revoke access |
| Audit Trail | Audit | View all logs |

## 🔑 Important Addresses

After deployment, note:
- Contract Address: ____________
- Admin Account: ____________
- Hospital 1: ____________
- Hospital 2: ____________

## ⚡ Quick Commands

```bash
# Reset and redeploy
npm run deploy

# Just compile
npm run compile

# Just migrate
npm run migrate

# Start app
npm start
```

## 📞 Help Resources

- **Full Setup:** See README.md
- **Testing:** See TESTING.md
- **Presentation:** See PRESENTATION_GUIDE.md
- **Summary:** See PROJECT_SUMMARY.md

## ✅ Pre-Demo Checklist

- [ ] Ganache running
- [ ] Contracts deployed
- [ ] App running at localhost:3000
- [ ] MetaMask connected
- [ ] 4 hospitals visible
- [ ] No console errors

## 🎯 Success Indicators

✅ Header shows wallet address  
✅ Network status is green  
✅ 4 hospitals displayed  
✅ MetaMask prompts for transactions  
✅ Transaction hashes appear  
✅ Ganache shows transactions  

---

**Ready to showcase? Follow PRESENTATION_GUIDE.md for complete demo script!** 🚀

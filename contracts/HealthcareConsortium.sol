// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract HealthcareConsortium {
    
    // Enums
    enum UserRole { Patient, Doctor, Admin }
    enum AccessLevel { None, Basic, Full }
    
    // Structs
    struct Patient {
        address patientAddress;
        string name;
        uint256 age;
        string bloodType;
        bool isConscious;
        bool exists;
        uint256 registrationTime;
    }
    
    struct MedicalRecord {
        string recordHash;
        string recordType;
        uint256 timestamp;
        address addedBy;
        bool isEmergency;
    }
    
    struct Hospital {
        address hospitalAddress;
        string name;
        bool isActive;
        uint256 registrationTime;
    }
    
    struct AccessLog {
        address accessor;
        address patient;
        string action;
        uint256 timestamp;
        bool wasEmergency;
    }
    
    // State variables
    address public admin;
    uint256 public patientCount;
    uint256 public hospitalCount;
    uint256 public accessLogCount;
    
    // Mappings
    mapping(address => Patient) public patients;
    mapping(address => Hospital) public hospitals;
    mapping(address => UserRole) public userRoles;
    mapping(address => mapping(address => AccessLevel)) public permissions; // patient => hospital => access level
    mapping(address => MedicalRecord[]) public patientRecords;
    mapping(uint256 => AccessLog) public accessLogs;
    
    // Unique ID (Aadhaar) related mappings
    mapping(string => address) public uniqueIdToAddress; // uniqueId => patientAddress
    mapping(address => string) public addressToUniqueId; // patientAddress => uniqueId
    
    // Events
    event PatientRegistered(address indexed patient, string name, string uniqueId, uint256 timestamp);
    event HospitalRegistered(address indexed hospital, string name, uint256 timestamp);
    event MedicalRecordAdded(address indexed patient, string recordHash, address indexed addedBy, uint256 timestamp);
    event PermissionGranted(address indexed patient, address indexed hospital, AccessLevel level, uint256 timestamp);
    event PermissionRevoked(address indexed patient, address indexed hospital, uint256 timestamp);
    event EmergencyAccessTriggered(address indexed patient, uint256 timestamp);
    event ConsciousnessChanged(address indexed patient, bool isConscious, uint256 timestamp);
    event AccessLogged(uint256 indexed logId, address indexed accessor, address indexed patient, string action, uint256 timestamp);
    
    // Modifiers
    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin can perform this action");
        _;
    }
    
    modifier onlyPatient() {
        require(userRoles[msg.sender] == UserRole.Patient, "Only patients can perform this action");
        _;
    }
    
    modifier onlyHospital() {
        require(hospitals[msg.sender].isActive, "Only registered hospitals can perform this action");
        _;
    }
    
    modifier patientExists(address _patient) {
        require(patients[_patient].exists, "Patient does not exist");
        _;
    }
    
    // Constructor
    constructor() {
        admin = msg.sender;
        userRoles[msg.sender] = UserRole.Admin;
    }
    address[] public hospitalAddresses;
    // Hospital Management
    function registerHospital(address _hospital, string memory _name) public onlyAdmin {
        require(!hospitals[_hospital].isActive, "Hospital already registered");
        hospitals[_hospital] = Hospital({
            hospitalAddress: _hospital,
            name: _name,
            isActive: true,
            registrationTime: block.timestamp
        });
        userRoles[_hospital] = UserRole.Doctor;
        hospitalCount++;
        hospitalAddresses.push(_hospital); // <-- Add this line
        emit HospitalRegistered(_hospital, _name, block.timestamp);
    }
    function getAllHospitalAddresses() public view returns (address[] memory) {
        return hospitalAddresses;
    }
    
    // Patient Management
    function registerPatient(string memory _name, uint256 _age, string memory _bloodType, string memory _uniqueId) public {
        require(!patients[msg.sender].exists, "Patient already registered");
        require(bytes(_uniqueId).length > 0, "Unique ID is required");
        require(uniqueIdToAddress[_uniqueId] == address(0), "Unique ID already in use");
        
        patients[msg.sender] = Patient({
            patientAddress: msg.sender,
            name: _name,
            age: _age,
            bloodType: _bloodType,
            isConscious: true,
            exists: true,
            registrationTime: block.timestamp
        });
        
        // Map unique ID to address and vice versa
        uniqueIdToAddress[_uniqueId] = msg.sender;
        addressToUniqueId[msg.sender] = _uniqueId;
        
        userRoles[msg.sender] = UserRole.Patient;
        patientCount++;
        
        emit PatientRegistered(msg.sender, _name, _uniqueId, block.timestamp);
        logAccess(msg.sender, msg.sender, "Patient Registration", false);
    }
    
    // Get patient by unique ID
    function getPatientByUniqueId(string memory _uniqueId) public view returns (
        string memory name,
        uint256 age,
        string memory bloodType,
        bool isConscious,
        uint256 registrationTime,
        address patientAddress
    ) {
        address patientAddr = uniqueIdToAddress[_uniqueId];
        require(patientAddr != address(0), "No patient found with this ID");
        
        Patient memory p = patients[patientAddr];
        return (p.name, p.age, p.bloodType, p.isConscious, p.registrationTime, patientAddr);
    }
    
    // Check if unique ID is available
    function isUniqueIdAvailable(string memory _uniqueId) public view returns (bool) {
        return uniqueIdToAddress[_uniqueId] == address(0);
    }
    
    // Medical Record Management
    function addMedicalRecord(
        address _patient,
        string memory _recordHash,
        string memory _recordType
    ) public onlyHospital patientExists(_patient) {
        require(
            hasAccess(msg.sender, _patient) || !patients[_patient].isConscious,
            "No permission to add records"
        );
        
        bool isEmergency = !patients[_patient].isConscious;
        
        patientRecords[_patient].push(MedicalRecord({
            recordHash: _recordHash,
            recordType: _recordType,
            timestamp: block.timestamp,
            addedBy: msg.sender,
            isEmergency: isEmergency
        }));
        
        emit MedicalRecordAdded(_patient, _recordHash, msg.sender, block.timestamp);
        logAccess(msg.sender, _patient, string(abi.encodePacked("Added Record: ", _recordType)), isEmergency);
    }
    
    function getPatientRecordCount(address _patient) public view returns (uint256) {
        return patientRecords[_patient].length;
    }
    
    function getPatientRecord(address _patient, uint256 _index) public view 
        patientExists(_patient) 
        returns (string memory, string memory, uint256, address, bool) 
    {
        require(_index < patientRecords[_patient].length, "Record index out of bounds");
        
        MedicalRecord memory record = patientRecords[_patient][_index];
        return (
            record.recordHash,
            record.recordType,
            record.timestamp,
            record.addedBy,
            record.isEmergency
        );
    }
    
    // Permission Management
    function grantPermission(address _hospital, AccessLevel _level) public onlyPatient {
        require(hospitals[_hospital].isActive, "Hospital not registered");
        require(_level != AccessLevel.None, "Use revokePermission to remove access");
        
        permissions[msg.sender][_hospital] = _level;
        
        emit PermissionGranted(msg.sender, _hospital, _level, block.timestamp);
        logAccess(msg.sender, msg.sender, "Permission Granted", false);
    }
    
    function revokePermission(address _hospital) public onlyPatient {
        permissions[msg.sender][_hospital] = AccessLevel.None;
        
        emit PermissionRevoked(msg.sender, _hospital, block.timestamp);
        logAccess(msg.sender, msg.sender, "Permission Revoked", false);
    }
    
    function hasAccess(address _hospital, address _patient) public view returns (bool) {
        // Emergency access: all hospitals have access to unconscious patients
        if (!patients[_patient].isConscious) {
            return hospitals[_hospital].isActive;
        }
        
        // Normal access: check permissions
        return permissions[_patient][_hospital] != AccessLevel.None;
    }
    
    function getAccessLevel(address _hospital, address _patient) public view returns (AccessLevel) {
        // Emergency access: full access for unconscious patients
        if (!patients[_patient].isConscious && hospitals[_hospital].isActive) {
            return AccessLevel.Full;
        }
        
        return permissions[_patient][_hospital];
    }
    
    // Emergency Access
    function setConsciousness(address _patient, bool _isConscious) public onlyHospital patientExists(_patient) {
        require(patients[_patient].isConscious != _isConscious, "Consciousness status unchanged");
        
        patients[_patient].isConscious = _isConscious;
        
        emit ConsciousnessChanged(_patient, _isConscious, block.timestamp);
        
        if (!_isConscious) {
            emit EmergencyAccessTriggered(_patient, block.timestamp);
            logAccess(msg.sender, _patient, "Emergency Access Triggered", true);
        } else {
            logAccess(msg.sender, _patient, "Consciousness Restored", false);
        }
    }
    
    // Audit Trail
    function logAccess(address _accessor, address _patient, string memory _action, bool _wasEmergency) private {
        accessLogs[accessLogCount] = AccessLog({
            accessor: _accessor,
            patient: _patient,
            action: _action,
            timestamp: block.timestamp,
            wasEmergency: _wasEmergency
        });
        
        emit AccessLogged(accessLogCount, _accessor, _patient, _action, block.timestamp);
        accessLogCount++;
    }
    
    function getAccessLog(uint256 _logId) public view returns (
        address accessor,
        address patient,
        string memory action,
        uint256 timestamp,
        bool wasEmergency
    ) {
        require(_logId < accessLogCount, "Log ID out of bounds");
        AccessLog memory log = accessLogs[_logId];
        return (log.accessor, log.patient, log.action, log.timestamp, log.wasEmergency);
    }
    
    // View Functions
    function getPatientInfo(address _patient) public view patientExists(_patient) returns (
        string memory name,
        uint256 age,
        string memory bloodType,
        bool isConscious,
        uint256 registrationTime
    ) {
        Patient memory p = patients[_patient];
        return (p.name, p.age, p.bloodType, p.isConscious, p.registrationTime);
    }
    
    function getHospitalInfo(address _hospital) public view returns (
        string memory name,
        bool isActive,
        uint256 registrationTime
    ) {
        Hospital memory h = hospitals[_hospital];
        return (h.name, h.isActive, h.registrationTime);
    }
}

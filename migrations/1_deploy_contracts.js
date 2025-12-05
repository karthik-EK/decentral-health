const HealthcareConsortium = artifacts.require("HealthcareConsortium");

module.exports = function(deployer) {
  deployer.deploy(HealthcareConsortium);
};

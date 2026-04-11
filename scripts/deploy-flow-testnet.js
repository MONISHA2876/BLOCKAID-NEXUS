import { network } from "hardhat";

async function deployOne(ethers, contractName) {
  const factory = await ethers.getContractFactory(contractName);
  const contract = await factory.deploy();
  await contract.waitForDeployment();
  const address = await contract.getAddress();
  return { contractName, address };
}

async function main() {
  const required = ["FLOW_EVM_TESTNET_PRIVATE_KEY"];
  const missing = required.filter((key) => !process.env[key]);
  if (missing.length > 0) {
    throw new Error(`Missing environment variables: ${missing.join(", ")}`);
  }

  const { ethers } = await network.connect({
    network: "flowEvmTestnet"
  });
  const [deployer] = await ethers.getSigners();
  const balance = await ethers.provider.getBalance(deployer.address);

  console.log("Deploying with account:", deployer.address);
  console.log("Account balance:", ethers.formatEther(balance), "FLOW");

  const results = [];
  for (const contractName of [
    "ReliefAidToken",
    "BeneficiaryRegistry",
    "ReliefTransactionLogger"
  ]) {
    const deployed = await deployOne(ethers, contractName);
    results.push(deployed);
    console.log(`${deployed.contractName} deployed to: ${deployed.address}`);
  }

  console.log("\nDeployment complete:");
  for (const item of results) {
    console.log(`- ${item.contractName}: ${item.address}`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

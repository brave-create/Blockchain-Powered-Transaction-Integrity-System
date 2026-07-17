const path = require('path');
const fs = require('fs-extra');
const solc = require('solc');

const contractPath = path.resolve(__dirname, 'contracts', 'LoanPlatform.sol');
const source = fs.readFileSync(contractPath, 'utf8');

const input = {
    language: 'Solidity',
    sources: {
        'LoanPlatform.sol': {
            content: source,
        },
    },
    settings: {
        outputSelection: {
            '*': {
                '*': ['*'],
            },
        },
    },
};

console.log('Compiling contract...');
const output = JSON.parse(solc.compile(JSON.stringify(input)));

if (output.errors) {
    output.errors.forEach(err => console.error(err.formattedMessage));
}

const contract = output.contracts['LoanPlatform.sol']['LoanPlatform'];

fs.writeFileSync(
    path.resolve(__dirname, 'ContractABI.json'),
    JSON.stringify(contract.abi, null, 2)
);

// We won't overwrite ContractConfig.js unless needed, as user says "retain current setup".
// We will just place the ABI in ContractABI.json.
console.log('ABI generated successfully in ContractABI.json');

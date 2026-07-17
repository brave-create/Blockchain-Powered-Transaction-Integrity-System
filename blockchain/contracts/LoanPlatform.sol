// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title LoanPlatform
 * @dev Immutable transaction ledger for fintech micro-loans. 
 * Integrates IPFS hashes for off-chain ML transparency records.
 */
contract LoanPlatform {
    
    address public owner;

    struct LoanRecord {
        string loanId;
        string borrowerId;
        string borrowerName;
        bool approved;
        string decision;
        string explanation;
        string blockchainHash; // Unique deterministic hash 
        string ipfsHash;       // Pointer to ML JSON breakdown
        uint256 timestamp;
    }

    mapping(string => LoanRecord) private loanRecords;
    
    event LoanRecorded(
        string indexed loanId, 
        string indexed borrowerId, 
        bool approved, 
        string ipfsHash,
        uint256 timestamp
    );

    modifier onlyOwner() {
        require(msg.sender == owner, "Unauthorized: Only Platform Administrator can record");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    /**
     * @dev Records an immutable loan decision to the ledger
     */
    function recordLoanDecision(
        string memory _loanId,
        string memory _borrowerId,
        string memory _borrowerName,
        bool _approved,
        string memory _decision,
        string memory _explanation,
        string memory _blockchainHash,
        string memory _ipfsHash
    ) public onlyOwner {
        require(bytes(loanRecords[_loanId].loanId).length == 0, "Loan ID already recorded");

        loanRecords[_loanId] = LoanRecord({
            loanId: _loanId,
            borrowerId: _borrowerId,
            borrowerName: _borrowerName,
            approved: _approved,
            decision: _decision,
            explanation: _explanation,
            blockchainHash: _blockchainHash,
            ipfsHash: _ipfsHash,
            timestamp: block.timestamp
        });

        emit LoanRecorded(_loanId, _borrowerId, _approved, _ipfsHash, block.timestamp);
    }

    /**
     * @dev Fetches the primary integrity record for Audit Trails
     */
    function getLoanRecord(string memory _loanId) public view returns (
        string memory borrowerName,
        bool approved,
        string memory decision,
        string memory explanation,
        string memory blockchainHash,
        string memory ipfsHash,
        uint256 timestamp
    ) {
        require(bytes(loanRecords[_loanId].loanId).length != 0, "Record not found");
        LoanRecord memory record = loanRecords[_loanId];
        
        return (
            record.borrowerName,
            record.approved,
            record.decision,
            record.explanation,
            record.blockchainHash,
            record.ipfsHash,
            record.timestamp
        );
    }
}

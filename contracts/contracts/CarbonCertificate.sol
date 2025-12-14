// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract CarbonCertificate is ERC721URIStorage, Ownable {
    uint256 private _tokenIdCounter;
    
    struct CertificateData {
        uint256 projectId;
        uint256 carbonAmount;
        uint256 issuedAt;
        bool retired;
    }
    
    mapping(uint256 => CertificateData) public certificates;
    
    event CertificateMinted(
        uint256 indexed tokenId,
        address indexed to,
        uint256 projectId,
        uint256 carbonAmount,
        string metadataURI
    );
    
    event CertificateRetired(uint256 indexed tokenId);
    
    constructor(address initialOwner) ERC721("CarbonCertificate", "CCERT") Ownable(initialOwner) {}
    
    function mintCertificate(
        address to,
        uint256 projectId,
        uint256 amount,
        string memory metadataURI
    ) public onlyOwner returns (uint256) {
        uint256 tokenId = _tokenIdCounter++;
        _safeMint(to, tokenId);
        _setTokenURI(tokenId, metadataURI);
        
        certificates[tokenId] = CertificateData({
            projectId: projectId,
            carbonAmount: amount,
            issuedAt: block.timestamp,
            retired: false
        });
        
        emit CertificateMinted(tokenId, to, projectId, amount, metadataURI);
        return tokenId;
    }
    
    function retireCertificate(uint256 tokenId) public {
        require(ownerOf(tokenId) == msg.sender, "Not the owner");
        require(!certificates[tokenId].retired, "Already retired");
        
        certificates[tokenId].retired = true;
        emit CertificateRetired(tokenId);
    }
    
    function getCertificateData(uint256 tokenId) public view returns (
        uint256 projectId,
        uint256 carbonAmount,
        uint256 issuedAt,
        bool retired
    ) {
        CertificateData memory cert = certificates[tokenId];
        return (cert.projectId, cert.carbonAmount, cert.issuedAt, cert.retired);
    }
}


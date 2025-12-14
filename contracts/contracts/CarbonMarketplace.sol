// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/IERC721.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

contract CarbonMarketplace is Ownable, ReentrancyGuard {
    IERC721 public nftContract;
    IERC20 public tokenContract;
    
    struct Listing {
        address seller;
        uint256 price;
        bool active;
    }
    
    mapping(uint256 => Listing) public listings;
    mapping(address => uint256) public pendingWithdrawals;
    
    event Listed(uint256 indexed tokenId, uint256 price);
    event Unlisted(uint256 indexed tokenId);
    event Purchased(uint256 indexed tokenId, address indexed buyer, uint256 price);
    
    constructor(
        address _nftContract,
        address _tokenContract,
        address initialOwner
    ) Ownable(initialOwner) {
        nftContract = IERC721(_nftContract);
        tokenContract = IERC20(_tokenContract);
    }
    
    function listNFT(uint256 tokenId, uint256 price) public {
        require(nftContract.ownerOf(tokenId) == msg.sender, "Not the owner");
        require(price > 0, "Price must be greater than 0");
        require(!listings[tokenId].active, "Already listed");
        
        listings[tokenId] = Listing({
            seller: msg.sender,
            price: price,
            active: true
        });
        
        emit Listed(tokenId, price);
    }
    
    function unlist(uint256 tokenId) public {
        require(listings[tokenId].active, "Not listed");
        require(listings[tokenId].seller == msg.sender, "Not the seller");
        
        delete listings[tokenId];
        
        emit Unlisted(tokenId);
    }
    
    function buyNFT(uint256 tokenId) public nonReentrant {
        Listing memory listing = listings[tokenId];
        require(listing.active, "Not for sale");
        require(listing.seller != msg.sender, "Cannot buy your own NFT");
        
        uint256 price = listing.price;
        
        // Transfer ERC20 tokens from buyer to seller
        require(
            tokenContract.transferFrom(msg.sender, listing.seller, price),
            "Token transfer failed"
        );
        
        // Transfer NFT ownership
        nftContract.safeTransferFrom(listing.seller, msg.sender, tokenId);
        
        // Remove listing
        delete listings[tokenId];
        
        emit Purchased(tokenId, msg.sender, price);
    }
    
    function withdrawFunds() public {
        uint256 amount = pendingWithdrawals[msg.sender];
        require(amount > 0, "No funds to withdraw");
        
        pendingWithdrawals[msg.sender] = 0;
        require(tokenContract.transfer(msg.sender, amount), "Transfer failed");
    }
}


// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract RealEstate {
    struct Transaction {
        address from;     // seller
        address to;       // buyer
        uint timestamp;   // block timestamp
        uint price;       // price in Wei
    }

    struct Property {
        uint id;
        string location;
        uint price;      // price in Wei
        address owner;
        bool forSale;
        Transaction[] transactions;
    }

    uint public propertyCount = 0;
    mapping(uint => Property) public properties;

    address public notary;
    address public contractOwner;

    event PropertyAdded(uint indexed id, string location, uint price);
    event PropertyForSale(uint indexed id, uint price);
    event PropertySold(uint indexed id, address newOwner, uint price);

    modifier onlyNotary() {
        require(msg.sender == notary, "Only notary can execute this");
        _;
    }

    constructor(address _notary) {
        require(_notary != address(0), "Invalid notary address");
        contractOwner = msg.sender;
        notary = _notary;
    }

    function addProperty(string memory _location, uint _price) public onlyNotary {
        propertyCount++;
        Property storage newProperty = properties[propertyCount];
        newProperty.id = propertyCount;
        newProperty.location = _location;
        newProperty.price = _price;
        newProperty.owner = notary;
        newProperty.forSale = false;

        // Add initial transaction: from notary to notary (initial registration)
        newProperty.transactions.push(Transaction({
            from: notary,
            to: notary,
            timestamp: block.timestamp,
            price: _price
        }));

        emit PropertyAdded(propertyCount, _location, _price);
    }

    function setForSale(uint _id, uint _price) public {
        require(_id > 0 && _id <= propertyCount, "Property does not exist");
        require(properties[_id].owner == msg.sender, "Not the owner");

        properties[_id].forSale = true;
        properties[_id].price = _price;

        emit PropertyForSale(_id, _price);
    }

    function buyProperty(uint _id) public payable {
        require(_id > 0 && _id <= propertyCount, "Property does not exist");
        Property storage prop = properties[_id];

        require(prop.forSale, "Property not for sale");
        require(msg.value == prop.price, "Incorrect ETH sent"); // price is already in Wei

        address previousOwner = prop.owner;

        if (previousOwner != address(0)) {
            payable(previousOwner).transfer(msg.value);
        }

        // Add transaction with correct from/to/timestamp
        prop.transactions.push(Transaction({
            from: previousOwner,
            to: msg.sender,
            timestamp: block.timestamp,
            price: prop.price
        }));

        prop.owner = msg.sender;
        prop.forSale = false;

        emit PropertySold(_id, msg.sender, prop.price);
    }

    function getProperty(uint _id) public view returns (uint, string memory, uint, address, bool) {
        require(_id > 0 && _id <= propertyCount, "Property does not exist");
        Property storage prop = properties[_id];
        return (prop.id, prop.location, prop.price, prop.owner, prop.forSale);
    }

    function getTransactionHistory(uint _id) public view returns (Transaction[] memory) {
        require(_id > 0 && _id <= propertyCount, "Property does not exist");
        return properties[_id].transactions;
    }

    function getPropertyCount() public view returns (uint) {
        return propertyCount;
    }

    function test() public pure returns (string memory) {
        return "RealEstate contract is working!";
    }
}

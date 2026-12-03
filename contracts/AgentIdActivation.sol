// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface IAgentIdRegistry {
    function ownerOf(uint256 tokenId) external view returns (address);
}

/// @notice Non-custodial activation for the Decision Check receipt workflow.
contract AgentIdActivation {
    address public constant REGISTRY = 0x60B9262456dE011F7d15a54CdD8c48bAaa8B022F;
    mapping(address => mapping(uint256 => bool)) public activated;
    error WrongChain();
    error WrongOwner();
    error AlreadyActivated();
    event Activated(address indexed wallet, uint256 indexed tokenId);

    constructor() {
        if (block.chainid != 56) revert WrongChain();
    }

    function activate(uint256 tokenId) external {
        if (IAgentIdRegistry(REGISTRY).ownerOf(tokenId) != msg.sender) revert WrongOwner();
        if (activated[msg.sender][tokenId]) revert AlreadyActivated();
        activated[msg.sender][tokenId] = true;
        emit Activated(msg.sender, tokenId);
    }

    function hasAccess(address wallet, uint256 tokenId) external view returns (bool) {
        if (!activated[wallet][tokenId]) return false;
        (bool ok, bytes memory result) =
            REGISTRY.staticcall(abi.encodeCall(IAgentIdRegistry.ownerOf, (tokenId)));
        return ok && result.length == 32 && abi.decode(result, (uint256)) == uint160(wallet);
    }
}

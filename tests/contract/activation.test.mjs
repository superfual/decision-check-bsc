import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { BrowserProvider, ContractFactory } from 'ethers';
import ganache from 'ganache';
import solc from 'solc';

const source = await fs.readFile(new URL('../../contracts/AgentIdActivation.sol', import.meta.url), 'utf8');
const mock = `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;
contract RegistryMock {
    mapping(uint256 => address) private owners;
    function setOwner(uint256 id, address value) external { owners[id] = value; }
    function ownerOf(uint256 id) external view returns (address) {
        require(owners[id] != address(0));
        return owners[id];
    }
}`;
const compiled = JSON.parse(solc.compile(JSON.stringify({
    language: 'Solidity',
    sources: {'AgentIdActivation.sol': {content: source}, 'RegistryMock.sol': {content: mock}},
    settings: { outputSelection: {'*': {'*': ['abi', 'evm.bytecode.object', 'evm.deployedBytecode.object']}} },
})));
assert.deepEqual((compiled.errors ?? []).filter(error => error.severity === 'error'), []);
const activation = compiled.contracts['AgentIdActivation.sol'].AgentIdActivation;
const registry = compiled.contracts['RegistryMock.sol'].RegistryMock;
const sim = ganache.provider({chain: {chainId: 56}, logging: {quiet: true}});
const provider = new BrowserProvider(sim);
const holder = await provider.getSigner(0);
const outsider = await provider.getSigner(1);
const user = await holder.getAddress();
const other = await outsider.getAddress();
const app = await new ContractFactory(activation.abi, activation.evm.bytecode.object, holder).deploy();
await app.waitForDeployment();
const addr = await app.REGISTRY();
await provider.send('evm_setAccountCode', [addr, '0x'+registry.evm.deployedBytecode.object]);
const reg = new (await import('ethers')).Contract(addr, registry.abi, holder);
await (await reg.setOwner(0n, user)).wait();
await (await reg.setOwner(5n, other)).wait();
await (await reg.setOwner(7n, user)).wait();

assert.equal(await app.hasAccess(user, 0n), false);
await assert.rejects(app.connect(outsider).activate.staticCall(0n), /WrongOwner/);
await assert.rejects(app.activate.staticCall(5n), /WrongOwner/);
await assert.rejects(app.activate.staticCall(6n));
await assert.rejects(app.activate.staticCall(7n, {value:1n}));
const receipt = await (await app.activate(0n)).wait();
assert.equal(receipt.status, 1);
const event = app.interface.parseLog(receipt.logs[0]);
assert.equal(event.name, 'Activated');
assert.equal(event.args.wallet, user);
assert.equal(event.args.tokenId, 0n);
assert.equal(await app.hasAccess(user, 0n), true);
assert.equal(await app.hasAccess(other, 0n), false);
await assert.rejects(app.activate.staticCall(0n), /AlreadyActivated/);
await (await reg.setOwner(0n, other)).wait();
assert.equal(await app.hasAccess(user, 0n), false);
assert.equal(await app.hasAccess(other, 0n), false);
await (await reg.setOwner(0n, user)).wait();
await provider.send('evm_setAccountCode', [addr, '0x']);
assert.equal(await app.hasAccess(user, 0n), false);
const wrongChain = ganache.provider({chain: {chainId: 97}, logging: {quiet: true}});
try {
    const signer = await new BrowserProvider(wrongChain).getSigner();
    await assert.rejects(new ContractFactory(activation.abi, activation.evm.bytecode.object, signer).deploy());
} finally {
    await wrongChain.disconnect();
    await sim.disconnect();
}
console.log('PASS holder, wrong owner/id, no value, event, duplicate, revoked ownership, missing registry, wrong chain');

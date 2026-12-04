import assert from 'node:assert/strict';
import { generateKeyPairSync, sign } from 'node:crypto';
import { createBrowserAccess } from '../../service/browser-access.mjs';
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
// The browser verifier is pinned to the public deployment address. Copy the exact
// deployed code there on this isolated chain to exercise the real call encoding.
const { ACTIVATION } = await import('../../service/access.mjs');
await provider.send('evm_setAccountCode',[ACTIVATION,await provider.getCode(await app.getAddress())]);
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
// Exercise a fresh holder and reject a copied activation from a different key.
await provider.send('evm_setAccountCode',[addr,'0x'+registry.evm.deployedBytecode.object]);
const {id,Contract}=await import('ethers');
const activationView=new Contract(ACTIVATION,activation.abi,provider);
await (await reg.setOwner(id('newholder'),user)).wait();
function browserKey(){
    const pair=generateKeyPairSync('ec',{namedCurve:'prime256v1'});
    const {x,y}=pair.publicKey.export({format:'jwk'});
    const publicKey=Buffer.concat([Buffer.from([4]),Buffer.from(x,'base64url'),Buffer.from(y,'base64url')]).toString('base64url');
    return {publicKey,sign:message=>sign('sha256',Buffer.from(message),{key:pair.privateKey,dsaEncoding:'ieee-p1363'}).toString('base64url')};
}
const web=createBrowserAccess({audience:'https://decision-check.example',rpc:(method,params)=>provider.send(method,params),hasAccess:(wallet,tokenId)=>activationView.hasAccess(wallet,tokenId)});
const key=browserKey();
const enrollment={wallet:user,handle:'newholder',publicKey:key.publicKey};
const plan=await web.activation(enrollment);
const boundTx=await (await holder.sendTransaction({to:plan.to,data:plan.inputData,value:0})).wait();
assert.equal(boundTx.status,1);
assert.equal((await web.discover(enrollment)).txHash,boundTx.hash);
const attacker=browserKey();
assert.equal((await web.discover({...enrollment,publicKey:attacker.publicKey})).txHash,null);
assert.equal((await web.discover(enrollment)).txHash,boundTx.hash);
assert.equal((await web.discover({...enrollment,publicKey:attacker.publicKey})).txHash,null);
const stolen=web.challenge({...enrollment,publicKey:attacker.publicKey,txHash:boundTx.hash});
await assert.rejects(web.authenticate({nonce:stolen.nonce,signature:attacker.sign(stolen.message)}),/ACTIVATION_LINK_NOT_CONFIRMED/);
const challenge=web.challenge({...enrollment,txHash:boundTx.hash});
const signature=key.sign(challenge.message);
const session=await web.authenticate({nonce:challenge.nonce,signature});
assert.equal(await web.owner(session.token),user);
await assert.rejects(web.authenticate({nonce:challenge.nonce,signature}),/CHALLENGE_EXPIRED_OR_USED/);
console.log('PASS unchanged activation bytecode accepts appended commitment; only its browser key opens a session');
await assert.rejects(web.activation({...enrollment,mode:'relink'}),/RELINK_DISABLED/);
const migration=createBrowserAccess({audience:'https://decision-check.example',allowRelink:true,rpc:(method,params)=>provider.send(method,params),hasAccess:(wallet,tokenId)=>activationView.hasAccess(wallet,tokenId)});
const replacement=browserKey();
const relink={...enrollment,mode:'relink',publicKey:replacement.publicKey};
const relinkPlan=await migration.activation(relink);
const relinkTx=await (await holder.sendTransaction({to:relinkPlan.to,data:relinkPlan.inputData,value:0})).wait();
assert.equal(relinkTx.logs.length,0);
const relinkChallenge=migration.challenge({...relink,txHash:relinkTx.hash});
const relinkSession=await migration.authenticate({nonce:relinkChallenge.nonce,signature:replacement.sign(relinkChallenge.message)});
assert.equal(await migration.owner(relinkSession.token),user);
const invalidRelink=migration.challenge({...relink,txHash:boundTx.hash});
await assert.rejects(migration.authenticate({nonce:invalidRelink.nonce,signature:replacement.sign(invalidRelink.message)}),/ACTIVATION_LINK_NOT_CONFIRMED/);
console.log('PASS existing holder links a browser without reactivation');
const wrongChain = ganache.provider({chain: {chainId: 97}, logging: {quiet: true}});
try {
    const signer = await new BrowserProvider(wrongChain).getSigner();
    await assert.rejects(new ContractFactory(activation.abi, activation.evm.bytecode.object, signer).deploy());
} finally {
    await wrongChain.disconnect();
    await sim.disconnect();
}
console.log('PASS holder, wrong owner/id, no value, event, duplicate, revoked ownership, missing registry, wrong chain');

import {ACTIVATION} from './access.mjs';

// Verified receipts, including the project wallet. See docs/HACKATHON-WALLET-EVIDENCE.md.
const verifiedWallets=[
    "0x095ed8ede3da52a3645832f47e5af26c739d98c8",
    "0x47bc39c4e6115bdd16774dcab54ba31df9a737cb",
    "0xe45873bf16f1a0ac80bcd53a99ef2b7931f3b19b",
    "0x705d5c853778a9df395eb677dfd8e0d9f5447704",
    "0x45ad956eda50e1d8ea97ef800e9b58153766b94f",
    "0x05122ac42d8cced0531656112c712acb9b417e70",
    "0xfce84d0eb02c8d451a5a8efe7f8d7cb6f5bc784a",
    "0x52b1437d918ad239987f26614eb6f15697503932",
    "0x3cb6a38f11025ff599ce098429b227961616b214",
    "0xba750bc91a0cb7425e8ec2bd9528961efcf8932a",
    "0x95313f18f6eac976c41f6abb2e4d2ef901190a9a",
    "0xbd70b226cccb234819fc6539a52c602fdac40239",
    "0xef3ea6d15b49c9be9290f252ee8b5ee3156f96dc",
    "0x99f4d12717f6b70dd59c67b9c325c3f5963e1f74",
    "0x6729f2bcbe6672f9d1d5b000b88f61160d0a8c92",
    "0xe6b1876baadbaefb9f39eb89109b5402491e2fd7",
    "0xf67f98d2997f76ff0644123d35e6622b69a308c2",
    "0x164606a7fcaddb5ecb460dda1c1e6ad29dd46771",
    "0x0ac1c9e032b9c3cffcfdbeb22b6e5a1dfab14617",
    "0x6197d5fea904483ddd492e52b0d8929e559b4d4a",
    "0x6b09d57b4115ab553b07b9aabc5f9bf8980c8020",
    "0x87de3fd61a8f01894c9e81395e7f318f303ef0f8",
    "0xf6a5f395795821a8bf22ff0631b722254d546658",
    "0x3981ffa59a3097f0966f913fa2c37b719e91cd14",
    "0xd722025da48529a23327e64b64e87b606c12c6fa",
    "0x8a2dcf1a5799bd610eb9ed1b1445b1d7cf4d1360",
    "0x817a0fc7f104d42fa0793f2fc85ec6e2faeb7083",
    "0x9b8f5762af96c3c0566a7cc40431b099038348be",
    "0x9eaf7efdc1a5f8a7c71f7c0a5b3bd3bb76fab84f",
    "0xc98c3a72157173f1ba99604ee9fb010122cc6225",
    "0x703328ec73b0cd27b5bc3d7ad79a148260486e67"
];
const topic='0xcffdf6de62e8d9ae544ba4c36565fe4bcef3c1a96f174abbe6c56e25e2b220ed';
const hex=block=>'0x'+block.toString(16);

export function createActivationCount(rpc){
    const wallets=new Set(verifiedWallets);
    let cursor=137992895;
    let nextRefresh=0;
    let refresh;
    async function update(){
        const head=await rpc('eth_blockNumber',[]);
        if(typeof head!=='string'||!/^0x[\da-f]+$/i.test(head))throw new Error('Invalid BSC head');
        const confirmed=Number.parseInt(head,16)-20;
        // Bound RPC work per refresh and resume from the last successful range.
        for(let batch=0;cursor<confirmed&&batch<12;batch++){
            const end=Math.min(cursor+1000,confirmed);
            const logs=await rpc('eth_getLogs',[{address:ACTIVATION,topics:[topic],fromBlock:hex(cursor+1),toBlock:hex(end)}]);
            if(!Array.isArray(logs))throw new Error('Invalid activation logs');
            for(const log of logs){
                const holder=log.topics?.[1];
                const block=Number.parseInt(log.blockNumber,16);
                if(log.removed!==true&&block>cursor&&block<=end&&log.address?.toLowerCase()===ACTIVATION.toLowerCase()&&
                    log.topics?.[0]===topic&&/^0x0{24}[\da-f]{40}$/i.test(holder)){
                    wallets.add('0x'+holder.slice(-40).toLowerCase());
                }
            }
            cursor=end;
        }
    }
    return function activationCount(){
        if(!refresh&&Date.now()>=nextRefresh){
            refresh=update().catch(err=>console.warn('Activation count refresh:',err.message)).finally(()=>{
                nextRefresh=Date.now()+15_000;
                refresh=undefined;
            });
        }
        return {count:wallets.size,throughBlock:cursor};
    };
}

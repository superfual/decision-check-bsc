import {createHash,randomUUID} from 'node:crypto';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {AccessError} from './access.mjs';

export function createReceipts(directory) {
    return {
        async save(wallet, analysis) {
            const payload=JSON.stringify(analysis);
            if(!payload || Buffer.byteLength(payload)>1_000_000) throw new AccessError('INVALID_RECEIPT',400);
            const receiptId=randomUUID();
            const receipt={schema:'decision-check.receipt.v1',receiptId,
                createdAt:new Date().toISOString(),encoding:'utf8-json-exact',
                sha256:createHash('sha256').update(payload,'utf8').digest('hex'),payload};
            await mkdir(directory,{recursive:true,mode:0o700});
            const file=path.join(directory,receiptId+'.json');
            await writeFile(file,JSON.stringify({wallet,receipt}),{flag:'wx',mode:0o600});
            return receipt;
        },
        async get(wallet, receiptId) {
            if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(receiptId)) {
                throw new AccessError('RECEIPT_NOT_FOUND',404);
            }
            let stored;
            try { stored=JSON.parse(await readFile(path.join(directory,receiptId+'.json'),'utf8')); }
            catch(err) { if(err.code!=='ENOENT') throw err; }
            if(!stored || stored.wallet!==wallet) throw new AccessError('RECEIPT_NOT_FOUND',404);
            return stored.receipt;
        }
    };
}

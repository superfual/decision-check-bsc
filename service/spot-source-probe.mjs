export async function probeBinanceSpot(){
    const intervals=new Set(['1h','4h','1d']);
    const seen=new Set();
    const socket=new WebSocket('wss://data-stream.binance.vision/stream?streams=bnbusdt@kline_1h/bnbusdt@kline_4h/bnbusdt@kline_1d');
    const timer=setTimeout(()=>{console.info('Spot probe stream timeout:',[...seen]);socket.close();},10000);
    socket.addEventListener('message',event=>{
        const k=JSON.parse(event.data).data?.k;
        if(k?.s!=='BNBUSDT'||!intervals.has(k.i)||seen.has(k.i))return;
        seen.add(k.i);
        console.info('Spot probe stream:',k.s,k.i,'closed=',k.x);
        if(seen.size===intervals.size)socket.close();
    });
    socket.addEventListener('error',()=>console.warn('Spot probe stream connection failed'));
    socket.addEventListener('close',()=>clearTimeout(timer));
    const date=new Date(Date.now()-2*86400000).toISOString().slice(0,10);
    const result=await fetch('https://data.binance.vision/data/spot/daily/klines/BNBUSDT/1h/BNBUSDT-1h-'+date+'.zip.CHECKSUM',{signal:AbortSignal.timeout(8000)});
    console.info('Spot probe archive:',date,result.status,result.ok&&/^[a-f0-9]{64}\s/i.test(await result.text()));
}

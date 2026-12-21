// The source score is owned by the server. The browser retains only the
// return ticket issued after that specific journey and its display value.
function rescueDesk({request,ordered,canPublish,upload}){
 const connectionKey='senari-17.change.23';
 const pending=new WeakMap();
 const ttl=30*86400000;
 let transit=false,busy=false;
 function announce(){
   window.dispatchEvent(new Event('senari-connection'))
 }
 function connection(){
   if(!canPublish)return null;
   try{
     const q=JSON.parse(localStorage.getItem(connectionKey)||'null');
     if(q&&typeof q.receipt==='string'&&q.receipt.length===36&&Number.isSafeInteger(q.points)&&q.issued>Date.now()-ttl)return q
   }catch{}
   return null
 }
 function reset(){
   transit=busy=false;announce()
 }
 function clear(receipt){
   if(!canPublish)return;
   if(receipt&&connection()?.receipt!==receipt)return;
   try{localStorage.removeItem(connectionKey)}catch{}
   reset()
 }
 function preparing(){
   transit=false;busy=true;announce()
 }
 function arrive(data,play,active){
   if(!canPublish||!play.won||play.course!==6||!data.connection)return;
   const local=connection();
   if(!local||local.issued<=data.connection.issued){
     try{localStorage.setItem(connectionKey,JSON.stringify(data.connection))}catch{}
   }
   if(active){
     busy=false;
     if(connection()?.receipt===data.connection.receipt){
       transit=true;announce()
     }else reset()
   }
 }
 function depart(course,joining){
   const linked=joining&&connection();
   const ticket={course,receipt:linked?.receipt||'',first:linked?.points||0};
   if(!canPublish||joining&&!linked)return ticket;
   const work=ordered(async()=>{
     const body=linked?{course,connection:linked.receipt}:{course};
     for(let i=0;i<2;i++)try{
       const start=await request('begin',body);
       ticket.receipt=start.receipt;ticket.first=start.first||0;
       return ticket.receipt
     }catch(e){
       if(e.message==='departure'){
         if(linked)clear(linked.receipt);ticket.receipt='';return ''
       }
     }
     return ''
   });
   pending.set(ticket,work);
   return ticket
 }
 async function publish(ticket,play){
   if(!ticket||ticket.course!==play.course)throw Error('departure');
   const receipt=await (pending.get(ticket)||ticket.receipt);
   if(!receipt)throw Error('departure');
   const record={receipt,when:Date.now(),play};
   return ordered(async()=>{
     try{
       const result=await upload(record);
       if(result.crossing)clear(receipt);
       return result
     }catch(e){
       if(e.message==='departure'&&ticket.first)clear(receipt);
       throw e
     }
   })
 }
 return {connection,preparing,arrive,depart,publish,clear,reset,
   boarding:()=>busy,transferring:()=>transit&&!!connection()}
}

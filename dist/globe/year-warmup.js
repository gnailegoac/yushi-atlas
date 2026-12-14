// This file and the complete warmup plan are downloaded after the first map.
window.startAtlasYearWarmup = function(plan){
  const online=window.ATLAS_ONLINE;
  let queue=plan, index=0, retry=[], backoff=5000;
  online.nextWarmGroup=async()=>{
    while(index<queue.length){
      const item=queue[index++], [file,provides,requires=[]]=item;
      if(!provides.length && online.hasFile(file))continue;
      try{
        const covered=provides.length && provides.every(online.hasFile);
        const waiting=!covered && !requires.every(online.hasFile);
        // Download the unique rows even if a prior batch failed. Do not offer
        // a partial set to foreground lookups. On retry the rows are cached.
        await online.warmGroup(file,waiting?[]:provides);
        if(waiting)retry.push(item);
        if(covered)continue;
      }catch{
        retry.push(item);
      }
      return 350;
    }
    if(!retry.length)return null;
    queue=retry;retry=[];index=0;
    const wait=backoff;
    backoff=Math.min(300000,backoff*2);
    return wait;
  };
};

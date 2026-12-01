// Only the selected browser profile can reuse a remembered portrait.
async function store<T>(mode: IDBTransactionMode, operation:(s:IDBObjectStore)=>IDBRequest<T>) {
  return new Promise<T>((resolve,reject)=>{
    const open=indexedDB.open('shrine-private-review',1)
    open.onupgradeneeded=()=>open.result.createObjectStore('input')
    open.onerror=()=>reject(open.error)
    open.onsuccess=()=>{
      const db=open.result, tx=db.transaction('input',mode), request=operation(tx.objectStore('input'))
      tx.oncomplete=()=>{db.close();resolve(request.result)}
      tx.onabort=()=>{db.close();reject(tx.error)}
    }
  })
}
export const restorePortrait=()=>store<File|undefined>('readonly',s=>s.get('portrait'))
export const rememberPortrait=(file:File)=>store('readwrite',s=>s.put(file,'portrait'))
export const forgetPortrait=()=>store('readwrite',s=>s.delete('portrait'))

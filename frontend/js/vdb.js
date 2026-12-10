// 14-WORK · Vacantes (9-dic-2026): capa de datos del tablero, copiada tal cual de js/jobs.js (5-JOB, unido a 14-WORK).
// Las vacantes viven en localStorage 'da_vacancies' y en la tabla 'vacancies' de Supabase (CLOUD.push/remove).
const VDB={
  KEY:'da_vacancies',
  getAll(){try{return JSON.parse(localStorage.getItem(this.KEY)||'[]');}catch(e){return[];}},
  save(v){
    v.updated_at=new Date().toISOString();
    const all=this.getAll();const idx=all.findIndex(x=>x.id===v.id);if(idx>=0)all[idx]=v;else all.push(v);localStorage.setItem(this.KEY,JSON.stringify(all));
    if(window.CLOUD)CLOUD.push('vacancies',v);
    return v;
  },
  get(id){return this.getAll().find(x=>x.id===id)||null;},
  del(id){
    localStorage.setItem(this.KEY,JSON.stringify(this.getAll().filter(x=>x.id!==id)));
    if(window.CLOUD)CLOUD.remove('vacancies',id);
  },
  updateStatus(id,status){const all=this.getAll();const v=all.find(x=>x.id===id);if(v){v.status=status;if(status==='applied'&&!v.appliedDate)v.appliedDate=Date.now();v.updated_at=new Date().toISOString();localStorage.setItem(this.KEY,JSON.stringify(all));if(window.CLOUD)CLOUD.push('vacancies',v);}},
  updateNotes(id,notes){const all=this.getAll();const v=all.find(x=>x.id===id);if(v){v.notes=notes;v.updated_at=new Date().toISOString();localStorage.setItem(this.KEY,JSON.stringify(all));if(window.CLOUD)CLOUD.push('vacancies',v);}}
};

import { create } from 'zustand';
interface Toast { id:string; message:string; type:'success'|'error'|'warning'; }
interface UiStore {
  openModals: Record<string,boolean>;
  openModal:(id:string)=>void; closeModal:(id:string)=>void;
  toasts:Toast[]; addToast:(msg:string,type?:Toast['type'])=>void; removeToast:(id:string)=>void;
  sidebarOpen:boolean; toggleSidebar:()=>void;
}
export const useUiStore = create<UiStore>((set) => ({
  openModals: {},
  openModal: (id) => set(s=>({openModals:{...s.openModals,[id]:true}})),
  closeModal: (id) => set(s=>({openModals:{...s.openModals,[id]:false}})),
  toasts: [],
  addToast: (message, type='success') => {
    const id = Math.random().toString(36).slice(2);
    set(s=>({toasts:[...s.toasts,{id,message,type}]}));
    setTimeout(()=>set(s=>({toasts:s.toasts.filter(t=>t.id!==id)})),3000);
  },
  removeToast: (id) => set(s=>({toasts:s.toasts.filter(t=>t.id!==id)})),
  sidebarOpen: true,
  toggleSidebar: () => set(s=>({sidebarOpen:!s.sidebarOpen})),
}));

import { useMemo, useState } from 'react';
import { BadgeCheck, Crown, Code2, Shield, Sparkles, Send, Plus, Search, MessageCircle, CircleUserRound, Camera, Phone, Video, ArrowLeft } from 'lucide-react';
import { ProfileBadges, type ProfileBadgeKind } from './ProfileBadges';

type DemoMessage = { id: number; from: 'me' | 'them'; text: string; time: string };
type DemoChat = { id: string; name: string; initials: string; color: string; badges: ProfileBadgeKind[]; preview: string; messages: DemoMessage[] };

const seedChats: DemoChat[] = [
  { id: 'luna', name: 'Luna', initials: 'L', color: '#b28be8', badges: ['verified'], preview: '¡Hola! ¿Cómo estás?', messages: [{ id: 1, from: 'them', text: '¡Hola! ¿Cómo estás?', time: '10:24' }, { id: 2, from: 'me', text: '¡Todo bien! Probando Nearside ✨', time: '10:25' }] },
  { id: 'alex', name: 'Alex Developer', initials: 'A', color: '#4e9bd8', badges: ['developer', 'staff'], preview: 'La demo se ve genial', messages: [{ id: 1, from: 'them', text: 'La demo se ve genial', time: '09:48' }] },
  { id: 'mia', name: 'Mia', initials: 'M', color: '#d887a8', badges: ['premium'], preview: '¿Viste mi estado?', messages: [{ id: 1, from: 'them', text: '¿Viste mi estado?', time: 'Ayer' }] },
  { id: 'owner', name: 'Miwa', initials: 'M', color: '#5d9c88', badges: ['founder', 'verified'], preview: 'Notas personales', messages: [{ id: 1, from: 'me', text: 'Este es un entorno de prueba.', time: 'Ayer' }] },
];

const demoStatuses = [
  { name: 'Luna', color: '#b28be8', text: 'Un día bonito ✨', time: 'hace 2 h' },
  { name: 'Alex', color: '#4e9bd8', text: 'Construyendo cosas nuevas', time: 'hace 5 h' },
  { name: 'Mia', color: '#d887a8', text: '🌸', time: 'hace 8 h' },
];

export function DemoApp() {
  const [chats, setChats] = useState(seedChats);
  const [active, setActive] = useState<string | null>(null);
  const [tab, setTab] = useState<'chats' | 'status' | 'profile'>('chats');
  const [draft, setDraft] = useState('');
  const [search, setSearch] = useState('');
  const [statusText, setStatusText] = useState('');
  const [notice, setNotice] = useState('');
  const current = chats.find((chat) => chat.id === active) ?? null;
  const visible = useMemo(() => chats.filter((chat) => chat.name.toLowerCase().includes(search.toLowerCase())), [chats, search]);

  function send() {
    const text = draft.trim();
    if (!text || !active) return;
    setChats((old) => old.map((chat) => chat.id !== active ? chat : {
      ...chat, preview: text,
      messages: [...chat.messages, { id: Date.now(), from: 'me', text, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }],
    }));
    setDraft('');
  }

  return (
    <div className="min-h-dvh bg-base-300 text-base-content flex flex-col">
      <header className="h-16 px-4 flex items-center justify-between border-b border-hairline bg-base-200">
        <div className="flex items-center gap-3"><div className="w-10 h-10 rounded-2xl bg-primary text-primary-content grid place-items-center font-bold">N</div><div><div className="font-bold text-lg">Nearside</div><div className="text-[11px] text-muted">Modo demostración · sin servidor</div></div></div>
        <span className="text-[10px] font-bold rounded-full px-2.5 py-1 bg-primary/15 text-primary">DEMO</span>
      </header>
      {current ? (
        <section className="flex-1 flex flex-col min-h-0">
          <div className="h-16 px-3 flex items-center gap-3 border-b border-hairline bg-base-200">
            <button className="btn btn-ghost btn-sm" onClick={() => setActive(null)} aria-label="Volver"><ArrowLeft /></button>
            <div className="w-10 h-10 rounded-full grid place-items-center text-white font-semibold" style={{ background: current.color }}>{current.initials}</div>
            <div className="min-w-0 flex-1"><div className="flex items-center gap-1 flex-wrap font-semibold">{current.name}<ProfileBadges badges={current.badges} size="sm" /></div><div className="text-xs text-muted">en línea · cuenta de prueba</div></div>
            <button className="btn btn-ghost btn-sm" onClick={() => setNotice('Las llamadas no están disponibles en la demo.')}><Phone size={18}/></button><button className="btn btn-ghost btn-sm" onClick={() => setNotice('Las videollamadas no están disponibles en la demo.')}><Video size={18}/></button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            <div className="text-center text-xs text-muted py-2">Conversación de ejemplo · los mensajes no se envían</div>
            {current.messages.map((m) => <div key={m.id} className={m.from === 'me' ? 'flex justify-end' : 'flex justify-start'}><div className={m.from === 'me' ? 'max-w-[82%] rounded-2xl rounded-br-sm px-3 py-2 bg-primary text-primary-content' : 'max-w-[82%] rounded-2xl rounded-bl-sm px-3 py-2 bg-base-200'}><p className="whitespace-pre-wrap break-words">{m.text}</p><div className="text-[10px] opacity-70 text-right mt-1">{m.time}</div></div></div>)}
          </div>
          <form className="p-3 flex gap-2 border-t border-hairline bg-base-200" onSubmit={(e) => { e.preventDefault(); send(); }}><input className="input flex-1 min-w-0 bg-base-300" placeholder="Escribe un mensaje de prueba..." value={draft} onChange={(e) => setDraft(e.target.value)}/><button className="btn btn-primary" type="submit" disabled={!draft.trim()}><Send size={18}/></button></form>
        </section>
      ) : (
        <main className="flex-1 overflow-y-auto p-4 pb-24 max-w-2xl w-full mx-auto">
          {tab === 'chats' && <><div className="flex items-center justify-between mb-4"><h1 className="text-2xl font-bold">Chats</h1><button className="btn btn-primary btn-sm" onClick={() => setNotice('Los contactos de esta demo son ficticios.')}><Plus size={16}/> Nuevo</button></div><div className="relative mb-4"><Search className="absolute left-3 top-3 text-muted" size={17}/><input className="input w-full pl-10 bg-base-200" placeholder="Buscar conversación" value={search} onChange={(e) => setSearch(e.target.value)}/></div><div className="space-y-1">{visible.map((chat) => <button key={chat.id} className="w-full text-left flex items-center gap-3 p-3 rounded-2xl hover:bg-base-200" onClick={() => setActive(chat.id)}><div className="w-12 h-12 shrink-0 rounded-full grid place-items-center text-white font-bold" style={{background:chat.color}}>{chat.initials}</div><div className="min-w-0 flex-1"><div className="flex gap-1 items-center flex-wrap font-semibold">{chat.name}<ProfileBadges badges={chat.badges} size="sm"/></div><div className="text-sm text-muted truncate">{chat.preview}</div></div><MessageCircle size={16} className="text-muted"/></button>)}</div></>}
          {tab === 'status' && <><div className="flex items-center justify-between mb-4"><h1 className="text-2xl font-bold">Estados</h1><button className="btn btn-primary btn-sm" onClick={() => setNotice('Los estados de esta demo solo son ejemplos locales.')}><Plus size={16}/> Mi estado</button></div><div className="p-4 rounded-2xl bg-base-200 mb-4"><div className="font-semibold mb-1">Mi estado</div><div className="text-sm text-muted">Comparte una actualización de prueba.</div><input className="input w-full mt-3 bg-base-300" placeholder="Escribe algo..." value={statusText} onChange={(e) => setStatusText(e.target.value)}/><button className="btn btn-primary btn-sm mt-2" disabled={!statusText.trim()} onClick={() => {setNotice('Estado añadido solo durante esta sesión: '+statusText);setStatusText('');}}>Publicar estado</button></div>{demoStatuses.map((s) => <div key={s.name} className="flex items-center gap-3 p-3"><div className="rounded-full p-[3px] border-2 border-primary"><div className="w-11 h-11 rounded-full grid place-items-center text-white font-bold" style={{background:s.color}}>{s.name[0]}</div></div><div><div className="font-semibold">{s.name}</div><div className="text-sm text-muted">{s.text}</div><div className="text-xs text-muted">{s.time}</div></div></div>)}</>}
          {tab === 'profile' && <div className="rounded-3xl bg-base-200 p-6 text-center mt-6"><div className="w-24 h-24 rounded-full bg-primary text-primary-content text-3xl font-bold grid place-items-center mx-auto">M</div><div className="mt-4 text-xl font-bold flex justify-center items-center gap-2">Miwa <ProfileBadges badges={['founder','verified']} size="md"/></div><p className="text-sm text-muted mt-2">Perfil de demostración</p><div className="mt-5 flex flex-wrap justify-center gap-2">{(['premium','staff','developer'] as ProfileBadgeKind[]).map((b) => <ProfileBadges key={b} badges={[b]} size="md"/>)}</div><p className="text-xs text-muted mt-5">Los perfiles y las insignias son datos ficticios de prueba.</p></div>}
        </main>
      )}
      {!current && <nav className="fixed bottom-0 inset-x-0 border-t border-hairline bg-base-200/95 backdrop-blur flex justify-around p-2 pb-[calc(.5rem+var(--safe-bottom))]"><button className={tab==='chats'?'text-primary flex flex-col items-center gap-1 p-2':'text-muted flex flex-col items-center gap-1 p-2'} onClick={()=>setTab('chats')}><MessageCircle size={20}/><span className="text-xs">Chats</span></button><button className={tab==='status'?'text-primary flex flex-col items-center gap-1 p-2':'text-muted flex flex-col items-center gap-1 p-2'} onClick={()=>setTab('status')}><CircleUserRound size={20}/><span className="text-xs">Estados</span></button><button className={tab==='profile'?'text-primary flex flex-col items-center gap-1 p-2':'text-muted flex flex-col items-center gap-1 p-2'} onClick={()=>setTab('profile')}><CircleUserRound size={20}/><span className="text-xs">Perfil</span></button></nav>}
      {notice && <div className="fixed inset-x-4 bottom-20 mx-auto max-w-md rounded-xl bg-base-100 border border-hairline shadow-xl p-4 flex items-start gap-3"><p className="text-sm flex-1">{notice}</p><button className="text-primary font-semibold" onClick={()=>setNotice('')}>OK</button></div>}
    </div>
  );
}

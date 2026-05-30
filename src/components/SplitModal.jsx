import { useState } from 'react';
import { api } from '../api';
import { useAuth } from '../AuthContext';

export default function SplitModal({ type, onClose, onDone }) {
  const { user } = useAuth();
  const cur = user?.currency || '₹';
  const [step, setStep]         = useState(1);
  const [title, setTitle]       = useState('');
  const [amount, setAmount]     = useState('');
  const [participants, setParticipants] = useState([{ username: user.username, amount_owed: 0, you: true }]);
  const [addInput, setAddInput] = useState('');
  const [addError, setAddError] = useState('');
  const [method, setMethod]     = useState('equal');
  const [paidBy, setPaidBy]     = useState(user.username);
  const [sending, setSending]   = useState(false);

  const total = parseFloat(amount) || 0;
  const equalShare = participants.length > 0 ? total / participants.length : 0;

  function perShare(p) {
    if (method === 'equal') return equalShare;
    return parseFloat(p.custom) || 0;
  }

  async function addPerson() {
    setAddError('');
    const uname = addInput.replace(/^@/, '').toLowerCase().trim();
    if (!uname) return;
    if (participants.find(p => p.username === uname)) { setAddError('Already added'); return; }
    try {
      const data = await api.checkUser(uname);
      if (!data.exists) { setAddError('@' + uname + ' not found'); return; }
      setParticipants(ps => [...ps, { username: uname, display_name: data.display_name, amount_owed: 0, custom: '' }]);
      setAddInput('');
    } catch { setAddError('User not found'); }
  }

  function removePerson(uname) {
    if (uname === user.username) return;
    setParticipants(ps => ps.filter(p => p.username !== uname));
  }

  function setCustom(uname, val) {
    setParticipants(ps => ps.map(p => p.username === uname ? { ...p, custom: val } : p));
  }

  async function send() {
    setSending(true);
    try {
      const parts = participants.map(p => ({
        username: p.username,
        amount_owed: method === 'equal' ? equalShare : (parseFloat(p.custom) || 0)
      }));
      await api.createSplit({ type, title, total_amount: total, paid_by: paidBy, participants: parts });
      onDone();
    } catch(e) { alert(e.message); }
    finally { setSending(false); }
  }

  return (
    <div style={{position:'fixed',inset:0,background:'rgba(0,0,0,.75)',zIndex:100,display:'flex',alignItems:'center',justifyContent:'center',padding:16}}>
      <div style={{background:'var(--surface)',border:'1px solid var(--border)',borderRadius:18,padding:24,width:'100%',maxWidth:420,maxHeight:'90vh',overflowY:'auto'}}>

        {/* Header */}
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:20}}>
          <div style={{fontFamily:'Syne',fontWeight:700,fontSize:16}}>
            {type === 'split' ? '↔ Split Expense' : '💸 Record Owe'} — Step {step}/3
          </div>
          <button onClick={onClose} style={{background:'none',border:'none',color:'var(--muted)',fontSize:18,cursor:'pointer'}}>✕</button>
        </div>

        {/* Progress */}
        <div style={{display:'flex',gap:6,marginBottom:20}}>
          {[1,2,3].map(n => (
            <div key={n} style={{flex:1,height:3,borderRadius:2,background:n<step?'var(--accent)':n===step?'var(--accent3)':'var(--surface3)'}} />
          ))}
        </div>

        {/* Step 1 */}
        {step === 1 && <>
          <div style={{marginBottom:12}}>
            <div className="field-label">EXPENSE TITLE</div>
            <input className="field" value={title} onChange={e=>setTitle(e.target.value)} placeholder="e.g. Dinner, Movie tickets" />
          </div>
          <div style={{marginBottom:16}}>
            <div className="field-label">TOTAL AMOUNT ({cur})</div>
            <input className="field" type="number" value={amount} onChange={e=>setAmount(e.target.value)} placeholder="0.00" />
          </div>
          <button className="btn-primary" style={{width:'100%'}} disabled={!title||!amount} onClick={() => setStep(2)}>Next →</button>
        </>}

        {/* Step 2 */}
        {step === 2 && <>
          <div className="field-label">ADD PEOPLE BY @USERNAME</div>
          <div style={{display:'flex',gap:8,marginBottom:8}}>
            <input className="field" value={addInput} onChange={e=>setAddInput(e.target.value)}
              onKeyDown={e=>e.key==='Enter'&&addPerson()} placeholder="@username" style={{flex:1}} />
            <button className="btn-secondary" onClick={addPerson}>Add</button>
          </div>
          {addError && <div className="error-msg" style={{marginBottom:8}}>{addError}</div>}

          <div style={{marginBottom:12}}>
            {participants.map((p,i) => (
              <div key={p.username} style={{display:'flex',alignItems:'center',gap:8,padding:'8px 10px',background:'var(--surface2)',borderRadius:8,marginBottom:5}}>
                <div className={`p-av av${i%4}`} style={{width:26,height:26,fontSize:9}}>
                  {(p.display_name||p.username).slice(0,2).toUpperCase()}
                </div>
                <span style={{flex:1,fontSize:13}}>@{p.username}{p.you?' (you)':''}</span>
                <span style={{fontSize:13,fontWeight:600,color:'var(--accent2)'}}>
                  {cur}{equalShare.toFixed(2)}
                </span>
                {!p.you && <button onClick={()=>removePerson(p.username)} style={{background:'none',border:'none',color:'var(--muted)',cursor:'pointer'}}>✕</button>}
              </div>
            ))}
          </div>

          <div style={{background:'var(--surface2)',borderRadius:10,padding:'10px 14px',marginBottom:14,display:'flex',justifyContent:'space-between'}}>
            <div style={{fontSize:12,color:'var(--muted)'}}>each person pays</div>
            <div style={{fontFamily:'Syne',fontWeight:700,fontSize:18,color:'var(--accent)'}}>{cur}{equalShare.toFixed(2)}</div>
          </div>

          <div style={{display:'flex',gap:8}}>
            <button className="btn-secondary" style={{flex:1}} onClick={() => setStep(1)}>← Back</button>
            <button className="btn-primary"   style={{flex:2}} disabled={participants.length<2} onClick={() => setStep(3)}>Next →</button>
          </div>
        </>}

        {/* Step 3 */}
        {step === 3 && <>
          <div style={{marginBottom:12}}>
            <div className="field-label">SPLIT METHOD</div>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8,marginBottom:12}}>
              {['equal','custom'].map(m => (
                <div key={m} onClick={()=>setMethod(m)} style={{padding:'10px',borderRadius:10,border:`1px solid ${method===m?'var(--accent)':'var(--border)'}`,background:method===m?'rgba(167,139,250,.08)':'var(--surface2)',cursor:'pointer',textAlign:'center'}}>
                  <div style={{fontFamily:'Syne',fontWeight:700,fontSize:13,color:method===m?'var(--accent)':'var(--text)'}}>{m==='equal'?'Equal':'Custom'}</div>
                  <div style={{fontSize:11,color:'var(--muted)'}}>{m==='equal'?'Same for all':'Set each amount'}</div>
                </div>
              ))}
            </div>

            {method === 'custom' && participants.map((p,i) => (
              <div key={p.username} style={{display:'flex',alignItems:'center',gap:8,marginBottom:6}}>
                <div className={`p-av av${i%4}`} style={{width:26,height:26,fontSize:9}}>{(p.display_name||p.username).slice(0,2).toUpperCase()}</div>
                <span style={{flex:1,fontSize:13}}>@{p.username}</span>
                <input style={{width:100,padding:'6px 10px',background:'var(--surface3)',border:'1px solid var(--border)',borderRadius:8,color:'var(--text)',fontFamily:'DM Sans',fontSize:13,textAlign:'right',outline:'none'}}
                  type="number" placeholder="0.00" value={p.custom||''} onChange={e=>setCustom(p.username,e.target.value)} />
              </div>
            ))}
          </div>

          <div style={{marginBottom:14}}>
            <div className="field-label">WHO PAID THE BILL?</div>
            <select className="field" value={paidBy} onChange={e=>setPaidBy(e.target.value)}>
              {participants.map(p => <option key={p.username} value={p.username}>@{p.username}{p.you?' (you)':''}</option>)}
            </select>
          </div>

          <div style={{background:'var(--surface2)',borderRadius:10,padding:'12px 14px',marginBottom:14,fontSize:13}}>
            <div style={{display:'flex',justifyContent:'space-between',marginBottom:4}}><span style={{color:'var(--muted)'}}>Title</span><span>{title}</span></div>
            <div style={{display:'flex',justifyContent:'space-between',marginBottom:4}}><span style={{color:'var(--muted)'}}>Total</span><span>{cur}{total.toFixed(2)}</span></div>
            <div style={{display:'flex',justifyContent:'space-between'}}><span style={{color:'var(--muted)'}}>Requests to</span><span>{participants.filter(p=>p.username!==paidBy).map(p=>'@'+p.username).join(', ')}</span></div>
          </div>

          <div style={{display:'flex',gap:8}}>
            <button className="btn-secondary" style={{flex:1}} onClick={() => setStep(2)}>← Back</button>
            <button className="btn-primary"   style={{flex:2}} onClick={send} disabled={sending}>
              {sending ? 'Sending…' : 'Send Requests ↗'}
            </button>
          </div>
        </>}
      </div>
    </div>
  );
}

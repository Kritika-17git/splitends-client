import { useState, useEffect, useCallback } from 'react';
import { api } from '../api';
import { useAuth } from '../AuthContext';
import SplitModal from '../components/SplitModal';

function initials(name) {
  return (name || '').split(/[\s_]/).map(w=>w[0]||'').join('').toUpperCase().slice(0,2);
}

export default function HomePage() {
  const { user } = useAuth();
  const cur = user?.currency || '₹';

  const [allowance, setAllowance]   = useState({ balance: 0, log: [] });
  const [pending,   setPending]     = useState([]);
  const [people,    setPeople]      = useState([]);
  const [editMode,  setEditMode]    = useState(false);
  const [newBal,    setNewBal]      = useState('');
  const [showSplit, setShowSplit]   = useState(null); // 'split' | 'owe'
  const [loading,   setLoading]     = useState(true);

  const reload = useCallback(async () => {
    try {
      const [a, p, pe] = await Promise.all([
        api.getAllowance(), api.getPending(), api.getPeople()
      ]);
      setAllowance(a);
      setPending(p);
      setPeople(pe);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { reload(); }, [reload]);

  async function saveAllowance() {
    const val = parseFloat(newBal);
    if (isNaN(val)) return;
    await api.updateAllowance({ amount: val, note: 'Manual update' });
    setEditMode(false); setNewBal('');
    reload();
  }

  async function handleAccept(id) {
    await api.acceptReq(id);
    reload();
  }
  async function handleDeny(id) {
    await api.denyReq(id);
    reload();
  }

  if (loading) return <div style={{color:'var(--muted)',padding:32}}>Loading…</div>;

  return (
    <>
      <div className="page-title">Home</div>

      {/* Allowance */}
      <div className="allowance-card">
        <div className="allowance-top">
          <div className="section-label" style={{marginBottom:0}}>Total Allowance</div>
          <button className="edit-btn" onClick={() => { setEditMode(!editMode); setNewBal(String(allowance.balance)); }}>
            {editMode ? 'Cancel' : '+ Update'}
          </button>
        </div>
        {editMode
          ? <div style={{display:'flex',gap:8,margin:'10px 0'}}>
              <input className="field" type="number" value={newBal} onChange={e=>setNewBal(e.target.value)}
                placeholder="New balance" style={{flex:1}} />
              <button className="btn-primary" onClick={saveAllowance}>Save</button>
            </div>
          : <div className="allowance-amount"><span>{cur}</span> {Number(allowance.balance).toLocaleString('en-IN', {minimumFractionDigits:2})}</div>
        }
        {allowance.log.length > 0 && <>
          <div className="section-label">Recent updates</div>
          {allowance.log.slice(0,5).map((l, i) => (
            <div className="update-row" key={i}>
              <div className={`update-icon ${l.amount >= 0 ? 'icon-up' : 'icon-down'}`}>
                {l.amount >= 0 ? '↑' : '↓'}
              </div>
              <div style={{flex:1,fontSize:12}}>{l.note}</div>
              <div style={{fontSize:11,color:'var(--muted)',marginRight:8}}>
                {new Date(l.created_at).toLocaleDateString()}
              </div>
              <div className={`${l.amount>=0?'pos':'neg'}`} style={{fontSize:13,fontWeight:600}}>
                {l.amount>=0?'+':''}{cur}{Math.abs(l.amount).toLocaleString('en-IN',{minimumFractionDigits:2})}
              </div>
            </div>
          ))}
        </>}
      </div>

      <div className="two-col">
        {/* Quick actions */}
        <div className="card">
          <div className="section-label">Quick Actions</div>
          <button className="btn-split" style={{width:'100%',marginBottom:8}}
            onClick={() => setShowSplit('split')}>↔ Split expense</button>
          <button className="btn-owe"   style={{width:'100%'}}
            onClick={() => setShowSplit('owe')}>💸 Record owe</button>
        </div>

        {/* Pending requests */}
        <div className="card">
          <div className="section-label">Pending Requests ({pending.length})</div>
          {pending.length === 0
            ? <div style={{color:'var(--muted)',fontSize:13}}>All clear!</div>
            : pending.map(r => (
              <div className="req-item" key={r.participant_id}>
                <div className="req-info">
                  <div className="req-name">
                    @{r.paid_by} <span className={`chip chip-${r.type}`}>{r.type}</span>
                  </div>
                  <div className="req-sub">{r.title} — {cur}{Number(r.amount_owed).toLocaleString('en-IN',{minimumFractionDigits:2})}</div>
                </div>
                <div className="req-actions">
                  <button className="req-ok" onClick={() => handleAccept(r.participant_id)}>✓</button>
                  <button className="req-no" onClick={() => handleDeny(r.participant_id)}>✕</button>
                </div>
              </div>
            ))
          }
        </div>
      </div>

      {/* Top people */}
      <div className="section-label">Top People</div>
      <div className="card" style={{padding:'14px 18px'}}>
        {people.length === 0
          ? <div style={{color:'var(--muted)',fontSize:13}}>No transactions yet — start a split!</div>
          : people.slice(0,5).map((p, i) => (
            <div className="person-row" key={p.username}>
              <div style={{color:'var(--muted)',fontFamily:'Syne',fontWeight:800,fontSize:13,width:20}}>#{i+1}</div>
              <div className={`p-av av${i%4}`}>{initials(p.display_name)}</div>
              <div style={{flex:1}}>
                <div style={{fontWeight:600,fontSize:13}}>@{p.username}</div>
                <div style={{fontSize:11,color:'var(--muted)'}}>{p.transaction_count} transactions</div>
              </div>
              <div style={{fontSize:12,fontWeight:600}} className={p.net>0?'pos':p.net<0?'neg':''}>
                {p.net > 0 ? `owes ${cur}${p.net.toFixed(2)}` :
                 p.net < 0 ? `you owe ${cur}${Math.abs(p.net).toFixed(2)}` : 'settled'}
              </div>
            </div>
          ))
        }
      </div>

      {showSplit && (
        <SplitModal type={showSplit} onClose={() => setShowSplit(null)} onDone={() => { setShowSplit(null); reload(); }} />
      )}
    </>
  );
}

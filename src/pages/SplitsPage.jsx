import { useState, useEffect, useCallback } from 'react';
import { api } from '../api';
import { useAuth } from '../AuthContext';
import SplitModal from '../components/SplitModal';

function initials(u) {
  return (u||'').split(/[\s_]/).map(w=>w[0]||'').join('').toUpperCase().slice(0,2);
}

export default function SplitsPage() {
  const { user } = useAuth();
  const cur = user?.currency || '₹';
  const [splits, setSplits] = useState([]);
  const [showModal, setShowModal] = useState(null);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    try { setSplits(await api.getSplits()); }
    catch(e){ console.error(e); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { reload(); }, [reload]);

  async function markPaid(participantId) {
    try { await api.markPaid(participantId); reload(); }
    catch(e){ alert(e.message); }
  }

  if (loading) return <div style={{color:'var(--muted)',padding:32}}>Loading…</div>;

  return (
    <>
      <div className="page-title">Splits & Owes</div>
      <div style={{display:'flex',gap:10,marginBottom:20}}>
        <button className="btn-split" onClick={() => setShowModal('split')}>↔ New Split</button>
        <button className="btn-owe"   onClick={() => setShowModal('owe')}>💸 New Owe</button>
      </div>

      {splits.length === 0
        ? <div className="card" style={{color:'var(--muted)'}}>No transactions yet. Start one above!</div>
        : splits.map(t => (
          <div className="card" key={t.id} style={{marginBottom:12}}>
            <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:10}}>
              <span className={`chip chip-${t.type}`}>{t.type}</span>
              <span style={{fontWeight:600,fontSize:14,flex:1}}>{t.title}</span>
              <span style={{color:'var(--muted)',fontSize:12}}>{new Date(t.created_at).toLocaleDateString()}</span>
            </div>
            <div style={{fontSize:12,color:'var(--muted)',marginBottom:10}}>
              Total: <b style={{color:'var(--text)'}}>{cur}{Number(t.total_amount).toLocaleString('en-IN',{minimumFractionDigits:2})}</b>
              &nbsp;· Paid by <b style={{color:'var(--text)'}}>@{t.paid_by}</b>
            </div>
            {(t.participants||[]).map((p,i) => (
              <div key={i} style={{display:'flex',alignItems:'center',gap:8,padding:'7px 10px',background:'var(--surface2)',borderRadius:8,marginBottom:5}}>
                <div className={`p-av av${i%4}`} style={{width:26,height:26,fontSize:9}}>{initials(p.username)}</div>
                <span style={{flex:1,fontSize:13}}>@{p.username}</span>
                <span style={{fontSize:13,fontWeight:600}}>{cur}{Number(p.amount_owed).toLocaleString('en-IN',{minimumFractionDigits:2})}</span>
                <span className={`chip ${p.status==='paid'?'chip-ok':p.status==='accepted'?'chip-split':'chip-owe'}`}>{p.status}</span>
                {p.status === 'accepted' && p.username === user.username && (
                  <button style={{fontSize:11,padding:'3px 8px',borderRadius:6,background:'rgba(52,211,153,.1)',border:'1px solid rgba(52,211,153,.25)',color:'var(--accent2)',cursor:'pointer'}}
                    onClick={() => markPaid(p.id)}>Mark paid</button>
                )}
              </div>
            ))}
          </div>
        ))
      }

      {showModal && (
        <SplitModal type={showModal} onClose={() => setShowModal(null)} onDone={() => { setShowModal(null); reload(); }} />
      )}
    </>
  );
}

import { createContext, useCallback, useContext, useState } from 'react';

const Ctx = createContext();
export const useUI = () => useContext(Ctx);

// Gives every page a toast (say) and a popup (open / close).
export function UIProvider({ children }) {
  const [toast, setToast] = useState('');
  const [modal, setModal] = useState(null);
  const say = useCallback((t) => { setToast(t); setTimeout(() => setToast(''), 2400); }, []);
  const close = useCallback(() => setModal(null), []);
  return (
    <Ctx.Provider value={{ say, open: setModal, close }}>
      {children}
      {modal && (
        <div className="mod" onClick={(e) => e.target === e.currentTarget && close()}>
          <div role="dialog" aria-modal="true">{modal}</div>
        </div>
      )}
      {toast && <div id="toast" role="status">{toast}</div>}
    </Ctx.Provider>
  );
}

export const Tag = ({ s }) => {
  const c = s === 'Approved' || s === 'Active' ? 'ok' : s === 'Rejected' ? 'bad' : 'warn';
  return <span className={'tag ' + c}>{s}</span>;
};

export const fmtTime = (d) => (d ? new Date(d).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-');

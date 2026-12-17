import { Fragment, useEffect, useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Mail, RefreshCw, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import AdminLayout from '../components/dashboard/AdminLayout.jsx';
import { messagesService } from '../api/messagesService.js';
import '../components/messages/messages.css';

// شاشة "الرسائل والشكاوى" (للأدمن فقط): آخر 100 رسالة من فورم "تواصل معنا".
// GET /api/Contact مابيدعمش فلتر، فالبحث على العميل في الاسم والإيميل والموضوع.
// القراءة للعرض بس: isRead بيتعرض كبادج، ومفيش endpoint بيغيّرها، فمفيش زرار "تم القراءة".

const initials = (name) => String(name || '?').trim().split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

const fmtDate = (value) => {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
};

// لينك mailto لرد من إيميله هو: كل جزء متشفّر لوحده عشان العربي والسطور تتحفظ،
// والطول بيتقص عشان ما يعديش حدود آمنة (بعض برامج الإيميل بتقطع اللينك الطويل).
const REPLY_MAX_URL = 1800;
const REPLY_MAX_QUOTE = 700;

const buildReplyHref = (m) => {
  const to = String(m.email || '').trim();
  if (!to) return '';
  const subject = `Re: ${m.subject || '(no subject)'}`;
  const intro = `----- Original message -----\nReceived through the Bright Steps contact form on ${fmtDate(m.createdAt)}.`;
  const quoted = String(m.body || '').trim();

  const make = (quoteText) => {
    const body = quoteText ? `${intro}\n\n${quoteText}` : intro;
    return `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  let cut = Math.min(quoted.length, REPLY_MAX_QUOTE);
  let href = make(quoted.slice(0, cut) + (cut < quoted.length ? '…' : ''));
  while (href.length > REPLY_MAX_URL && cut > 0) {
    cut = Math.max(0, cut - 150);
    href = make(quoted.slice(0, cut) + (cut < quoted.length ? '…' : ''));
  }
  return href;
};

export default function AdminMessagesPage() {
  const [state, setState] = useState({ loading: true, error: '', code: '', items: [] });
  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let alive = true;
    setState({ loading: true, error: '', code: '', items: [] });
    (async () => {
      try {
        const items = await messagesService.list();
        if (!alive) return;
        setState({ loading: false, error: '', code: '', items });
      } catch (err) {
        if (!alive) return;
        setState({ loading: false, error: err.message || 'Could not load the messages.', code: err.code || '', items: [] });
      }
    })();
    return () => { alive = false; };
  }, [tick]);

  const unread = useMemo(() => state.items.filter((m) => !m.isRead).length, [state.items]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return state.items;
    return state.items.filter((m) => `${m.name} ${m.email} ${m.subject}`.toLowerCase().includes(q));
  }, [state.items, query]);

  const needsAdmin = state.code === 'ADMIN_SESSION_REQUIRED';

  return (
    <AdminLayout title="Messages &amp; Complaints" searchPlaceholder="Search by name, email or subject...">
      <div className="msg">
        <header className="msg__head">
          <h2>Messages &amp; Complaints</h2>
          <p>Everything parents and visitors sent from the contact form, newest first.</p>
        </header>

        <div className="msg-bar">
          <label className="msg-bar__search">
            <Search size={20} aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name, email or subject..."
              aria-label="Search messages"
            />
          </label>
          <span className="msg-bar__count">
            {query.trim() ? `${shown.length} of ${state.items.length}` : `${state.items.length} messages`}
            {!state.loading && !state.error ? ` · ${unread} unread` : ''}
          </span>
        </div>

        {state.loading && <p className="msg-state">Loading messages...</p>}

        {!state.loading && state.error && (
          <div className={`msg-state msg-state--err${needsAdmin ? ' msg-state--admin' : ''}`}>
            <p>{state.error}</p>
            {needsAdmin
              ? <Link className="msg-btn" to="/admin/login">Go to the admin login</Link>
              : (
                <button type="button" className="msg-btn" onClick={() => setTick((t) => t + 1)}>
                  <RefreshCw size={14} aria-hidden="true" /> Try again
                </button>
              )}
          </div>
        )}

        {!state.loading && !state.error && (
          <section className="msg-lib">
            <h3><Mail size={18} aria-hidden="true" /> Inbox</h3>
            <div className="msg-lib__scroll">
              <table className="msg-table">
                <thead>
                  <tr>
                    <th>Sender</th>
                    <th>Subject</th>
                    <th>Received</th>
                    <th>Status</th>
                    <th><span className="msg-sr">Open</span></th>
                  </tr>
                </thead>
                <tbody>
                  {shown.map((m) => {
                    const isOpen = openId === m.id;
                    const replyHref = buildReplyHref(m);
                    return (
                      <Fragment key={m.id ?? `${m.email}-${m.createdAt}`}>
                        <tr className={`msg-row${m.isRead ? '' : ' is-unread'}${isOpen ? ' is-open' : ''}`}>
                          <td>
                            <div className="msg-who">
                              <span className="msg-avatar" aria-hidden="true">{initials(m.name)}</span>
                              <span>
                                <strong>{m.name || 'No name'}</strong>
                                <small className="msg-mail">{m.email || 'No email'}</small>
                              </span>
                            </div>
                          </td>
                          <td className="msg-subject">{m.subject || '(no subject)'}</td>
                          <td className="msg-date">{fmtDate(m.createdAt)}</td>
                          <td>
                            <span className={`msg-pill ${m.isRead ? 'msg-pill--read' : 'msg-pill--unread'}`}>
                              {m.isRead ? 'Read' : 'Unread'}
                            </span>
                          </td>
                          <td>
                            <div className="msg-actions">
                              {replyHref && (
                                <a
                                  className="msg-act msg-act--reply"
                                  href={replyHref}
                                  title={`Reply to ${m.email} from your own email`}
                                >
                                  <Mail size={15} aria-hidden="true" /> Reply
                                </a>
                              )}
                              <button
                                type="button"
                                className="msg-act"
                                aria-expanded={isOpen}
                                onClick={() => setOpenId(isOpen ? null : m.id)}
                              >
                                {isOpen ? <ChevronUp size={15} aria-hidden="true" /> : <ChevronDown size={15} aria-hidden="true" />}
                                {isOpen ? 'Close' : 'Open'}
                              </button>
                            </div>
                          </td>
                        </tr>

                        {isOpen && (
                          <tr className="msg-body">
                            <td colSpan={5}>
                              <div className="msg-body__head">
                                <strong>{m.subject || '(no subject)'}</strong>
                                <small>{m.name}{m.email ? ` · ${m.email}` : ''} · {fmtDate(m.createdAt)}</small>
                              </div>
                              <p>{m.body || 'This message has no text.'}</p>
                              {replyHref && (
                                <a
                                  className="msg-act msg-act--reply msg-body__reply"
                                  href={replyHref}
                                  title={`Reply to ${m.email} from your own email`}
                                >
                                  <Mail size={15} aria-hidden="true" /> Reply to {m.name || m.email}
                                </a>
                              )}
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    );
                  })}

                  {!shown.length && (
                    <tr>
                      <td colSpan={5} className="msg-empty">
                        {state.items.length
                          ? 'No message matches that search. Clear the box to see them all.'
                          : 'No messages yet. Anything sent from the contact form on the website will show up here.'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        <p className="msg__foot">
          Reply opens your own mail client and sends from your own email address; nothing is stored on the platform.
          A reply saved in the conversation needs an API endpoint first, see docs/contact-reply-api.md.
        </p>
        <p className="msg__foot">
          Unread is shown from IsRead. There is no endpoint to mark a message as read yet (GET /api/Contact only
          returns them), so this page does not offer that action; it needs an API route first.
        </p>
      </div>
    </AdminLayout>
  );
}

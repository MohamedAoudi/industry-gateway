import { useEffect, useRef, useState } from 'react';
import './AdminCommunity.css';
import { useTranslation } from 'react-i18next';
import { ImagePlus, Loader2, LockKeyhole, MessageCircle, MessagesSquare, Pencil, Send, ThumbsUp, Trash2, X } from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';
import api from '../../../api/apiAdmin';
import { communityCopy } from '../../../data/adminCommunityCopy';

const base = '/admin-community/posts';
const buttonClass = 'inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00C9F2]';
const inputClass = 'community-input w-full rounded-2xl border border-[#DCEEF3] bg-[#F5FAFC] p-4 text-sm leading-7 outline-none focus:border-[#00C9F2] focus:bg-white focus:ring-4 focus:ring-[#00C9F2]/10';
const nameOf = (author, fallback) => [author?.prenomUtilisateur, author?.nomUtilisateur].filter(Boolean).join(' ') || fallback;
const Avatar = ({ name, small = false }) => <span aria-hidden="true" className={`grid shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-[#ECFCFF] to-[#C9F3FC] font-black text-[#007A94] ring-1 ring-[#A1EDFF]/70 ${small ? 'h-8 w-8 !rounded-xl text-xs' : 'h-12 w-12 text-sm'}`}>{name.slice(0, 2)}</span>;

const PrivateImage = ({ postId, copy }) => {
  const [url, setUrl] = useState(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    let objectUrl;
    api.get(`${base}/${postId}/image`, { responseType: 'blob', signal: controller.signal })
      .then(({ data }) => { if (controller.signal.aborted) return; objectUrl = URL.createObjectURL(data); setUrl(objectUrl); })
      .catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => { controller.abort(); if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [postId]);
  if (failed) return <p role="status" className="bg-slate-50 p-6 text-sm text-slate-500">{copy.imageError}</p>;
  return url ? <img src={url} alt={copy.image} className="max-h-[520px] w-full bg-slate-50 object-contain" /> : <div className="grid h-48 place-items-center bg-slate-50"><Loader2 className="animate-spin text-[#007A94]" aria-label={copy.loading} /></div>;
};

const CommentThread = ({ postId, parentId = null, copy, locale, onCount, onRepliesCount }) => {
  const [comments, setComments] = useState([]);
  const [page, setPage] = useState(0);
  const [lastPage, setLastPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [replyTo, setReplyTo] = useState(null);
  const sequence = useRef(0);
  const retryPage = useRef(1);
  const load = async (nextPage = 1) => {
    retryPage.current = nextPage;
    const id = ++sequence.current;
    setLoading(true); setError(false);
    try {
      const { data } = await api.get(`${base}/${postId}/comments`, { params: { page: nextPage, parent_id: parentId } });
      if (sequence.current !== id) return;
      setComments(current => nextPage === 1 ? data.data : [...current, ...data.data]);
      setPage(data.current_page); setLastPage(data.last_page);
      onCount(data.comments_count);
      onRepliesCount?.(data.total);
    } catch { if (sequence.current === id) setError(true); }
    finally { if (sequence.current === id) setLoading(false); }
  };
  useEffect(() => { load(); return () => { sequence.current++; }; }, [postId, parentId]);
  const send = async (event) => {
    event.preventDefault();
    if (!body.trim() || busy) return;
    setBusy(true);
    try {
      await api.post(`${base}/${postId}/comments`, { body: body.trim(), parent_id: parentId });
      setBody(''); await load();
    } catch { toast.error(copy.error); }
    finally { setBusy(false); }
  };
  const remove = async (comment) => {
    if (busy || !window.confirm(copy.confirmComment)) return;
    setBusy(true);
    try { await api.delete(`${base}/${postId}/comments/${comment.id}`); await load(); }
    catch { toast.error(copy.error); }
    finally { setBusy(false); }
  };
  return <div className={parentId ? 'mt-3 border-s-2 border-[#D0F6FF] ps-3' : 'border-t border-slate-100 p-5'}>
    <div className="space-y-4">
      {comments.map(comment => <div key={comment.id} className="flex items-start gap-3">
        <Avatar name={nameOf(comment.author, copy.author)} small />
        <div className="min-w-0 flex-1">
          <div className="rounded-2xl bg-[#F3F8FA] px-4 py-3">
            <div className="flex items-start justify-between gap-2"><span className="text-xs font-black text-[#004C5D]">{nameOf(comment.author, copy.author)}</span>{comment.can_manage && <button disabled={busy} type="button" onClick={() => remove(comment)} aria-label={copy.delete} className="rounded p-1 text-slate-400 hover:text-red-600"><Trash2 size={13} /></button>}</div>
            <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-7 text-slate-700">{comment.body}</p>
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-4 px-2 text-[11px] text-slate-400">
            <time dateTime={comment.created_at}>{new Date(comment.created_at).toLocaleString(locale)}</time>
            {!parentId && <button type="button" onClick={() => setReplyTo(replyTo === comment.id ? null : comment.id)} aria-expanded={replyTo === comment.id} className="font-bold text-[#007A94]">{copy.reply}{comment.replies_count > 0 && ` · ${comment.replies_count} ${copy.replies}`}</button>}
          </div>
          {!parentId && replyTo === comment.id && <CommentThread postId={postId} parentId={comment.id} copy={copy} locale={locale} onCount={onCount} onRepliesCount={count => setComments(current => current.map(item => item.id === comment.id ? { ...item, replies_count: count } : item))} />}
        </div>
      </div>)}
    </div>
    {loading && <p role="status" className="py-2 text-xs text-slate-400">{copy.loading}</p>}
    {error && <button type="button" onClick={() => load(retryPage.current)} className="py-2 text-xs font-bold text-[#007A94]">{copy.retry}</button>}
    {!loading && page < lastPage && <button type="button" onClick={() => load(page + 1)} className="py-3 text-xs font-bold text-[#007A94]">{copy.more}</button>}
    <form onSubmit={send} className="mt-4 flex items-end gap-2">
      <textarea aria-label={parentId ? copy.writeReply : copy.writeComment} placeholder={parentId ? copy.writeReply : copy.writeComment} rows={2} maxLength={2000} value={body} onChange={e => setBody(e.target.value)} className={inputClass} />
      <button disabled={busy || !body.trim()} className={`${buttonClass} bg-[#007A94] text-white`} aria-label={copy.send}>{busy ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}</button>
    </form>
  </div>;
};

const Post = ({ post, copy, locale, onChange, onDelete }) => {
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(post.body || '');
  const like = async () => {
    if (busy) return;
    setBusy(true);
    try { const { data } = await api[post.liked ? 'delete' : 'put'](`${base}/${post.id}/like`); onChange(data); }
    catch { toast.error(copy.error); }
    finally { setBusy(false); }
  };
  const save = async () => {
    if (busy) return;
    setBusy(true);
    try { const { data } = await api.patch(`${base}/${post.id}`, { body: draft }); onChange(data); setEditing(false); }
    catch { toast.error(copy.error); }
    finally { setBusy(false); }
  };
  const remove = async () => {
    if (busy || !window.confirm(copy.confirmPost)) return;
    setBusy(true);
    try { await api.delete(`${base}/${post.id}`); onDelete(post.id); }
    catch { toast.error(copy.error); }
    finally { setBusy(false); }
  };
  return <article className="community-post overflow-hidden rounded-[1.75rem] border border-[#DCEEF3] bg-white">
    <header className="flex items-start gap-3 p-5 sm:p-6">
      <Avatar name={nameOf(post.author, copy.author)} />
      <div className="min-w-0 flex-1"><h2 className="text-sm font-black text-slate-800">{nameOf(post.author, copy.author)}</h2><div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-slate-400"><time dateTime={post.created_at}>{new Date(post.created_at).toLocaleString(locale)}</time><LockKeyhole size={11} aria-label={copy.private} />{post.updated_at !== post.created_at && <span>{copy.updated}</span>}</div></div>
      {post.can_manage && <div className="flex gap-1"><button type="button" disabled={busy} onClick={() => { setDraft(post.body || ''); setEditing(!editing); }} aria-label={copy.edit} className="rounded-lg p-2 text-slate-400 hover:bg-slate-50 hover:text-[#007A94]"><Pencil size={15} /></button><button type="button" disabled={busy} onClick={remove} aria-label={copy.delete} className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"><Trash2 size={15} /></button></div>}
    </header>
    {editing ? <div className="space-y-3 px-5 pb-5"><textarea rows={4} maxLength={10000} value={draft} onChange={e => setDraft(e.target.value)} aria-label={copy.edit} className={inputClass} /><div className="flex gap-2"><button disabled={busy || (!draft.trim() && !post.has_image)} type="button" onClick={save} className={`${buttonClass} bg-[#007A94] text-white`}>{copy.save}</button><button type="button" disabled={busy} onClick={() => setEditing(false)} className={`${buttonClass} bg-slate-100 text-slate-600`}>{copy.cancel}</button></div></div> : post.body && <p className="whitespace-pre-wrap break-words px-5 pb-5 text-sm leading-8 text-slate-700">{post.body}</p>}
    {post.has_image && <PrivateImage postId={post.id} copy={copy} />}
    <div className="flex items-center justify-between px-5 py-3 text-xs text-slate-500"><span className="inline-flex items-center gap-2"><span className="grid h-5 w-5 place-items-center rounded-full bg-[#007A94] text-white"><ThumbsUp size={11} /></span>{post.likes_count}</span><button type="button" onClick={() => setCommentsOpen(!commentsOpen)}>{post.comments_count} {copy.comments}</button></div>
    <div className="mx-5 grid grid-cols-2 gap-2 border-t border-slate-100 py-2"><button type="button" disabled={busy} aria-pressed={post.liked} onClick={like} className={`${buttonClass} ${post.liked ? 'bg-[#ECFCFF] text-[#007A94]' : 'text-slate-500 hover:bg-slate-50'}`}><ThumbsUp size={19} fill={post.liked ? 'currentColor' : 'none'} />{post.liked ? copy.liked : copy.like}</button><button type="button" onClick={() => setCommentsOpen(!commentsOpen)} aria-expanded={commentsOpen} className={`${buttonClass} text-slate-500 hover:bg-slate-50`}><MessageCircle size={19} />{copy.comment}</button></div>
    {commentsOpen && <CommentThread postId={post.id} copy={copy} locale={locale} onCount={count => onChange({ id: post.id, comments_count: count })} />}
  </article>;
};

const AdminCommunity = () => {
  const { i18n } = useTranslation();
  const copy = communityCopy(i18n.language);
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(0);
  const [lastPage, setLastPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [body, setBody] = useState('');
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [publishing, setPublishing] = useState(false);
  const imageInput = useRef(null);
  const sequence = useRef(0);
  const retryPage = useRef(1);
  const currentName = [localStorage.getItem('prenomUtilisateur'), localStorage.getItem('nomUtilisateur')].filter(Boolean).join(' ') || copy.author;
  useEffect(() => { if (!image) { setPreview(null); return; } const url = URL.createObjectURL(image); setPreview(url); return () => URL.revokeObjectURL(url); }, [image]);
  const load = async (nextPage = 1) => {
    retryPage.current = nextPage;
    const id = ++sequence.current;
    setLoading(true); setError(false);
    try {
      const { data } = await api.get(base, { params: { page: nextPage } });
      if (id !== sequence.current) return;
      setPosts(current => nextPage === 1 ? data.data : [...current, ...data.data.filter(item => !current.some(existing => existing.id === item.id))]);
      setPage(data.current_page); setLastPage(data.last_page);
    } catch { if (id === sequence.current) setError(true); }
    finally { if (id === sequence.current) setLoading(false); }
  };
  useEffect(() => { load(); return () => { sequence.current++; }; }, []);
  const publish = async (event) => {
    event.preventDefault();
    if (publishing || (!body.trim() && !image)) return;
    setPublishing(true);
    const payload = new FormData(); payload.append('body', body.trim()); if (image) payload.append('image', image);
    try { await api.post(base, payload); setBody(''); setImage(null); if (imageInput.current) imageInput.current.value = ''; await load(); }
    catch { toast.error(copy.error); }
    finally { setPublishing(false); }
  };
  const chooseImage = event => {
    const file = event.target.files?.[0]; if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) { toast.error(copy.photoLimit); event.target.value = ''; return; }
    setImage(file);
  };
  const update = post => setPosts(current => current.map(item => item.id === post.id ? { ...item, ...post } : item));
  return <div dir={i18n.dir()} className="community-page min-h-screen pb-16">
    <Toaster position="top-center" />
    <header className="community-hero px-5 pb-20 pt-9 sm:pb-24 sm:pt-12">
      <div aria-hidden="true" className="community-hero__orb" />
      <div className="relative mx-auto flex max-w-3xl items-center justify-between gap-6">
        <div className="min-w-0"><span className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#63E1FA]/25 bg-white/10 px-3 py-1.5 text-[11px] font-bold text-[#A1EDFF]"><LockKeyhole size={12} />{copy.private}</span><h1 className="text-3xl font-black leading-relaxed text-white sm:text-4xl">{copy.title}</h1><p className="mt-3 max-w-xl text-sm leading-7 text-[#C7EAF3]">{copy.subtitle}</p></div>
        <span aria-hidden="true" className="community-hero__symbol hidden shrink-0 sm:grid"><MessagesSquare size={52} strokeWidth={1.2} /></span>
      </div>
    </header>
    <div className="relative z-10 mx-auto -mt-10 max-w-3xl px-4">
      <div className="min-w-0 space-y-6">
        <form onSubmit={publish} className="community-composer overflow-hidden rounded-[1.75rem] border border-[#C5EBF4] bg-white p-5 sm:p-6">
          <div className="mb-5 flex items-center gap-3"><Avatar name={currentName} /><div><span className="block text-sm font-black text-[#004C5D]">{currentName}</span><span className="mt-1 block text-[11px] font-semibold text-[#7196A1]">{copy.newPost}</span></div><span aria-hidden="true" className="ms-auto grid h-9 w-9 place-items-center rounded-full border border-[#D0F6FF] text-[#007A94]"><Pencil size={15} /></span></div><textarea aria-label={copy.compose} placeholder={copy.compose} rows={3} maxLength={10000} value={body} onChange={e => setBody(e.target.value)} className={inputClass} />
          {preview && <div className="relative mt-4 overflow-hidden rounded-xl border border-slate-100"><img src={preview} alt={copy.image} className="max-h-72 w-full bg-slate-50 object-contain" /><button type="button" aria-label={copy.removePhoto} onClick={() => { setImage(null); imageInput.current.value = ''; }} className="absolute end-2 top-2 rounded-full bg-white p-2 text-slate-600 shadow"><X size={17} /></button></div>}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#ECF5F8] pt-4"><button type="button" disabled={publishing} onClick={() => imageInput.current?.click()} className={`${buttonClass} bg-[#ECFCFF] text-[#007A94] hover:bg-[#D0F6FF]`}><ImagePlus size={19} />{copy.photo}</button><input type="file" ref={imageInput} accept="image/jpeg,image/png,image/webp" className="hidden" onChange={chooseImage} /><button disabled={publishing || (!body.trim() && !image)} className={`${buttonClass} min-w-28 bg-gradient-to-l from-[#007A94] to-[#009AB9] text-white shadow-[0_5px_14px_rgba(0,122,148,0.18)] hover:from-[#006176]`}>{publishing ? <Loader2 className="animate-spin" size={17} /> : <Send size={17} />}{copy.publish}</button></div>
        </form>
        <div className="flex items-center gap-3 px-2"><span aria-hidden="true" className="grid h-8 w-8 place-items-center rounded-lg border border-[#CDEAF3] bg-white text-[#007A94]"><MessagesSquare size={16} /></span><h2 className="text-sm font-black text-[#004C5D]">{copy.latest}</h2><span aria-hidden="true" className="h-px flex-1 bg-[#CCE7EF]" /></div>
        {posts.map(post => <Post key={post.id} post={post} copy={copy} locale={i18n.language} onChange={update} onDelete={id => setPosts(current => current.filter(item => item.id !== id))} />)}
        {loading && <div role="status" className="flex items-center justify-center gap-3 py-8 text-sm text-[#007A94]"><Loader2 className="animate-spin" size={22} />{copy.loading}</div>}
        {error && <div role="alert" className="rounded-2xl border border-red-100 bg-white p-6 text-center text-sm text-slate-600">{copy.loadError}<button type="button" onClick={() => load(retryPage.current)} className={`${buttonClass} mx-2 text-[#007A94]`}>{copy.retry}</button></div>}
        {!loading && !error && posts.length === 0 && <p className="rounded-2xl border border-dashed border-[#A1EDFF] bg-white p-8 text-sm leading-8 text-slate-500">{copy.empty}</p>}
        {!loading && !error && page < lastPage && <button type="button" onClick={() => load(page + 1)} className={`${buttonClass} w-full border border-[#A1EDFF] bg-white text-[#007A94]`}>{copy.more}</button>}
      </div>
    </div>
  </div>;
};

export default AdminCommunity;

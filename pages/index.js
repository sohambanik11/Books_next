import { useEffect, useMemo, useState } from 'react'

async function api(path, opts = {}) {
  const res = await fetch(path, opts)
  if (!res.ok) throw new Error(await res.text())
  return res.status === 204 ? null : res.json()
}

export default function Home() {
  const [books, setBooks] = useState([])
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [q, setQ] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(5)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const data = await api(`/api/books?q=${encodeURIComponent(q)}&page=${page}&pageSize=${pageSize}`)
      setBooks(data.items); setTotalPages(data.totalPages)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [q, page, pageSize])

  const add = async (e) => {
    e.preventDefault()
    if (!title || !author) return
    await api('/api/books', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, author })
    })
    setTitle(''); setAuthor('')
    setPage(1)
    await load()
  }

  const remove = async (id) => {
    await api(`/api/books/${id}`, { method: 'DELETE' })
    await load()
  }

  return (
    <main className="container">
      <div className="row">
        <div style={{ flex: 2 }}>
          <h1>📚 Books </h1>
        <p>a simple book management site</p>

          <div className="card">
            <form onSubmit={add}>
              <input className="input" placeholder="Title" value={title} onChange={e => setTitle(e.target.value)} />
              <input className="input" placeholder="Author" value={author} onChange={e => setAuthor(e.target.value)} />
              <button className="button" type="submit">Add</button>
            </form>
            <hr />
            <input className="input" placeholder="Search…" value={q} onChange={e => { setQ(e.target.value); setPage(1); }} />
            <div style={{ display:'flex', gap:'.5rem', alignItems:'center', marginTop:'.5rem' }}>
              <span className="small">Page size:</span>
              <select className="input" style={{ width:120 }} value={pageSize} onChange={e => { setPageSize(parseInt(e.target.value)); setPage(1); }}>
                {[5,10,20,50].map(n => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>

            {loading ? <p className="small">Loading…</p> : (
              <div className="list">
                {books.map(b => (
                  <article key={b.id} className="card">
                    <h3>{b.title}</h3>
                    <p className="small">by {b.author}</p>
                    <button className="button" onClick={() => remove(b.id)}>Delete</button>
                  </article>
                ))}
                {books.length === 0 && <p className="small">No results.</p>}
              </div>
            )}

            <hr />
            <div style={{ display:'flex', gap:'.5rem', alignItems:'center' }}>
              <button className="button" disabled={page<=1} onClick={() => setPage(p => p-1)}>Prev</button>
              <span className="badge">Page {page} / {totalPages}</span>
              <button className="button" disabled={page>=totalPages} onClick={() => setPage(p => p+1)}>Next</button>
            </div>
          </div>
        </div>
        <aside style={{ flex: 1 }}>
          <div className="card">
            <h3>API</h3>
            <ul className="small">
              <li>GET /api/books?q=&page=&pageSize=</li>
              <li>POST /api/books</li>
              <li>PUT /api/books/:id</li>
              <li>DELETE /api/books/:id</li>
            </ul>
          </div>
        </aside>
      </div>
    </main>
  )
}

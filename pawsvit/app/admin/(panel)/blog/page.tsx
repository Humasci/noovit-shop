import Link from 'next/link';
import { Plus } from 'lucide-react';
import { requireAdmin } from '@/lib/admin/auth';
import { dbConfigured } from '@/lib/config';
import { loadPosts } from '@/lib/blog';
import { Badge, Flash, NotConfigured, PageTitle, Table, btnSm, date, td } from '@/components/admin/ui';
import { ListSearch, SortHead, sortRows, sortState } from '@/components/admin/list';

const SORTS = ['post', 'status', 'published', 'author'] as const;

export default async function BlogAdmin({ searchParams }: { searchParams: Promise<{ msg?: string; q?: string; status?: string; sort?: string; dir?: string }> }) {
  await requireAdmin('content');
  const params = await searchParams;
  const { msg } = params;
  const { sort, dir } = sortState(params, SORTS);
  const head = (k: (typeof SORTS)[number], label: string) => <SortHead base="/admin/blog" params={params} k={k} label={label} current={sort} dir={dir} first={k === 'published' ? 'desc' : 'asc'} />;
  if (!dbConfigured()) return (<><PageTitle title="Blog" /><NotConfigured what="The database" /></>);
  const all = await loadPosts(true);
  const term = (params.q ?? '').trim().toLowerCase();
  const found = all
    .filter((p) => !params.status || p.status === params.status)
    .filter((p) => !term || [p.title, p.slug, p.author ?? ''].some((v) => v.toLowerCase().includes(term)));
  const posts = sort ? sortRows(found, (p) => (sort === 'post' ? p.title : sort === 'status' ? p.status : sort === 'published' ? p.publishedAt : p.author), dir) : found;
  // eslint-disable-next-line react-hooks/purity -- server component, evaluated once per request
  const now = Date.now();

  return (
    <>
      <PageTitle title="Blog">
        <Link href="/admin/blog/new" className={`${btnSm} inline-flex items-center gap-1`}>
          <Plus className="h-3.5 w-3.5" /> New post
        </Link>
      </PageTitle>
      <Flash msg={msg} />
      <p className="mb-4 text-sm text-[var(--color-muted)]">
        Articles appear at pawsvit.com/blog, in the sitemap and in Google with article details. Write in plain text with simple formatting (markdown). Keep health claims to the
        same “supports…” wording as product pages.
      </p>
      <ListSearch base="/admin/blog" params={params} placeholder="Title, slug or author" fields={['status']} count={`${posts.length} posts`}>
        <select name="status" defaultValue={params.status ?? ''} className="rounded-lg border border-[var(--color-line)] bg-white px-3 py-2 text-sm" aria-label="Status">
          <option value="">Published and drafts</option>
          <option value="published">Published</option>
          <option value="draft">Drafts</option>
        </select>
      </ListSearch>
      <Table head={[head('post', 'Post'), head('status', 'Status'), head('published', 'Published'), head('author', 'Author'), '']} empty={!posts.length}>
        {posts.map((p) => {
          const scheduled = p.status === 'published' && p.publishedAt && Date.parse(p.publishedAt) > now;
          return (
            <tr key={p.slug}>
              <td className={td}>
                <Link href={`/admin/blog/${p.slug}`} className="font-semibold hover:text-[var(--color-accent)]">{p.title}</Link>
                <div className="text-xs text-[var(--color-muted)]">/blog/{p.slug}</div>
              </td>
              <td className={td}><Badge status={scheduled ? 'scheduled' : p.status === 'published' ? 'active' : 'pending'} /></td>
              <td className={td}>{date(p.publishedAt)}</td>
              <td className={td}>{p.author}</td>
              <td className={td}><Link href={`/admin/blog/${p.slug}`} className="text-sm font-bold text-[var(--color-accent)]">Edit</Link></td>
            </tr>
          );
        })}
      </Table>
    </>
  );
}

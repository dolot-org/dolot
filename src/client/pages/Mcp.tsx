import { Fingerprint, Plug } from 'lucide-react';
import { useState } from 'react';
import type { McpConnection, McpScope } from '../../shared/types';
import { ActionFeedback, Empty, Field, Panel, QueryState, useAction } from '../components/ui';
import { api, invalidate, useApiQuery } from '../lib/api';
import { approveMcp } from '../lib/passkey';
import { useLocale } from '../lib/preferences';

export function McpApproval() {
  const { tr } = useLocale();
  const [code, setCode] = useState('');
  const [pending, setPending] = useState<{ code: string; scope: McpScope }>();
  const [username, setUsername] = useState('');
  const action = useAction();
  return <div className="auth">
    <div className="auth-card">
      <span className="auth-icon" aria-hidden="true"><Plug size={26} /></span>
      <div className="auth-text">
        <h1>{tr('连接 Dotlo MCP', 'Connect Dotlo MCP')}</h1>
        <p>{username ? tr('连接已授权 可以返回终端', 'Connection approved Return to your terminal') : pending
          ? tr('使用要连接的 Dotlo 账户的 Passkey 授权', 'Approve with a passkey for the Dotlo account you want to connect')
          : tr('输入终端中 dotlo-mcp 显示的配对码', 'Enter the pairing code shown by dotlo-mcp in your terminal')}</p>
      </div>
      {!username && (pending ? <div className="stack">
        <p>{pending.scope === 'read'
          ? tr('此连接可读取你的域名和 DNS 记录', 'This connection can read your domains and DNS records')
          : tr('此连接可读取 注册 续期 转移和释放你的域名 并修改或删除 DNS 记录', 'This connection can manage your domains and DNS records including transfers and deletions')}</p>
        <button className="button primary wide" disabled={action.busy} onClick={() => void action.run(async () => {
          setUsername((await approveMcp(pending.code)).username);
          await invalidate('mcp-connections');
        })}><Fingerprint size={18} aria-hidden="true" />{tr('使用 Passkey 授权', 'Approve with a passkey')}</button>
        <button className="button secondary" disabled={action.busy} onClick={() => setPending(undefined)}>{tr('更换配对码', 'Use another code')}</button>
      </div> : <form className="stack" onSubmit={(event) => {
        event.preventDefault();
        void action.run(async () => {
          const { scope } = await api<{ scope: McpScope }>('/mcp/approve/preview', 'POST', { code });
          setPending({ code, scope });
        });
      }}>
        <Field label={tr('配对码', 'Pairing code')}>
          <input value={code} onChange={(event) => setCode(event.target.value)} required maxLength={32} autoCapitalize="characters" autoComplete="off" spellCheck={false} />
        </Field>
        <button className="button primary wide" disabled={action.busy}>{tr('继续', 'Continue')}</button>
      </form>)}
      {username && <strong>@{username}</strong>}
      <ActionFeedback action={action} />
    </div>
  </div>;
}

export function McpConnections() {
  const { tr, date } = useLocale();
  const action = useAction();
  const query = useApiQuery<McpConnection[]>('/mcp/connections', ['mcp-connections']);
  return <Panel title={tr('MCP 连接', 'MCP connections')}>
    {query.data ? query.data.length ? <ul className="rows">{query.data.map((row) => <li className="list-row" key={row.id}>
      <span className="row-icon" aria-hidden="true"><Plug size={18} /></span>
      <div className="row-main">
        <strong>{row.scope === 'read' ? tr('只读', 'Read only') : tr('域名管理', 'Domain management')}</strong>
        <small className="meta"><span>{tr('授权时间', 'Approved')} {date(row.approvedAt)}</span><span>{tr('到期时间', 'Expires')} {date(row.expiresAt)}</span></small>
      </div>
      <button className="button minor danger" disabled={action.busy} onClick={() => void action.run(async () => {
        await api('/mcp/connections/' + encodeURIComponent(row.id), 'DELETE');
        await invalidate('mcp-connections');
      }, tr('连接已撤销', 'Connection revoked'))}>{tr('撤销', 'Revoke')}</button>
    </li>)}</ul> : <Empty>{tr('暂无 MCP 连接', 'No MCP connections')}</Empty> : <QueryState error={query.error} retry={() => void query.refetch()} />}
    <ActionFeedback action={action} />
  </Panel>;
}

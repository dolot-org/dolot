import { Link } from 'react-router';
import { LEGAL_VERSION } from '../../shared/legal';
import { PageTitle, Panel } from '../components/ui';
import { useLocale } from '../lib/preferences';
import { source } from '../lib/source';

export function Agreement() {
  const { tr } = useLocale();
  return <article className="narrow stack legal-document">
    <PageTitle
      title={tr('用户协议', 'User Agreement')}
      subtitle={tr('版本', 'Version') + ' ' + LEGAL_VERSION}
    />

    <Panel title={tr('第一条 协议主体与适用范围', 'Article 1 Parties and Scope')}>
      <p>{tr(
        '本用户协议（下称「本协议」）由 Dotlo 站点运营方（下称「本服务」或「我们」）与注册、登录或使用本服务所提供功能的自然人、法人或非法人组织（下称「用户」或「您」）共同订立。',
        'This User Agreement ("Agreement") is entered into between the operator of this Dotlo instance ("Service", "we", or "us") and any individual or legal entity ("User" or "you") registering for, accessing, or using the Service.',
      )}</p>
      <p>{tr(
        '您在注册页面勾选同意并完成账户创建，或实际使用本服务提供的子域名注册、DNS 解析管理、内置邮箱及 MCP 接口等任一功能，即视为您已充分阅读、理解并同意接受本协议、隐私政策及服务条款的全部约束。如您代表法人或其他组织使用本服务，您声明并保证已获得该组织的合法授权。',
        'By checking the acceptance box during registration, creating an account, or using any feature of the Service—including subdomain registration, DNS management, built-in mail, or MCP integrations—you confirm that you have read, understood, and agreed to be bound by this Agreement, the Privacy Policy, and the Terms of Service. If you act on behalf of an organization, you represent that you have authority to bind that organization.',
      )}</p>
      <p>{tr(
        '您确认具备适用法律规定的完全民事行为能力与缔约资格。若您不具备前述资格或不同意本协议任一条款，请立即停止注册及使用本服务。',
        'You represent that you have the legal capacity to enter into a binding contract under applicable law. If you lack such capacity or do not agree to any provision herein, you must immediately cease registering for or using the Service.',
      )}</p>
      <div className="actions">
        <Link className="text-link" to="/privacy">{tr('隐私政策', 'Privacy Policy')}</Link>
        <Link className="text-link" to="/terms">{tr('服务条款', 'Terms of Service')}</Link>
      </div>
    </Panel>

    <Panel title={tr('第二条 服务内容与子域名使用权', 'Article 2 Services and Subdomain Rights')}>
      <p>{tr(
        '本服务向用户提供免费的子域名认领、DNS 记录管理、同名邮箱认领与收发（若当前站点启用）及本地 MCP 工具授权接入。服务能力及可用后缀以站点实时公布及管理页面显示为准。',
        'The Service provides free subdomain claiming, DNS record management, optional matching mailbox functionality (where enabled), and local MCP tool authorization. Available features and suffixes are governed by the live configuration displayed on the Service.',
      )}</p>
      <ol>
        <li>{tr(
          '使用权性质：子域名认领成功后，您仅在对应后缀的规则及有效登记期限内享有该子域名的配置与管理权限，不构成对上级主域名或底层注册局权利的所有权转让。',
          'Nature of Allocation: A successful claim grants you a revocable, non-exclusive right to configure and manage the allocated subdomain during its valid registration term subject to suffix rules. No ownership or registrant title in the parent domain is transferred.',
        )}</li>
        <li>{tr(
          '分配条件：域名能否成功认领取决于名称可用性、系统保留词清单、后缀审核策略、单账户限额及全站总容量。查询接口仅反映查询时刻的状态，最终分配结果以系统确认成功为准。',
          'Allocation Criteria: Claims are subject to name availability, reserved-name lists, suffix review policies, per-account quotas, and site-wide capacity limits. Lookup results reflect availability only at the time of query; allocation occurs only upon confirmation.',
        )}</li>
        <li>{tr(
          '续期、宽限与回收：您应关注域名详情页公示的到期时间、续期窗口及宽限期，并在期限届满前主动完成续期。逾期未续期的，DNS 解析可能被暂停；宽限期结束后，系统可自动回收该子域名及其关联记录并重新开放分配。',
          'Renewal, Grace Period, and Reclamation: You are responsible for monitoring expiration dates, renewal windows, and grace periods. Upon expiration, DNS resolution may be suspended; after the grace period ends, the subdomain and its DNS records may be reclaimed and reassigned.',
        )}</li>
        <li>{tr(
          '转移与释放：您可通过转移码将子域名及关联 DNS 记录过户至其他合规账户，且应自行妥善保管并仅向预定接收方提供转移码。主动释放域名将立即清除解析记录并解除占用。',
          'Transfers and Release: You may transfer a subdomain and its DNS records to another eligible account using a transfer code, which you must safeguard and share only with the intended recipient. Voluntary release removes DNS records and returns the name to the pool.',
        )}</li>
      </ol>
    </Panel>

    <Panel title={tr('第三条 账户安全、Passkey 与 MCP 授权', 'Article 3 Account Security, Passkeys, and MCP')}>
      <p>{tr(
        '本服务采用 Passkey（WebAuthn）无密码认证机制。您应妥善保管存储 Passkey 的终端设备、系统云同步账户及有效登录会话，并保留至少一枚可用凭据以防止设备遗失或更换导致无法访问。',
        'The Service uses passwordless Passkey (WebAuthn) authentication. You are solely responsible for safeguarding the devices, credential sync accounts, and active sessions holding your passkeys, and for maintaining backup credentials against device loss or replacement.',
      )}</p>
      <p>{tr(
        '若您通过 Dotlo MCP 将账户授权给本地 AI 客户端或自动化工具，即表示您授权该客户端在所选权限范围（只读或读写）及有效期内代表您执行查询或变更操作。您应对授权凭据下产生的一切操作承担责任，并可随时在账户设置中吊销授权。',
        'When authorizing Dotlo MCP for local AI clients or tools, you authorize those clients to act within the granted scope (read-only or read-write) and validity period. You remain responsible for all actions taken under active authorizations and may revoke them at any time in Account settings.',
      )}</p>
      <p>{tr(
        '如发现任何未经授权的账户访问、凭据泄露或域名异常变更，您应立即撤销可疑会话与 MCP 授权，并通过本站公布的联系渠道通知我们。',
        'If you suspect unauthorized access, credential compromise, or unexpected domain changes, immediately revoke affected sessions and MCP connections and notify us via the published contact channel.',
      )}</p>
    </Panel>

    <Panel title={tr('第四条 用户行为规范', 'Article 4 Acceptable Use and Conduct')}>
      <p>{tr(
        '您在使用本服务时须严格遵守所在司法管辖区及服务器所在地适用的法律法规，不得利用本服务或所分配的子域名、邮箱从事以下行为：',
        'You shall comply with all applicable laws and regulations and shall not use the Service, any allocated subdomain, or any mailbox to:',
      )}</p>
      <ul>
        <li>{tr(
          '实施网络钓鱼、欺诈、身份冒充、传播恶意软件、木马、僵尸网络控制或发送垃圾邮件与未经请求的商业信息；',
          'Engage in phishing, fraud, impersonation, distribution of malware, botnet command-and-control, or unsolicited bulk messaging (spam);',
        )}</li>
        <li>{tr(
          '发布、传输或指向侵害他人著作权、商标权、商业秘密、隐私权或名誉权等合法权益的内容；',
          'Publish, transmit, or point to content that infringes third-party intellectual property, privacy, publicity, or other legal rights;',
        )}</li>
        <li>{tr(
          '实施未授权访问、漏洞探测、拒绝服务攻击或干扰本服务及第三方网络基础设施的正常运行；',
          'Attempt unauthorized access, vulnerability scanning, denial-of-service attacks, or interference with the Service or third-party networks;',
        )}</li>
        <li>{tr(
          '通过批量注册多账户、伪造设备特征或自动化脚本规避名额配额、频率限制或审核机制。',
          'Evade quotas, rate limits, or review controls through duplicate accounts, spoofed device signals, or unauthorized automation.',
        )}</li>
      </ul>
    </Panel>

    <Panel title={tr('第五条 违规处置与滥用举报', 'Article 5 Enforcement and Abuse Reporting')}>
      <p>{tr(
        '任何第三方均可通过本站举报页面提交涉嫌滥用的域名、事实说明及佐证材料。我们有权对举报内容或系统监测到的异常行为进行独立核查。',
        'Any party may submit abuse reports with the affected domain, description, and supporting evidence. We reserve the right to investigate reports and anomalous activity independently.',
      )}</p>
      <p>{tr(
        '经合理判断认为存在违反本协议、危害网络安全或配合主管机关合法要求之情形的，本服务有权在不预先通知的情况下采取暂停 DNS 解析、冻结或限制账户权限、拒绝审核、回收子域名或终止邮箱服务等措施。在合法且可行范围内，我们将说明处置理由并提供复核渠道。',
        'Where we reasonably determine a violation of this Agreement, a security threat, or a binding legal requirement, we may without prior notice suspend DNS resolution, restrict or terminate accounts, reclaim subdomains, or disable mailbox access. Where lawful and practicable, we will state the reason and provide a channel for review.',
      )}</p>
      <Link className="text-link fit" to="/report">{tr('举报滥用', 'Report abuse')}</Link>
    </Panel>

    <Panel title={tr('第六条 知识产权与开源许可', 'Article 6 Intellectual Property and Open-Source License')}>
      <p>{tr(
        '您对自己合法提供的域名配置及内容保留原有权利。通过在本服务提交 DNS 记录或发送邮件，您授予本服务及上游基础设施服务商（包括 Cloudflare）在提供、缓存、路由与发布服务所必需范围内的存储、传输与公开解析授权。',
        'You retain any rights you hold in the configurations and content you lawfully provide. By submitting DNS records or sending mail, you grant us and our upstream infrastructure providers (including Cloudflare) the rights necessary to store, transmit, route, and publicly resolve such data.',
      )}</p>
      <p>{tr(
        '本协议仅规范托管服务的使用关系。Dotlo 软件本身的复制、修改、再分发与对应源码获取权利受 GNU Affero General Public License 第 3 版（AGPL-3.0-only）约束。',
        'This Agreement governs use of the hosted Service. Rights to copy, modify, distribute, and obtain corresponding source code for the Dotlo software are governed exclusively by the GNU Affero General Public License version 3 (AGPL-3.0-only).',
      )}</p>
    </Panel>

    <Panel title={tr('第七条 免责声明与责任限制', 'Article 7 Disclaimers and Limitation of Liability')}>
      <p>{tr(
        '本服务按「现状」与「可用」基础免费提供，不就服务的不间断性、绝对安全性、特定用途适用性或 DNS 全球生效时效作任何明示或默示担保。系统维护、上游服务故障、网络拥塞或不可抗力均可能导致服务中断或数据延迟，请勿将本服务用于不可容忍中断的关键业务，并请自行保留 DNS 配置及邮件数据的独立备份。',
        'The Service is provided free of charge on an "AS IS" and "AS AVAILABLE" basis without warranties of any kind, express or implied, including uninterrupted availability, fitness for a particular purpose, or propagation speed. Maintenance, upstream outages, network failures, or force majeure may interrupt access. Do not rely on the Service for mission-critical workloads without independent backups.',
      )}</p>
      <p>{tr(
        '在适用法律允许的最大范围内，本服务运营方及其维护者不对因使用或无法使用本服务而产生的任何间接损失、附带损失、利润损失、商誉损失或数据丢失承担赔偿责任。如适用法律存在不可排除的强制性权利或责任限制，该等强制性规定继续有效。',
        'To the fullest extent permitted by applicable law, the Service operator and maintainers shall not be liable for any indirect, incidental, consequential, special, or punitive damages, or loss of profits, goodwill, or data arising from use of or inability to use the Service. Mandatory statutory rights that cannot be excluded under applicable law remain unaffected.',
      )}</p>
    </Panel>

    <Panel title={tr('第八条 协议变更、终止与可分割性', 'Article 8 Amendments, Termination, and Severability')}>
      <p>{tr(
        '我们可能因业务调整、技术演进或法律法规变化而修订本协议，并在本页面公布最新版本及版本号。对于重大变更，我们将通过站点公告或适当方式予以提示，并在适用法律要求时重新征得您的同意。若您不同意修订内容，可停止使用本服务，并在转移或释放全部域名后注销账户。',
        'We may update this Agreement due to operational, technical, or legal changes by publishing the revised version on this page. For material changes, we will provide notice and seek renewed consent where required by law. If you do not agree, you may stop using the Service and delete your account after transferring or releasing all domains.',
      )}</p>
      <p>{tr(
        '本协议任一条款被有管辖权的机关认定为无效或不可执行的，不影响其余条款的效力。本服务未及时行使或执行本协议项下任何权利的，不构成对该等权利的放弃。',
        'If any provision of this Agreement is held invalid or unenforceable, the remaining provisions remain in full force. Failure to enforce any right does not constitute a waiver of that right.',
      )}</p>
      <Link className="text-link fit" to="/about">{tr('关于与联系渠道', 'About and contact channels')}</Link>
    </Panel>
  </article>;
}

export function Privacy() {
  const { tr } = useLocale();
  return <article className="narrow stack legal-document">
    <PageTitle
      title={tr('隐私政策', 'Privacy Policy')}
      subtitle={tr('版本', 'Version') + ' ' + LEGAL_VERSION}
    />

    <Panel title={tr('第一条 引言与适用范围', 'Article 1 Introduction and Scope')}>
      <p>{tr(
        'Dotlo 尊重并致力于保护用户的个人数据与隐私安全。本隐私政策（下称「本政策」）旨在以清晰、透明的方式说明本服务在您访问、注册、认领子域名、管理 DNS 记录、使用内置邮箱及授权 MCP 客户端时如何收集、存储、使用、共享及保护相关信息，以及您依法享有的权利。',
        'Dotlo respects your privacy and is committed to protecting personal data. This Privacy Policy ("Policy") explains how the Service collects, stores, uses, shares, and protects information when you visit the site, register an account, claim subdomains, manage DNS records, use built-in mail, or authorize MCP clients, together with your rights under applicable law.',
      )}</p>
      <p>{tr(
        '请在使用本服务前仔细阅读本政策。您勾选同意并继续使用本服务，即表示您理解并同意我们按照本政策处理您的相关信息。',
        'Please read this Policy carefully before using the Service. By consenting and continuing to use the Service, you acknowledge and agree to the processing of your information as described herein.',
      )}</p>
    </Panel>

    <Panel title={tr('第二条 我们收集与处理的信息', 'Article 2 Information We Collect and Process')}>
      <p>{tr(
        '遵循最小必要原则，本服务仅收集实现核心功能及保障安全运行所必需的数据：',
        'Following data-minimization principles, we collect only the information strictly necessary to operate the Service and maintain security:',
      )}</p>
      <ol>
        <li>{tr(
          '账户与认证信息：包括您注册时填写的用户名、显示名称、可选联系邮箱、Passkey 公钥及凭据元数据（如凭据 ID、设备支持标识），以及您同意法律文本的版本号与时间戳。Passkey 私钥始终保存在您的终端设备或凭据管理服务中，本服务从不接触或存储您的私钥。',
          'Account and Authentication Data: Your username, display name, optional contact email, passkey public keys and credential metadata, and the version and timestamp of your legal consent. Private keys remain exclusively on your device or credential provider and are never accessible to us.',
        )}</li>
        <li>{tr(
          '域名与 DNS 记录信息：包括您认领的子域名、状态、到期与续期记录、转移记录以及您提交的 DNS 记录类型、主机名、记录值与代理设置。请注意，已发布的 DNS 记录属于互联网公开查询信息，请勿在任何记录值中写入密码、密钥或敏感个人数据。',
          'Domain and DNS Data: Claimed subdomains, lifecycle status, renewal and transfer records, and DNS record types, names, contents, and proxy settings. Published DNS records are publicly queryable on the internet; never include passwords, secrets, or sensitive personal information in DNS records.',
        )}</li>
        <li>{tr(
          '内置邮箱数据（若站点启用）：包括您认领的邮箱地址、收发邮件元数据与正文、草稿、垃圾箱状态以及存储于私有对象存储（R2）中的邮件附件。',
          'Built-in Mail Data (where enabled): Claimed email addresses, inbound and outbound message metadata and bodies, drafts, trash status, and attachments stored in private object storage (R2).',
        )}</li>
        <li>{tr(
          '安全、日志与设备信息：包括登录与请求 IP 地址、浏览器 User-Agent、请求频率、活动会话信息与审计日志。启用设备注册检查时，系统会使用站点专用 Cookie 及基于浏览器特征与网络范围生成的不可逆加密摘要来防范重复注册；启用 Turnstile 时，注册与举报请求将经过人机验证。',
          'Security, Log, and Device Data: Sign-in and request IP addresses, browser User-Agent strings, request rates, active session identifiers, and audit logs. Where device registration checks are enabled, a site-specific cookie and a keyed cryptographic digest derived from browser characteristics and network range are used to prevent duplicate sign-ups. Where Turnstile is enabled, Cloudflare processes human-verification signals.',
        )}</li>
        <li>{tr(
          '举报与 MCP 授权信息：举报表单中包含被举报域名、原因分类、说明文本、可选联系方式及提交时的技术防滥用信息；MCP 授权包含设备/客户端标识、授权范围与过期时间。',
          'Abuse Reports and MCP Authorizations: Abuse reports include the reported domain, category, explanation, optional contact details, and anti-abuse technical signals. MCP authorizations record client labels, permission scopes, and expiration timestamps.',
        )}</li>
        <li>{tr(
          '本地 Cookie 与缓存：浏览器仅保存维持登录所需的会话 Cookie、语言与主题偏好设置，以及 PWA 离线外壳所需的本地缓存，不用于跨站广告追踪。',
          'Cookies and Local Storage: Your browser stores only strictly necessary session cookies, language and theme preferences, and PWA app caches. We do not use third-party advertising or cross-site tracking cookies.',
        )}</li>
      </ol>
    </Panel>

    <Panel title={tr('第三条 信息使用目的', 'Article 3 Purposes of Processing')}>
      <ul>
        <li>{tr(
          '履行服务协议：完成 Passkey 注册与登录、验证域名可用性、向 Cloudflare DNS 发布与同步记录、处理域名续期/过户/释放以及提供内置邮箱收发功能；',
          'Service Delivery: Authenticating passkey sign-ups and sign-ins, checking domain availability, publishing DNS records, managing renewals/transfers/releases, and operating built-in mail;',
        )}</li>
        <li>{tr(
          '维护系统安全与反滥用：识别异常流量、限制高频请求、拦截机器批量注册、核查滥用举报并执行封禁或域名回收；',
          'Security and Anti-Abuse: Detecting anomalous traffic, enforcing rate limits, preventing automated duplicate sign-ups, investigating abuse reports, and enforcing compliance;',
        )}</li>
        <li>{tr(
          '故障排查与合规义务：通过审计记录定位系统故障，并依法响应有效的司法或行政机关合法要求。',
          'Diagnostics and Legal Compliance: Troubleshooting system errors via audit logs and complying with valid legal obligations.',
        )}</li>
      </ul>
    </Panel>

    <Panel title={tr('第四条 第三方服务与数据共享', 'Article 4 Third-Party Providers and Disclosure')}>
      <p>{tr(
        '我们不会向任何第三方出售、出租或交易您的个人数据。仅在以下必要情形下，相关信息会被传输或披露：',
        'We never sell, rent, or trade your personal data. Information is shared or transmitted only in the following circumstances:',
      )}</p>
      <ul>
        <li>{tr(
          '基础设施与上游服务商：本服务依托 Cloudflare Workers、D1 数据库、Cloudflare DNS、R2 存储、Email Routing / Email Service 及 Turnstile（若启用）运行，相关请求与数据将由 Cloudflare 按其服务条款与隐私政策处理；',
          'Infrastructure Providers: The Service runs on Cloudflare Workers, D1, Cloudflare DNS, R2, Email Routing/Service, and Turnstile (where enabled); data processed through these components is handled by Cloudflare under its applicable terms and privacy policy;',
        )}</li>
        <li>{tr(
          '公开域名目录与 DNS 解析：已激活的 DNS 记录面向全球互联网公开解析；若站点启用公开域名目录，已激活的子域名名称及相关公开状态将在目录中展示；',
          'Public DNS and Directory: Active DNS records are publicly resolvable worldwide. Where the public directory is enabled, active subdomain names and public status may be listed;',
        )}</li>
        <li>{tr(
          '法律要求与权益保护：为遵守适用法律法规、法院裁定或政府主管部门的强制性要求，或为保护本服务、用户及公众的安全与合法权益所必需。',
          'Legal Necessity: When required by applicable law, court order, or binding governmental request, or to protect the safety, rights, and property of the Service, users, or the public.',
        )}</li>
      </ul>
    </Panel>

    <Panel title={tr('第五条 数据保存期限与安全措施', 'Article 5 Retention and Security')}>
      <p>{tr(
        '我们仅在实现本政策所述目的所需的期限内保存您的数据，具体规则如下：',
        'We retain personal data only as long as necessary for the purposes set out in this Policy:',
      )}</p>
      <ul>
        <li>{tr(
          '临时认证挑战与过期会话由每小时运行的定时任务自动清理；',
          'Expired authentication challenges and sessions are automatically purged by hourly scheduled tasks;',
        )}</li>
        <li>{tr(
          '应用审计日志通常保留约一年；邮箱垃圾箱中的邮件在 30 天后自动清除，主动释放邮箱地址后将永久删除其全部邮件与附件；',
          'Application audit records are normally retained for approximately one year; mail in Trash expires after 30 days, and releasing a mailbox permanently deletes all messages and attachments;',
        )}</li>
        <li>{tr(
          '您在转移或释放全部域名后可在账户设置中主动注销账户。账户注销后，系统将移除您的账户资料、Passkey 公钥、会话、协议同意记录及设备指纹关联；但为调查未决滥用举报、防范恶意重复注册或履行法定义务所需的必要记录除外。',
          'You may delete your account in Account settings after transferring or releasing all domains. Deletion removes your profile, passkeys, sessions, consent records, and device fingerprint associations, except where retention is strictly required for active abuse investigations, security, or legal obligations.',
        )}</li>
      </ul>
      <p>{tr(
        '我们采取全站 HTTPS 传输加密、安全 HTTP 响应头、严格来源校验、加密摘要及权限隔离等技术与管理措施保护数据安全，但请理解互联网环境下不存在绝对无风险的传输或存储方式。',
        'We implement HTTPS transport encryption, strict origin checks, cryptographic digests, and access controls to safeguard data; however, no internet transmission or storage system can be guaranteed 100% secure.',
      )}</p>
    </Panel>

    <Panel title={tr('第六条 您的权利与未成年人保护', 'Article 6 Your Rights and Minors')}>
      <p>{tr(
        '根据适用法律，您有权查询、更正或删除您的账户信息，管理或撤销 Passkey 凭据与 MCP 授权，导出或复制您的 DNS 配置，并在满足条件时注销账户。大部分操作可直接在「账户」及「域名」页面自助完成；如需进一步协助或行使法定数据权利，请通过本站公布的联系渠道与我们联系。',
        'Subject to applicable law, you have the right to access, correct, or delete your account information, manage or revoke passkeys and MCP authorizations, copy your DNS configurations, and delete your account. Most actions are available directly in Account and Domain settings; for additional requests, contact us through the published channel.',
      )}</p>
      <p>{tr(
        '本服务不面向未达到适用法律规定最低年龄的未成年人。若您为未成年人，请在监护人同意与指导下使用本服务；如我们发现在未经监护人同意的情况下收集了未成年人信息，将尽快予以删除。',
        'The Service is not directed at minors below the applicable legal age of digital consent without parental or guardian authorization. If we learn that we have inadvertently collected personal data from a minor without required consent, we will delete it promptly.',
      )}</p>
    </Panel>

    <Panel title={tr('第七条 政策修订与联系方式', 'Article 7 Policy Updates and Contact')}>
      <p>{tr(
        '我们可能会适时修订本隐私政策，并在本页面公布更新后的版本及生效标识。重大变更将通过显著方式通知，必要时重新取得您的同意。',
        'We may revise this Policy from time to time and publish the updated version on this page. Material changes will be notified prominently and, where required by law, submitted for your renewed consent.',
      )}</p>
      <div className="actions">
        <Link className="text-link" to="/agreement">{tr('用户协议', 'User Agreement')}</Link>
        <Link className="text-link" to="/terms">{tr('服务条款', 'Terms of Service')}</Link>
        <Link className="text-link" to="/about">{tr('项目与联系渠道', 'Project and contact channels')}</Link>
      </div>
    </Panel>
  </article>;
}

export function Terms() {
  const { tr } = useLocale();
  return <article className="narrow stack legal-document">
    <PageTitle title={tr('服务条款', 'Terms of Service')} subtitle={tr('版本', 'Version') + ' ' + LEGAL_VERSION} />
    <Panel title={tr('第一条 服务与域名使用权', 'Article 1 Service and Domain Rights')}>
      <p>{tr(
        'Dotlo 提供免费的二级域名或子域名注册、DNS 解析管理及可选内置邮箱服务。成功认领后，您可在对应后缀规则和登记期限内管理获分配的名称；该授权仅赋予在本站规则内配置该子域名的权限，上级主域名的所有权和注册人资格由原权利人保留。',
        'Dotlo provides free subdomain registration, DNS management, and optional built-in mail. A successful claim grants you the right to manage the allocated name subject to its suffix rules and registration period. Ownership and registrant title of the parent domain remain with its original holder.',
      )}</p>
      <p>{tr(
        '域名能否分配取决于名称可用性、保留名称、后缀规则、人工审核以及账户与全站配额。管理页面列明各后缀支持的记录类型、数量上限和代理选项；查询结果仅反映当时状态，以注册确认成功为准。',
        'Allocation depends on name availability, reserved names, suffix rules, review requirements, and account and site capacity. The management interface specifies supported record types, limits, and proxy options; lookup results are non-binding until a claim succeeds.',
      )}</p>
    </Panel>
    <Panel title={tr('第二条 续期、转移与释放', 'Article 2 Renewals, Transfers, and Release')}>
      <p>{tr(
        '请以域名详情中的到期时间、续期窗口和宽限期为准。到期后解析可能暂停，宽限期结束后域名及其记录可被系统自动回收。请及时续期并自行保存所需的 DNS 配置备份。',
        'Check the expiry date, renewal window, and grace period in your domain details. DNS resolution may stop upon expiry, and the domain and its records may be reclaimed after the grace period. Renew in time and keep independent backups of your DNS configuration.',
      )}</p>
      <p>{tr(
        '转移码可用于将域名和关联的 DNS 记录过户至另一账户，请仅向预定接收方提供转移码。主动释放将撤下解析记录并使该名称重新开放分配；DNS 缓存可能延迟反映变更。',
        'A transfer code transfers control of a domain and its DNS records to another account; share it only with the intended recipient. Releasing a name removes its DNS records and returns it to the available pool; DNS caches may delay visible propagation.',
      )}</p>
    </Panel>
    <Panel title={tr('第三条 可接受使用', 'Article 3 Acceptable Use')}>
      <p>{tr(
        '您须遵守适用法律、尊重第三方合法权益，并确保所配置的 DNS 记录及通过域名提供的内容具备合法授权。严禁将域名或邮箱用于网络钓鱼、欺诈、恶意软件分发、垃圾信息、未授权访问、干扰网络服务或其他违法活动。',
        'You must comply with applicable law, respect third-party rights, and hold all required permissions for your DNS records and hosted content. Phishing, fraud, malware distribution, spam, unauthorized access, service disruption, and unlawful conduct are strictly prohibited.',
      )}</p>
      <p>{tr(
        '禁止冒用他人身份、侵害知识产权、通过多账户或自动化手段规避配额与频率限制，或以任何方式损害本服务的安全与稳定运行。',
        'Impersonating others, infringing intellectual property, evading quotas or rate limits via multiple accounts or automation, or interfering with site security and stability is prohibited.',
      )}</p>
    </Panel>
    <Panel title={tr('第四条 举报与处置', 'Article 4 Reports and Enforcement')}>
      <p>{tr(
        '发现涉嫌滥用时，可通过举报页面提交域名、说明和相关证据。Dotlo 有权对举报进行调查，并在保护用户、第三方或服务安全、执行本条款或履行法律义务所必需时，采取暂停 DNS 解析、限制账户或回收域名等措施。',
        'Suspected abuse may be reported with the domain name, description, and evidence. Dotlo may investigate reports and suspend DNS, restrict accounts, or reclaim domains where necessary to protect users, third parties, or the Service, enforce these terms, or comply with legal obligations.',
      )}</p>
      <p>{tr(
        '在合法且可行的情况下，我们将说明影响您账户或域名的处置原因，您可通过本站公布的联系渠道提交补充材料或申请复核。',
        'Where lawful and practicable, Dotlo will explain enforcement actions affecting your account or domain. Use the published contact channel to submit additional information or request a review.',
      )}</p>
      <Link className="text-link fit" to="/report">{tr('举报滥用', 'Report abuse')}</Link>
    </Panel>
    <Panel title={tr('第五条 服务可用性与责任限制', 'Article 5 Availability and Liability')}>
      <p>{tr(
        '本服务按「现状」与「可用」状态提供。维护、故障、上游基础设施变更或安全事件均可能导致服务中断，请为依赖域名的业务保留独立备选方案。',
        'The Service is provided on an as-is and as-available basis. Maintenance, outages, upstream changes, or security incidents may interrupt access. Maintain independent fallbacks for services relying on your domain.',
      )}</p>
      <p>{tr(
        '在适用法律允许的最大范围内，Dotlo 不对任何间接损失或因第三方服务中断造成的损失承担责任。适用法律赋予您的强制性权利及依法不得排除的责任继续有效。',
        'To the maximum extent permitted by applicable law, Dotlo is not liable for indirect damages or losses caused by third-party service outages. Mandatory statutory rights that cannot lawfully be excluded remain intact.',
      )}</p>
    </Panel>
    <Panel title={tr('第六条 数据权利与开源许可', 'Article 6 Data Rights and Software License')}>
      <p>{tr(
        '您对自己合法提供的内容保留原有权利。通过提交 DNS 记录，您授权 Dotlo 及上游 DNS 服务商在提供服务所需范围内存储、传输并公开解析该等记录。个人数据的处理方式详见《隐私政策》。',
        'You retain rights in content you lawfully provide. By submitting DNS records, you authorize Dotlo and its DNS provider to store, transmit, and publicly resolve those records as required to deliver the Service. Personal data handling is governed by the Privacy Policy.',
      )}</p>
      <p>{tr(
        '本条款规范托管服务的使用规则。Dotlo 软件的复制、修改和分发权限受 AGPL-3.0-only 开源许可证约束。',
        'These terms govern use of the hosted Service. Rights to copy, modify, and distribute the Dotlo software are governed by AGPL-3.0-only.',
      )}</p>
      <div className="actions">
        <Link className="text-link" to="/agreement">{tr('用户协议', 'User Agreement')}</Link>
        <Link className="text-link" to="/privacy">{tr('隐私政策', 'Privacy Policy')}</Link>
        <Link className="text-link" to="/about">{tr('关于与源码', 'About and source code')}</Link>
      </div>
    </Panel>
  </article>;
}

export function About({ contact }: { contact?: string }) {
  const { tr } = useLocale();
  return <article className="narrow stack legal-document">
    <PageTitle title={tr('关于 Dotlo', 'About Dotlo')} subtitle={tr('免费的子域名注册和 DNS 管理', 'Free subdomain registration and DNS management')} />
    <Panel title={tr('开源许可证与对应源码', 'Open-source license and corresponding source')}>
      <p>{tr(
        'Dotlo 程序采用 GNU Affero General Public License 第 3 版（AGPL-3.0-only）。任何使用本站的人都可以免费下载对应源码，其中包括构建与运行所需的项目文件。',
        'Dotlo is licensed under the GNU Affero General Public License version 3 (AGPL-3.0-only). Anyone using this site can download the corresponding source at no charge, including the project files used to build and run it.',
      )}</p>
      <div className="actions">
        <a className="button primary" href={source.archive}>{tr('下载对应源码', 'Download corresponding source')}</a>
        <a className="button secondary" href={source.tree}>{tr('浏览源码', 'Browse source')}</a>
        <a className="button secondary" href={source.license}>{tr('查看许可证', 'View license')}</a>
      </div>
      {source.commit && <p className="muted break">{tr('部署提交', 'Deployed commit')} <code>{source.commit}</code></p>}
    </Panel>
    <Panel title={tr('项目与联系', 'Project and contact')}>
      <div className="actions">
        <a className="text-link" href={source.repository}>{tr('项目仓库', 'Project repository')}</a>
        <Link className="text-link" to="/report">{tr('举报滥用', 'Report abuse')}</Link>
        {contact && <a className="text-link break" href={'mailto:' + contact}>{contact}</a>}
      </div>
      <div className="actions">
        <Link className="text-link" to="/agreement">{tr('用户协议', 'User Agreement')}</Link>
        <Link className="text-link" to="/privacy">{tr('隐私政策', 'Privacy Policy')}</Link>
        <Link className="text-link" to="/terms">{tr('服务条款', 'Terms of Service')}</Link>
      </div>
    </Panel>
  </article>;
}

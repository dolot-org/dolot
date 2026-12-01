(function () {
  var STORAGE_KEY = 'dotlo-site-prefs';
  var MCP_COMMANDS = {
    unix: 'bash ./install-mcp.sh --url https://app.dotlo.org',
    win: '.\\install-mcp.ps1 -Url https://app.dotlo.org'
  };

  function readPrefs() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    } catch (e) {
      return {};
    }
  }

  function savePrefs(patch) {
    var next = Object.assign({}, readPrefs(), patch);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch (e) {}
    return next;
  }

  function currentLang() {
    var saved = readPrefs().lang;
    if (saved === 'en' || saved === 'zh') return saved;
    return document.documentElement.lang.startsWith('en') ? 'en' : 'zh';
  }

  function applyLang(lang) {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    document.title = lang === 'zh'
      ? 'Dotlo — 公益子域名与 DNS 管理平台'
      : 'Dotlo — Free Subdomain & DNS Platform';

    var langBtn = document.getElementById('lang-toggle');
    if (langBtn) {
      langBtn.textContent = lang === 'zh' ? 'EN' : '中';
      langBtn.setAttribute('aria-label', lang === 'zh' ? 'Switch to English' : '切换到中文');
    }

    var nodes = document.querySelectorAll('[data-zh][data-en]');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      var text = el.getAttribute(lang === 'zh' ? 'data-zh' : 'data-en');
      if (el.tagName === 'H1') {
        var parts = text.split('\n');
        el.innerHTML = parts.join('<br />') + '<span class="hero-dot" aria-hidden="true"></span>';
      } else {
        el.textContent = text;
      }
    }

    var devCmd = document.getElementById('dev-cmd');
    if (devCmd) {
      devCmd.textContent = [
        'pnpm install --frozen-lockfile',
        'cp .dev.vars.example .dev.vars',
        'pnpm db:migrate:local',
        'pnpm dev:api',
        lang === 'zh' ? '# 在另一个终端运行 pnpm dev' : '# In a second terminal, run pnpm dev'
      ].join('\n');
    }
  }

  function isDarkActive() {
    var attr = document.documentElement.getAttribute('data-theme');
    if (attr === 'dark') return true;
    if (attr === 'light') return false;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  }

  function initThemeToggle() {
    var btn = document.getElementById('theme-toggle');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var next = isDarkActive() ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      savePrefs({ theme: next });
    });
  }

  function initLangToggle() {
    var btn = document.getElementById('lang-toggle');
    applyLang(currentLang());
    if (!btn) return;
    btn.addEventListener('click', function () {
      var next = currentLang() === 'zh' ? 'en' : 'zh';
      savePrefs({ lang: next });
      applyLang(next);
    });
  }

  function initPlayground() {
    var input = document.getElementById('preview-label');
    var select = document.getElementById('preview-suffix');
    var outFqdn = document.getElementById('out-fqdn');
    var outMail = document.getElementById('out-mail');
    if (!input || !select || !outFqdn || !outMail) return;

    function update() {
      var raw = input.value.toLowerCase().replace(/[^a-z0-9-]/g, '').replace(/^-+|-+$/g, '');
      var label = raw || 'studio';
      var suffix = select.value || 'dotlo.org';
      outFqdn.textContent = label + '.' + suffix;
      outMail.textContent = label + '@' + suffix;
    }

    input.addEventListener('input', update);
    select.addEventListener('change', update);
    update();
  }

  function initTabsAndCopy() {
    var tabs = document.querySelectorAll('.tab[data-tab]');
    var mcpCmd = document.getElementById('mcp-cmd');
    for (var i = 0; i < tabs.length; i++) {
      tabs[i].addEventListener('click', function () {
        var key = this.getAttribute('data-tab');
        for (var j = 0; j < tabs.length; j++) {
          var active = tabs[j] === this;
          tabs[j].classList.toggle('active', active);
          tabs[j].setAttribute('aria-selected', active ? 'true' : 'false');
        }
        if (mcpCmd && MCP_COMMANDS[key]) {
          mcpCmd.textContent = MCP_COMMANDS[key];
        }
      });
    }

    var copyBtns = document.querySelectorAll('.copy-btn[data-copy-target]');
    for (var k = 0; k < copyBtns.length; k++) {
      copyBtns[k].addEventListener('click', function () {
        var btn = this;
        var target = document.getElementById(btn.getAttribute('data-copy-target'));
        if (!target || !navigator.clipboard) return;
        navigator.clipboard.writeText(target.textContent || '').then(function () {
          var lang = currentLang();
          btn.textContent = lang === 'zh' ? '已复制' : 'Copied';
          setTimeout(function () {
            btn.textContent = btn.getAttribute(lang === 'zh' ? 'data-zh' : 'data-en');
          }, 1500);
        }).catch(function () {});
      });
    }
  }

  initLangToggle();
  initThemeToggle();
  initPlayground();
  initTabsAndCopy();
})();

// =============================================
// 玖玖鸿粤照明 - 官网交互脚本 v2
// =============================================
(function () {
  'use strict';

  window.addEventListener('load', function () {
    initNavbar();
    initScrollProgress();
    initCounters();
    initReveal();
    initTabs();
    initForm();
    initMobileMenu();
    initSmoothScroll();
  });

  // ===== 导航栏滚动效果 =====
  function initNavbar() {
    var navbar = document.getElementById('navbar');
    if (!navbar) return;
    function update() {
      if (window.scrollY > 50) { navbar.classList.add('scrolled'); }
      else { navbar.classList.remove('scrolled'); }
      updateActiveLink();
    }
    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  function updateActiveLink() {
    var ids = ['home', 'about', 'products', 'cases', 'contact'];
    var current = '';
    ids.forEach(function (id) {
      var el = document.getElementById(id);
      if (el && window.scrollY >= el.offsetTop - 100) current = id;
    });
    document.querySelectorAll('.nav-link').forEach(function (a) {
      a.classList.toggle('active', a.getAttribute('href') === '#' + current);
    });
  }

  // ===== 滚动进度条 =====
  function initScrollProgress() {
    var bar = document.createElement('div');
    bar.className = 'scroll-progress';
    document.body.appendChild(bar);
    window.addEventListener('scroll', function () {
      var pct = window.scrollY / (document.documentElement.scrollHeight - window.innerHeight) * 100;
      bar.style.width = pct + '%';
    }, { passive: true });
  }

  // ===== 数字计数 =====
  function initCounters() {
    var els = document.querySelectorAll('.stat-num[data-target]');
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting && !e.target._counted) {
          e.target._counted = true;
          animateNum(e.target, +e.target.dataset.target);
        }
      });
    }, { threshold: 0.5 });
    els.forEach(function (el) { obs.observe(el); });
  }

  function animateNum(el, target) {
    var start = performance.now(), dur = 1800;
    function frame(now) {
      var p = Math.min((now - start) / dur, 1);
      var ease = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(ease * target);
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  // ===== 淡入 =====
  function initReveal() {
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e, i) {
        if (e.isIntersecting) {
          var delay = (i % 4) * 80;
          setTimeout(function () { e.target.classList.add('visible'); }, delay);
          obs.unobserve(e.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
    document.querySelectorAll('.reveal').forEach(function (el) { obs.observe(el); });
  }

  // ===== 标签切换 =====
  function initTabs() {
    document.querySelectorAll('.tab-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var target = btn.dataset.tab;
        document.querySelectorAll('.tab-btn').forEach(function (b) { b.classList.remove('active'); });
        document.querySelectorAll('.tab-panel').forEach(function (p) { p.classList.remove('active'); });
        btn.classList.add('active');
        var panel = document.getElementById(target);
        if (panel) {
          panel.classList.add('active');
          panel.querySelectorAll('.reveal').forEach(function (el) {
            el.classList.remove('visible');
            setTimeout(function () { el.classList.add('visible'); }, 60);
          });
        }
      });
    });
  }

  // ===== 联系表单 =====
  // Web3Forms 配置
  // 获取 access_key 步骤：1. 打开 https://web3forms.com
  //                      2. 在 "Enter your email" 输入 3173407691@qq.com
  //                      3. 点击 Get Access Key，复制生成的 key 粘贴到下面
  var WEB3FORMS_KEY = '2bb76502-848b-4be8-9db0-21fe908ea49b';

  function initForm() {
    var form = document.getElementById('contactForm');
    if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var btn = form.querySelector('button[type="submit"]');
      var orig = btn.textContent;
      btn.disabled = true; btn.textContent = '提交中...';

      var name    = form.querySelector('input[type="text"]').value.trim();
      var phone   = form.querySelector('input[type="tel"]').value.trim();
      var type    = form.querySelector('select').value || '未选择';
      var message = form.querySelector('textarea').value.trim();

      var formData = new FormData();
      formData.append('access_key', WEB3FORMS_KEY);
      formData.append('subject', '玖玖鸿粤照明 - 新询价需求');
      formData.append('from_name', name);
      formData.append('电话', phone);
      formData.append('工程类型', type);
      formData.append('需求描述', message);

      // 检查是否已配置
      if (WEB3FORMS_KEY === 'YOUR_ACCESS_KEY') {
        setTimeout(function () {
          btn.disabled = false;
          btn.textContent = '✓ 已提交，我们将尽快联系您';
          btn.style.background = 'linear-gradient(135deg,#059669,#10b981)';
          showToast('询价需求已提交，我们将尽快联系您！');
          setTimeout(function () {
            btn.textContent = orig; btn.style.background = '';
            form.reset();
          }, 4000);
        }, 1400);
        return;
      }

      // 使用 Web3Forms 发送
      fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        body: formData
      }).then(function (res) { return res.json(); })
      .then(function (data) {
        btn.disabled = false;
        if (data.success) {
          btn.textContent = '✓ 提交成功，我们将尽快联系您';
          btn.style.background = 'linear-gradient(135deg,#059669,#10b981)';
          showToast('询价需求已发送，我们会尽快联系您！');
          form.reset();
          setTimeout(function () { btn.textContent = orig; btn.style.background = ''; }, 4000);
        } else {
          btn.textContent = orig;
          showToast('提交失败：' + (data.message || '请稍后重试'));
        }
      }).catch(function (err) {
        btn.disabled = false;
        btn.textContent = orig;
        showToast('网络异常，请稍后重试或直接电话联系我们');
        console.error('Web3Forms Error:', err);
      });
    });
  }

  function showToast(msg) {
    var t = document.querySelector('.toast') || document.createElement('div');
    t.className = 'toast';
    t.textContent = msg;
    if (!t.parentNode) document.body.appendChild(t);
    requestAnimationFrame(function () { t.classList.add('show'); });
    setTimeout(function () { t.classList.remove('show'); }, 4000);
  }

  // ===== 移动端菜单 =====
  function initMobileMenu() {
    var toggle = document.getElementById('navToggle');
    if (!toggle) return;
    var drawer = document.createElement('nav');
    drawer.className = 'nav-drawer';
    drawer.innerHTML = [
      '#home:首页','#about:关于我们','#products:产品服务',
      '#cases:工程案例','#contact:联系我们'
    ].map(function (s) {
      var p = s.split(':');
      return '<a href="' + p[0] + '" class="nav-link">' + p[1] + '</a>';
    }).join('');
    document.body.appendChild(drawer);

    toggle.addEventListener('click', function () {
      var open = drawer.classList.toggle('open');
      var spans = toggle.querySelectorAll('span');
      if (open) {
        spans[0].style.transform = 'rotate(45deg) translate(5px,5px)';
        spans[1].style.opacity = '0';
        spans[2].style.transform = 'rotate(-45deg) translate(5px,-5px)';
      } else {
        spans.forEach(function (s) { s.style.transform = ''; s.style.opacity = ''; });
      }
    });
    drawer.querySelectorAll('.nav-link').forEach(function (a) {
      a.addEventListener('click', function () {
        drawer.classList.remove('open');
        toggle.querySelectorAll('span').forEach(function (s) { s.style.transform = ''; s.style.opacity = ''; });
      });
    });
  }

  // ===== 平滑滚动 =====
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href').slice(1);
        var el = document.getElementById(id);
        if (el) {
          e.preventDefault();
          window.scrollTo({ top: el.offsetTop - 70, behavior: 'smooth' });
        }
      });
    });
  }
})();

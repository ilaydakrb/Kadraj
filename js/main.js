
(function () {
  'use strict';

  function isSafeAnnouncementAttachment(attachment) {
    if (!attachment || typeof attachment.name !== 'string' || typeof attachment.data !== 'string') return false;
    if (!/\.(pdf|doc|docx|png|jpe?g|gif|webp|avif)$/i.test(attachment.name)) return false;
    var match = attachment.data.match(/^data:([^;,]+);base64,/i);
    if (!match) return false;
    var type = match[1].toLowerCase();
    return type === 'application/pdf' || type === 'application/msword' ||
      type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || type.indexOf('image/') === 0;
  }

  function getAnnouncementAttachments(item) {
    return Array.isArray(item && item.attachments) ? item.attachments.filter(isSafeAnnouncementAttachment) : [];
  }

  function getPublicAnnouncements() {
    var fallback = [
      { id: 'gerilim-haftasi', title: 'Gerilim haftası başladı', category: 'Seçki', date: '2026-11-29', content: 'Gece Bulvarı ve Mükemmeliyetçi ile gizem dolu hikâyeleri keşfedin. Karakterlerin kararlarını, ipuçlarını ve final tahminlerinizi sinema sohbetinizde tartışın.', addedAt: '2026-11-29T12:00:00.000Z' },
      { id: 'belgesel-rotasi', title: 'Hafta sonu: belgesel rotası', category: 'Etkinlik', date: '2026-11-28', content: 'Gümüş Perde Günlükleri seçkisi bu hafta sonunun odağında. Sinema tarihine ve yaratıcı sürece ilgi duyanlar için hazırlanan tanıtım sayfasına Ürünlerimiz bölümünden ulaşabilirsiniz.', addedAt: '2026-11-28T12:00:00.000Z' },
      { id: 'sinema-kulubu', title: 'Öğrenci sinema kulübü', category: 'Duyuru', date: '2026-11-27', content: 'Sinema üzerine birlikte düşünmek isteyen öğrenciler için kurgusal kulüp programımız hazır. Her buluşmada bir tür, bir karakter ve bir anlatım tekniği ele alınıyor. Görüşlerinizi iletişim formundan paylaşabilirsiniz.', addedAt: '2026-11-27T12:00:00.000Z' },
      { id: 'yeni-sezon', title: 'Yeni sezon, yeni hikâyeler', category: 'Kampanya', date: '2026-11-26', content: 'Dizi seçkimizde Gece Bulvarı, Mükemmeliyetçi ve Mesai Sonrası Şehir öne çıkıyor. Katalogda Dizi filtresini kullanarak tümünü inceleyin. Bu tanıtımda satın alma veya ücretli abonelik bulunmuyor.', addedAt: '2026-11-26T12:00:00.000Z' },
      { id: 'izleyici-onerisi', title: 'Senin önerin, bizim seçkimiz', category: 'Katılım', date: '2026-11-25', content: 'Katalogda görmek istediğiniz türü veya ele alınmasını istediğiniz konuyu bizimle paylaşın. İletişim sayfasındaki Öneri seçeneğini kullanın. Yerel sürümde mesajınız yönetici paneline kaydedilir.', addedAt: '2026-11-25T12:00:00.000Z' },
      { id: 'kadraj-her-ekranda', title: 'Kadraj artık her ekranda', category: 'Yenilik', date: '2026-11-24', content: 'Telefon, tablet ve bilgisayar için uyarlanmış yeni tasarımımızı keşfedin. Menüden tüm sayfalara ulaşabilir, duyuruları açılır pencerede okuyabilir ve katalog istatistiklerini inceleyebilirsiniz.', addedAt: '2026-11-24T12:00:00.000Z' }
    ];
    var announcements;
    try {
      var stored = JSON.parse(localStorage.getItem('kadraj-duyurular') || 'null');
      announcements = Array.isArray(stored) ? stored : fallback;
    } catch (error) { announcements = fallback; }
    return announcements.slice().sort(function (a, b) {
      return new Date(b.addedAt || b.date || 0) - new Date(a.addedAt || a.date || 0);
    });
  }

  function createAnnouncementAttachmentLink(attachment) {
    var link = document.createElement('a');
    link.className = 'announcement-attachment-link';
    link.href = attachment.data;
    link.download = attachment.name;
    link.rel = 'noopener';
    var dataType = (attachment.data.match(/^data:([^;,]+);/i) || [])[1] || '';
    var attachmentType = String(attachment.type || dataType).toLowerCase();
    if (attachmentType.indexOf('image/') === 0) {
      var image = document.createElement('img');
      image.className = 'announcement-attachment-image';
      image.src = attachment.data;
      image.alt = attachment.name;
      link.setAttribute('aria-label', 'Resmi indir: ' + attachment.name);
      link.append(image);
    } else {
      link.textContent = 'Ekli dosyayı indir · ' + attachment.name;
    }
    return link;
  }

  /* --- Header: transparent -> solid on scroll --- */
  function initHeader() {
    var header = document.getElementById('siteHeader');
    if (!header) return;
    var solidAt = 40;
    function onScroll() {
      header.classList.toggle('is-scrolled', window.scrollY > solidAt);
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  function initHeaderSubmenus() {
    var submenuGroups = [
      {
        href: 'misyon-vizyon.html',
        title: 'Misyon-Vizyon',
        links: [['Misyonumuz', '#mission-title'], ['Vizyonumuz', '#vision-title'], ['Değerlerimiz', '#values-title']]
      },
      {
        href: 'birimlerimiz.html',
        title: 'Birimlerimiz',
        links: [['İçerik ve Seçki', '#department-content-title'], ['Editoryal ve Duyuru', '#department-editorial-title'], ['Tasarım ve Teknoloji', '#department-design-title'], ['İzleyici İlişkileri', '#department-relations-title']]
      }
    ];
    submenuGroups.forEach(function (group) {
      var desktopLink = document.querySelector('.primary-nav a[href="' + group.href + '"]');
      if (desktopLink && !desktopLink.parentElement.querySelector('.nav-submenu')) {
        var parent = desktopLink.parentElement;
        parent.classList.add('nav-dropdown');
        var menu = document.createElement('div'); menu.className = 'nav-submenu';
        menu.setAttribute('aria-label', group.title + ' alt menüsü');
        group.links.forEach(function (item) {
          var link = document.createElement('a'); link.href = group.href + item[1]; link.textContent = item[0]; menu.append(link);
        });
        parent.append(menu);
      }

      var mobileLink = document.querySelector('.mobile-nav > a[href="' + group.href + '"]');
      if (mobileLink && !mobileLink.nextElementSibling?.classList.contains('mobile-nav-submenu')) {
        var menu = document.createElement('details'); menu.className = 'mobile-nav-submenu';
        var summary = document.createElement('summary'); summary.textContent = group.title;
        var overview = document.createElement('a'); overview.href = group.href; overview.textContent = 'Genel bakış';
        menu.append(summary, overview);
        group.links.forEach(function (item) {
          var link = document.createElement('a'); link.href = group.href + item[1]; link.textContent = item[0]; menu.append(link);
        });
        mobileLink.replaceWith(menu);
      }
    });
  }

  function initFooterContactDetails() {
    var footerTop = document.querySelector('.site-footer .footer-top');
    if (!footerTop || footerTop.querySelector('.footer-contact-info')) return;
    var column = document.createElement('section');
    column.className = 'footer-col footer-contact-info';
    column.setAttribute('aria-label', 'İletişim bilgileri');
    var heading = document.createElement('h4'); heading.textContent = 'İletişim bilgileri';
    var details = document.createElement('address');
    details.className = 'footer-contact-details';
    [
      'Açık adres (örnek konum): Caferağa Mahallesi, General Asım Gündüz Caddesi No: 29, 34710 Kadıköy / İstanbul',
      'Telefon (temsili): +90 000 000 00 00',
      'Tasarımcı: İlayda Karabaşoğlu'
    ].forEach(function (text) {
      var line = document.createElement('p'); line.textContent = text; details.append(line);
    });
    column.append(heading, details);
    footerTop.append(column);
  }

  function redirectInstitutionalSubpages() {
    var redirects = {
      'misyonumuz.html': 'misyon-vizyon.html#mission-title',
      'vizyonumuz.html': 'misyon-vizyon.html#vision-title',
      'degerlerimiz.html': 'misyon-vizyon.html#values-title',
      'icerik-secki.html': 'birimlerimiz.html#department-content-title',
      'editorial-duyuru.html': 'birimlerimiz.html#department-editorial-title',
      'tasarim-teknoloji.html': 'birimlerimiz.html#department-design-title',
      'izleyici-iliskileri.html': 'birimlerimiz.html#department-relations-title'
    };
    var fileName = window.location.pathname.split('/').pop();
    if (!redirects[fileName]) return;
    var main = document.getElementById('main');
    if (main) main.hidden = true;
    window.location.replace(redirects[fileName]);
  }

  /* --- Mobile nav toggle --- */
  function initMobileNav() {
    var toggle = document.getElementById('navToggle');
    var panel = document.getElementById('mobileNav');
    if (!toggle || !panel) return;

    function close() {
      panel.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Menüyü aç');
    }
    function open() {
      panel.classList.add('is-open');
      toggle.setAttribute('aria-expanded', 'true');
      toggle.setAttribute('aria-label', 'Menüyü kapat');
    }

    toggle.addEventListener('click', function () {
      if (panel.classList.contains('is-open')) { close(); } else { open(); }
    });

    // close when a link is tapped or on Escape / resize to desktop
    panel.addEventListener('click', function (e) {
      if (e.target.closest('a')) { close(); }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { close(); }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 820) { close(); }
    });
  }

  /* --- Header search shortcut --- */
  function initHeaderSearch() {
    var searchButtons = document.querySelectorAll('button[aria-label="Yapımlarda ara"]');
    searchButtons.forEach(function (button) {
      button.addEventListener('click', function () {
        var search = document.getElementById('catalog-search');
        if (search) {
          search.focus();
          search.scrollIntoView({ behavior: 'smooth', block: 'center' });
          return;
        }
        window.location.href = 'urunlerimiz.html?ara=1';
      });
    });
  }

  /* --- Horizontal scroll rows (arrow buttons) --- */
  function initScrollRows() {
    var buttons = document.querySelectorAll('[data-scroll]');
    if (!buttons.length) return;

    buttons.forEach(function (btn) {
      var targetId = btn.getAttribute('data-target');
      var row = document.getElementById(targetId);
      if (!row) return;
      var dir = btn.getAttribute('data-scroll') === 'prev' ? -1 : 1;

      btn.addEventListener('click', function () {
        var amount = Math.max(row.clientWidth * 0.8, 260);
        row.scrollBy({ left: dir * amount, behavior: 'smooth' });
      });
    });

    // enable/disable prev-next based on scroll position
    document.querySelectorAll('.snap-row').forEach(function (row) {
      var prev = document.querySelector('[data-scroll="prev"][data-target="' + row.id + '"]');
      var next = document.querySelector('[data-scroll="next"][data-target="' + row.id + '"]');
      if (!prev && !next) return;
      function update() {
        var maxLeft = row.scrollWidth - row.clientWidth - 2;
        if (prev) prev.disabled = row.scrollLeft <= 2;
        if (next) next.disabled = row.scrollLeft >= maxLeft;
      }
      update();
      row.addEventListener('scroll', update, { passive: true });
      window.addEventListener('resize', update);
    });
  }

  /* --- Ana sayfa yapım kaydırıcısı --- */
  function initHeroCarousel() {
    var carousel = document.querySelector('[data-hero-carousel]');
    if (!carousel) return;

    var image = carousel.querySelector('[data-hero-image]');
    var content = carousel.querySelector('[data-hero-content]');
    var title = carousel.querySelector('[data-hero-title]');
    var genre = carousel.querySelector('[data-hero-genre]');
    var year = carousel.querySelector('[data-hero-year]');
    var type = carousel.querySelector('[data-hero-type]');
    var description = carousel.querySelector('[data-hero-description]');
    var links = carousel.querySelectorAll('[data-hero-link]');
    var dots = Array.from(carousel.querySelectorAll('[data-hero-go-to]'));
    var count = carousel.querySelector('[data-hero-count]');
    var previous = carousel.querySelector('[data-hero-previous]');
    var next = carousel.querySelector('[data-hero-next]');
    var pause = carousel.querySelector('[data-hero-pause]');
    if (!image || !content || !title || !genre || !year || !type || !description || !dots.length || !count || !previous || !next || !pause) return;

    var productions = [
      {
        id: 'gece-bulvari', title: 'Gece Bulvarı', type: 'Dizi', genre: 'Gerilim', year: '2026',
        image: 'img/hero.jpg',
        description: 'Karanlık tüm kıyıyı yutarken bir dedektif, ışıkların söndüğünü gören son kişinin izini sürer. Hafızasıyla yarıştığı bu gecede her sokak yeni bir tanık, her tanık yeni bir sır saklamaktadır.'
      },
      {
        id: 'uzun-gercek', title: 'Uzun Gerçek', type: 'Film', genre: 'Drama', year: '2026',
        image: 'img/backdrop.jpg',
        description: 'Yıllar sonra memleketine dönen bir gazeteci, aile arşivinde bulduğu bir mektubun peşine düşer. Uzun Gerçek, hatırlamak ile yüzleşmek arasındaki mesafeyi anlatan bir dramdır.'
      },
      {
        id: 'mukemmeliyetci', title: 'Mükemmeliyetçi', type: 'Dizi', genre: 'Bilim Kurgu', year: '2026',
        image: 'img/spotlight.jpg',
        description: 'Kusursuz görünen bir restorasyon projesindeki küçük bir hata, genç bir mimarı beklenmedik bir gizemin içine çeker. Her bölümde başka bir ayrıntı, hikâyenin yönünü değiştirir.'
      },
      {
        id: 'liman-salonu', title: 'Liman Salonu', type: 'Film', genre: 'Müzik', year: '2026',
        image: 'img/t4.jpg',
        description: 'Kıyıdaki eski bir müzik salonu kapanma tehlikesiyle karşı karşıyadır. Birbirinden farklı müzisyenler, salonun son gecesinde aynı sahneyi paylaşır; her şarkı, orada yolları kesişen insanların hikâyesini anlatır.'
      },
      {
        id: 'mesai-sonrasi-sehir', title: 'Mesai Sonrası Şehir', type: 'Dizi', genre: 'Gerilim', year: '2026',
        image: 'img/t5.jpg',
        description: 'Şehir uykuya çekilirken işlenen bir cinayet, gece vardiyasında çalışan farklı insanların yollarını kesiştirir. Her bölümde yeni bir tanığın anlatımı, olayın bilinen yönlerini yeniden sorgulatır.'
      }
    ];

    try {
      var savedProductions = JSON.parse(localStorage.getItem('kadraj-yapimlar') || 'null');
      if (Array.isArray(savedProductions) && savedProductions.length >= dots.length) {
        productions = savedProductions.slice(0, dots.length).map(function (item) {
          return { id: item.id, title: item.title, type: item.type === 'dizi' ? 'Dizi' : 'Film', genre: item.genre, year: item.year, image: item.poster || 'img/hero.jpg', description: item.description || '' };
        });
      }
    } catch (error) { /* Varsayılan seçki ekranda kalır. */ }

    productions.forEach(function (production) {
      var preload = new Image();
      preload.src = production.image;
    });

    var activeIndex = 0;
    var timer = null;
    var animationTimer = null;
    var isPaused = false;

    function applySlide(index, animate, direction) {
      activeIndex = (index + productions.length) % productions.length;
      var production = productions[activeIndex];

      if (animationTimer) { window.clearTimeout(animationTimer); }
      if (animate) {
        carousel.classList.add('is-changing');
        carousel.classList.toggle('is-changing-prev', direction < 0);
        animationTimer = window.setTimeout(updateContent, 220);
      } else {
        updateContent();
      }

      function updateContent() {
        image.src = production.image;
        image.alt = production.title + ' tanıtım görseli';
        title.textContent = production.title;
        genre.textContent = production.genre;
        year.textContent = production.year;
        type.textContent = production.type;
        description.textContent = production.description;
        links.forEach(function (link) {
          link.href = 'title.html?id=' + encodeURIComponent(production.id);
        });
        dots.forEach(function (dot, dotIndex) {
          var isActive = dotIndex === activeIndex;
          dot.classList.toggle('is-active', isActive);
          dot.setAttribute('aria-current', String(isActive));
        });
        count.textContent = (activeIndex + 1) + ' / ' + productions.length;
        carousel.classList.remove('is-changing', 'is-changing-prev');
      }
    }

    function stopTimer() {
      window.clearInterval(timer);
      timer = null;
    }

    function startTimer() {
      stopTimer();
      if (!isPaused) {
        timer = window.setInterval(function () {
          applySlide(activeIndex + 1, true, 1);
        }, 6000);
      }
    }

    previous.addEventListener('click', function () {
      applySlide(activeIndex - 1, true, -1);
      startTimer();
    });
    next.addEventListener('click', function () {
      applySlide(activeIndex + 1, true, 1);
      startTimer();
    });
    dots.forEach(function (dot) {
      dot.addEventListener('click', function () {
        var targetIndex = Number(dot.getAttribute('data-hero-go-to'));
        applySlide(targetIndex, true, targetIndex < activeIndex ? -1 : 1);
        startTimer();
      });
    });
    pause.addEventListener('click', function () {
      isPaused = !isPaused;
      pause.textContent = isPaused ? 'Oynat' : 'Duraklat';
      pause.setAttribute('aria-pressed', String(isPaused));
      if (isPaused) { stopTimer(); } else { startTimer(); }
    });

    applySlide(0, false, 1);
    startTimer();
  }

  /* --- Season tabs / episode panels (title.html) --- */
  function initTitlePage() {
    var heroImage = document.getElementById('title-hero-image');
    var nameNodes = document.querySelectorAll('[data-title-name]');
    if (!heroImage || !nameNodes.length) return;

    var productions = {
      'gece-bulvari': {
        title: 'Gece Bulvarı', type: 'Dizi', genre: 'Gerilim', year: '2026', seasons: 3,
        image: 'img/hero.jpg',
        description: 'Karanlık tüm kıyıyı yutarken bir dedektif, ışıkların söndüğünü gören son kişinin izini sürer. Hafızasıyla yarıştığı bu gecede her sokak yeni bir tanık, her tanık yeni bir sır saklamaktadır.',
        episodes: [
          [{ title: 'Son Işık', duration: '48 dk', description: 'Kıyı boyunca elektrikler kesilirken dedektif, karanlığı gören son kişinin ifadesindeki küçük bir çelişkiyi fark eder.' }, { title: 'Kayıp Kayıt', duration: '51 dk', description: 'Bulvardaki güvenlik kayıtları aynı dakikayı göstermemektedir. Bir esnafın sakladığı eski kamera, soruşturmayı kapalı sinemaya taşır.' }],
          [{ title: 'Tanıkların Sokağı', duration: '49 dk', description: 'Aynı geceyi anlatan tanıkların anıları birbirini tutmaz. Dedektif, her ifadenin ardında saklanan kişisel sırrı araştırır.' }, { title: 'Hafızanın Bedeli', duration: '53 dk', description: 'Soruşturma ilerledikçe dedektif kendi notlarının değiştiğini görür ve hangi anılarına güvenebileceğini sorgular.' }],
          [{ title: 'Kıyıdaki İz', duration: '50 dk', description: 'Yeni bir kesinti, ekibin izini şehrin terk edilmiş kıyı hattına götürür. Orada bulunan işaret, kayıp kişinin olaydan önce hazırlık yaptığını gösterir.' }, { title: 'Gece Bulvarı', duration: '56 dk', description: 'Tanıkların parçalı anlatımları tek bir gecede birleşir. Dedektif, ışıkların neden söndüğünü ve son tanığın ne gördüğünü ortaya çıkarır.' }]
        ]
      },
      'uzun-gercek': {
        title: 'Uzun Gerçek', type: 'Film', genre: 'Drama', year: '2026', seasons: 2,
        image: 'img/backdrop.jpg',
        description: 'Yıllar sonra memleketine dönen bir gazeteci, aile arşivinde bulduğu bir mektubun peşine düşer. Uzun Gerçek, hatırlamak ile yüzleşmek arasındaki mesafeyi anlatan bir dramdır.',
        episodes: [
          [
            { title: 'Eve Dönüş', duration: '48 dk', description: 'Yıllar sonra memleketine dönen gazeteci, aile evindeki arşivde kendisine bırakılmış eski bir mektup bulur.' },
            { title: 'Mektubun İzinde', duration: '51 dk', description: 'Mektuptaki izler, gazeteciyi geçmişte yarım kalmış bir aile hikâyesinin tanıklarına götürür.' }
          ],
          [
            { title: 'Eksik Sayfalar', duration: '50 dk', description: 'Arşivdeki boşluklar büyüdükçe gazeteci, mektubun neden yıllarca saklandığını araştırır.' },
            { title: 'Hatırlanan Gerçek', duration: '55 dk', description: 'Aile üyelerinin farklı anıları bir araya gelir; gazeteci hatırlamakla yüzleşmek arasında seçim yapar.' }
          ]
        ]
      },
      'mukemmeliyetci': {
        title: 'Mükemmeliyetçi', type: 'Dizi', genre: 'Bilim Kurgu', year: '2026', seasons: 3,
        image: 'img/spotlight.jpg',
        description: 'Kusursuz görünen bir restorasyon projesindeki küçük bir hata, genç bir mimarı beklenmedik bir gizemin içine çeker. Her bölümde başka bir ayrıntı, hikâyenin yönünü değiştirir.',
        episodes: [
          [{ title: 'Son Işıltı', duration: '52 dk', description: 'Elektrik şebekesi saat 21.14’te kesilir. Halloran unutabileceği her şeyi kaydetmeye başlar. Bir dükkân sahibi ise ışıkların hiç yanmadığını iddia eder.' }, { title: 'Mavi Saat', duration: '48 dk', description: 'Kendi jeneratörüyle çalışan bir caz barı bulvardaki tek aydınlık yer olur. Kayıp mühendis en son burada canlı görülmüştür.' }, { title: 'Makaradan Makaraya', duration: '55 dk', description: 'Kapalı bir sinemada projeksiyon görevlisi, Halloran’a bu geceyi anlatan ve geceden önce biten bir film izletir. Birisi filmin içine gelecekten görüntüler eklemiştir.' }],
          [{ title: 'İkinci Vardiya', duration: '50 dk', description: 'Bir yıl sonra elektrik kesintisi aynı dakikada yeniden yaşanır. Bu kez Halloran not defterini yanında tutar; ancak defter kendi el yazısıyla çoktan doldurulmuştur.' }, { title: 'Yedek Oyuncu', duration: '47 dk', description: 'Wren, Halloran’ın aklında tutamadığı dosyayı devralır ve tanıkların ifadelerini ezberlenmiş replikler gibi prova ettiğini fark eder.' }],
          [{ title: 'Kuzey Hattı', duration: '53 dk', description: 'Elektrik kesintisi şehrin üst kesimlerine yayılır ve başka bir karakol kayıt cihazını ister. Halloran hangi anılarını saklaması gerektiğine karar vermelidir.' }, { title: 'Çatıdakiler', duration: '49 dk', description: 'Hiçbir merdivenin ulaşmadığı bir çatıda bekleyen bir kalabalık vardır. Projeksiyon görevlisi hepsinin adını biliyordur.' }]
        ]
      },
      'liman-salonu': {
        title: 'Liman Salonu', type: 'Film', genre: 'Müzik', year: '2026', seasons: 2,
        image: 'img/t4.jpg',
        description: 'Kıyıdaki eski bir müzik salonu kapanma tehlikesiyle karşı karşıyadır. Birbirinden farklı müzisyenler, salonun son gecesinde aynı sahneyi paylaşır; her şarkı, orada yolları kesişen insanların hikâyesini anlatır.',
        episodes: [
          [
            { title: 'Son Gece', duration: '46 dk', description: 'Kapanma kararıyla karşı karşıya kalan Liman Salonu, birbirinden farklı müzisyenleri son bir konser için bir araya getirir.' },
            { title: 'Aynı Sahnede', duration: '49 dk', description: 'Provalar ilerledikçe müzisyenlerin kişisel hikâyeleri ortaya çıkar; her biri sahneye kendi şarkısını taşır.' }
          ],
          [
            { title: 'Sessiz Prova', duration: '47 dk', description: 'Son konser öncesi yaşanan aksilikler, müzisyenleri salonun geleceği için ortak bir karar almaya zorlar.' },
            { title: 'Son Şarkı', duration: '53 dk', description: 'Salonun son gecesinde çalınan şarkılar, sahnedeki ve salondaki insanların yollarını yeniden birleştirir.' }
          ]
        ]
      },
      'mesai-sonrasi-sehir': {
        title: 'Mesai Sonrası Şehir', type: 'Dizi', genre: 'Gerilim', year: '2026', seasons: 3,
        image: 'img/t5.jpg',
        description: 'Şehir uykuya çekilirken işlenen bir cinayet, gece vardiyasında çalışan farklı insanların yollarını kesiştirir. Her bölümde yeni bir tanığın anlatımı, olayın bilinen yönlerini yeniden sorgulatır.',
        episodes: [
          [{ title: 'Gece Vardiyası', duration: '46 dk', description: 'Bir iş merkezinde bulunan ceset, gece çalışan güvenlik görevlisi, temizlikçi ve kuryenin ifadelerini aynı soruşturmada birleştirir.' }, { title: 'Son Kart Geçişi', duration: '50 dk', description: 'Giriş kayıtlarında cinayet saatinden sonra kullanılan bir kart görünür. Kartın sahibi o gece binaya hiç gelmediğini söyler.' }],
          [{ title: 'Boş Kat', duration: '48 dk', description: 'Kapalı olduğu bilinen bir katta ışıkların yandığı ortaya çıkar. Dedektif, vardiya çizelgesindeki silinmiş bir ismin peşine düşer.' }, { title: 'Birbirini Tanıyanlar', duration: '52 dk', description: 'Tanıkların daha önce de aynı saatlerde karşılaştığı anlaşılır. Her biri diğerinin sır sakladığını düşünür.' }],
          [{ title: 'Son Tanık', duration: '49 dk', description: 'Gece otobüsünün şoförü, olay yerinden ayrılan kişiyi gördüğünü anlatır; fakat verdiği saat resmi kayıtlarla uyuşmaz.' }, { title: 'Mesai Sonrası', duration: '55 dk', description: 'Vardiya boyunca toplanan anlatımlar yeniden incelenir. Ekip, cinayetin ardındaki nedeni ve tanıkların ortak bağlantısını ortaya çıkarır.' }]
        ]
      },
      'gumus-perde-gunlukleri': {
        title: 'Gümüş Perde Günlükleri', type: 'Film', genre: 'Belgesel', year: '2026', seasons: 3,
        image: 'img/t6.jpg',
        description: 'Bir sinema salonunun geçmişinden yola çıkan bu belgesel, filmlerin nasıl hazırlandığını ve izleyicilerle nasıl buluştuğunu anlatır. Arşiv görüntüleri ve yaratıcıların anıları, sinemanın perde arkasına bir yolculuk sunar.',
        episodes: [
          [
            { title: 'Salonun Hafızası', duration: '44 dk', description: 'Eski bir sinema salonunun arşivi, filmlerin ve izleyicilerin yıllar içinde bıraktığı izleri ortaya çıkarır.' },
            { title: 'Perde Açılırken', duration: '48 dk', description: 'Yapımcılar ve sinema emekçileri, bir filmin ilk fikirden çekim aşamasına uzanan yolculuğunu anlatır.' }
          ],
          [
            { title: 'Bir Filmin Yolculuğu', duration: '46 dk', description: 'Bir yapımın tamamlanmasından seyirciyle buluşmasına kadar geçen süreç, arşiv kayıtlarıyla izlenir.' },
            { title: 'Görünmeyen Emek', duration: '51 dk', description: 'Kamera arkasındaki yaratıcı ekip, filmlerin ortaya çıkmasını sağlayan ortak çalışmayı paylaşır.' }
          ],
          [
            { title: 'Arşivden Perdeye', duration: '45 dk', description: 'Geçmişten kalan görüntüler, sinema tarihinin değişen anlatım biçimlerini bugüne taşır.' },
            { title: 'Sinemanın İzleri', duration: '52 dk', description: 'Yaratıcıların anıları ve salonun tanıklığı, sinemanın insanlarda bıraktığı kalıcı izleri bir araya getirir.' }
          ]
        ]
      }
    };

    var requestedId = new URLSearchParams(window.location.search).get('id') || 'mukemmeliyetci';
    var production = productions[requestedId] || productions.mukemmeliyetci;
    try {
      var savedProductions = JSON.parse(localStorage.getItem('kadraj-yapimlar') || 'null');
      if (Array.isArray(savedProductions)) {
        var savedProduction = savedProductions.find(function (item) { return item.id === requestedId; });
        if (savedProduction) {
          production.title = savedProduction.title || production.title;
          production.type = savedProduction.type === 'dizi' ? 'Dizi' : 'Film';
          production.genre = savedProduction.genre || production.genre;
          production.year = savedProduction.year || production.year;
          production.description = savedProduction.description || production.description;
          production.image = savedProduction.poster || production.image;
        }
      }
    } catch (error) { /* Varsayılan yapım bilgileri ekranda kalır. */ }
    var savedDetails = null;
    try {
      var detailStore = JSON.parse(localStorage.getItem('kadraj-yapim-detaylari') || '{}');
      savedDetails = detailStore[requestedId] || null;
    } catch (error) { savedDetails = null; }
    if (savedDetails) {
      if (Array.isArray(savedDetails.castCrew)) {
        var castRow = document.querySelector('.cast-row');
        if (castRow) {
          castRow.replaceChildren();
          savedDetails.castCrew.forEach(function (entry, index) {
            var parts = String(entry).split('|');
            var member = document.createElement('div'); member.className = 'cast-member'; member.setAttribute('role', 'listitem');
            var portrait = document.createElement('img'); portrait.src = 'img/cast' + ((index % 5) + 1) + '.jpg'; portrait.alt = parts[0].trim() + ' portresi';
            var name = document.createElement('b'); name.textContent = parts[0].trim();
            var role = document.createElement('span'); role.textContent = (parts.slice(1).join('|').trim() || 'Oyuncu / ekip');
            member.append(portrait, name, role); castRow.append(member);
          });
        }
      }
      production.seasons = Math.max(0, Number(savedDetails.seasons) || 0);
      var defaultEpisodes = production.episodes || [];
      production.episodes = [];
      var images = ['img/ep1.jpg', 'img/ep2.jpg', 'img/ep3.jpg'];
      for (var seasonIndex = 0; seasonIndex < production.seasons; seasonIndex += 1) {
        var seasonEpisodes = [];
        var defaultSeasonEpisodes = defaultEpisodes[seasonIndex] || [];
        var episodeCount = Math.max(1, Number(savedDetails.episodeCounts && savedDetails.episodeCounts[seasonIndex]) || defaultSeasonEpisodes.length || 1);
        for (var episodeIndex = 0; episodeIndex < episodeCount; episodeIndex += 1) {
          var imageSeed = (requestedId.length + seasonIndex * 2 + episodeIndex) % images.length;
          var savedEpisode = savedDetails.episodeDetails && savedDetails.episodeDetails[seasonIndex] && savedDetails.episodeDetails[seasonIndex][episodeIndex];
          var defaultEpisode = defaultSeasonEpisodes[episodeIndex] || {};
          seasonEpisodes.push({
            title: (savedEpisode && savedEpisode.title) || defaultEpisode.title || 'Bölüm ' + (episodeIndex + 1), duration: defaultEpisode.duration || '45 dk', image: (savedDetails.episodeImages && savedDetails.episodeImages[seasonIndex] && savedDetails.episodeImages[seasonIndex][episodeIndex]) || defaultEpisode.image || images[imageSeed],
            description: (savedEpisode && savedEpisode.description) || defaultEpisode.description || ''
          });
        }
        production.episodes.push(seasonEpisodes);
      }

    }
    var tabsHost = document.querySelector('.season-tabs');
    var episodeSectionHost = document.querySelector('[data-episode-section]');
    if (tabsHost && episodeSectionHost && Array.isArray(production.episodes)) {
      tabsHost.replaceChildren();
      episodeSectionHost.querySelectorAll('[data-panel]').forEach(function (panel) { panel.remove(); });
      production.episodes.forEach(function (episodes, seasonIndex) {
        var seasonNumber = seasonIndex + 1;
        var tab = document.createElement('button'); tab.type = 'button'; tab.setAttribute('data-season', String(seasonNumber)); tab.setAttribute('role', 'tab');
        tab.setAttribute('aria-selected', String(seasonNumber === 1)); tab.classList.toggle('is-active', seasonNumber === 1); tab.textContent = seasonNumber + '. Sezon'; tabsHost.append(tab);
        var panel = document.createElement('div'); panel.className = 'ep-list ep-panel'; panel.setAttribute('data-panel', String(seasonNumber)); panel.hidden = seasonNumber !== 1;
        episodes.forEach(function (episode, episodeIndex) {
          var row = document.createElement('article'); row.className = 'episode';
          var number = document.createElement('div'); number.className = 'episode__no'; number.textContent = String(episodeIndex + 1);
          var thumb = document.createElement('div'); thumb.className = 'episode__thumb';
          var image = document.createElement('img'); image.src = episode.image || 'img/ep' + ((episodeIndex % 3) + 1) + '.jpg'; image.alt = production.title + ' — ' + episode.title + ' bölüm görseli'; image.loading = 'lazy'; thumb.append(image);
          var info = document.createElement('div'); info.className = 'episode__info';
          var heading = document.createElement('h3'); heading.append(document.createTextNode(episode.title + ' '));
          var duration = document.createElement('small'); duration.textContent = episode.duration || '45 dk'; heading.append(duration);
          var summary = document.createElement('p'); summary.textContent = episode.description || ''; info.append(heading, summary);
          row.append(number, thumb, info); panel.append(row);
        });
        episodeSectionHost.append(panel);
      });
    }
    var isSeries = production.type === 'Dizi';

    nameNodes.forEach(function (node) { node.textContent = production.title; });
    heroImage.src = production.image;
    heroImage.alt = production.title + ' yapım görseli';
    document.title = production.title + ' | Kadraj';

    var descriptionMeta = document.getElementById('title-page-description');
    if (descriptionMeta) descriptionMeta.content = production.description;
    document.querySelectorAll('[data-title-type]').forEach(function (node) { node.textContent = production.type; });
    document.querySelectorAll('[data-title-genre]').forEach(function (node) { node.textContent = production.genre; });
    document.querySelectorAll('[data-title-year]').forEach(function (node) { node.textContent = production.year; });
    var genreLink = document.querySelector('[data-title-genre-link]');
    if (genreLink) genreLink.textContent = production.genre;
    var aboutHeading = document.querySelector('[data-about-heading]');
    if (aboutHeading) aboutHeading.textContent = isSeries ? 'Dizi hakkında' : 'Film hakkında';
    var synopsis = document.getElementById('title-description');
    if (synopsis) synopsis.textContent = production.description;

    var seasonText = production.seasons + ' sezon';
    document.querySelectorAll('[data-title-season-count]').forEach(function (node) { node.textContent = seasonText; });
    var seasonFact = document.querySelector('[data-title-season-fact]');
    if (seasonFact) seasonFact.hidden = !production.seasons;
    var heroSeasonCount = document.querySelector('.title-hero__meta [data-title-season-count]');
    if (heroSeasonCount) heroSeasonCount.hidden = !production.seasons;
    var seasonSeparator = document.querySelector('[data-title-season-separator]');
    if (seasonSeparator) seasonSeparator.hidden = !production.seasons;

    var seasonSection = document.querySelector('[data-episode-section]');
    var seasonLink = document.querySelector('[data-season-link]');
    if (seasonSection) seasonSection.hidden = !production.seasons;
    if (seasonLink) seasonLink.hidden = !production.seasons;

    document.querySelectorAll('[data-season]').forEach(function (tab) {
      var visible = Number(tab.getAttribute('data-season')) <= production.seasons;
      tab.hidden = !visible;
      tab.classList.toggle('is-active', tab.getAttribute('data-season') === '1');
      tab.setAttribute('aria-selected', String(tab.getAttribute('data-season') === '1'));
    });
    document.querySelectorAll('[data-panel]').forEach(function (panel) {
      var season = Number(panel.getAttribute('data-panel'));
      var visible = season <= production.seasons;
      panel.hidden = !visible || panel.getAttribute('data-panel') !== '1';

      var episodes = production.episodes && production.episodes[season - 1];
      if (!episodes) return;
      panel.querySelectorAll('.episode').forEach(function (row, index) {
        var episode = episodes[index];
        row.hidden = !episode;
        if (!episode) return;
        row.querySelector('.episode__no').textContent = String(index + 1);
        var image = row.querySelector('.episode__thumb img');
        if (image) image.alt = production.title + ' — ' + episode.title + ' bölüm görseli';
        var heading = row.querySelector('.episode__info h3');
        if (heading && heading.firstChild) heading.firstChild.textContent = episode.title + ' ';
        var duration = row.querySelector('.episode__info h3 small');
        if (duration) duration.textContent = episode.duration;
        var summary = row.querySelector('.episode__info p');
        if (summary) summary.textContent = episode.description;
      });
    });
  }

  /* --- Season tabs / episode panels (title.html) --- */
  function initSeasonTabs() {
    var tabs = document.querySelectorAll('[data-season]');
    if (!tabs.length) return;

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var season = tab.getAttribute('data-season');
        tabs.forEach(function (t) {
          var on = t === tab;
          t.classList.toggle('is-active', on);
          t.setAttribute('aria-selected', String(on));
        });
        document.querySelectorAll('[data-panel]').forEach(function (panel) {
          panel.hidden = panel.getAttribute('data-panel') !== season;
        });
      });
    });
  }

  /* --- Newsletter front-end validation --- */
  function initNewsletter() {
    var form = document.getElementById('newsletterForm');
    if (!form) return;
    var input = form.querySelector('#nlEmail');
    var msg = form.querySelector('#nlMsg');
    if (!input || !msg) return;
    var re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var value = input.value.trim();
      if (!re.test(value)) {
        msg.textContent = 'Lütfen geçerli bir e-posta adresi girin.';
        msg.className = 'newsletter__msg err';
        input.focus();
        return;
      }
      msg.textContent = 'E-posta adresiniz doğrulandı.';
      msg.className = 'newsletter__msg ok';
      form.reset();
    });

    input.addEventListener('input', function () {
      if (msg.textContent) { msg.textContent = ''; msg.className = 'newsletter__msg'; }
    });
  }

  /* --- Contact form: save submissions for the management page --- */
  function initContactForm() {
    var form = document.getElementById('contact-form');
    var status = document.getElementById('contact-form-status');
    if (!form || !status) return;

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (!form.reportValidity()) return;

      var values = new FormData(form);
      var entry = {
        name: String(values.get('name') || '').trim(),
        email: String(values.get('email') || '').trim(),
        type: String(values.get('type') || 'öneri'),
        message: String(values.get('message') || '').trim(),
        savedAt: new Date().toISOString()
      };

      try {
        var saved = JSON.parse(localStorage.getItem('kadraj-iletisim-mesajlari') || '[]');
        if (!Array.isArray(saved)) saved = [];
        saved.push(entry);
        localStorage.setItem('kadraj-iletisim-mesajlari', JSON.stringify(saved));
        form.reset();
        status.textContent = 'E-postanız başarıyla gönderildi.';
        status.classList.remove('is-error');
      } catch (error) {
        status.textContent = 'Mesajınız kaydedilemedi. Lütfen tekrar deneyin.';
        status.classList.add('is-error');
      }
    });

    form.addEventListener('input', function () {
      if (!status.classList.contains('is-error')) status.textContent = '';
    });
  }

  /* --- Management login dialog --- */
  function initAdminLogin() {
    var dialog = document.getElementById('admin-login-dialog');
    var openButton = document.getElementById('open-admin-login');
    var closeButton = document.getElementById('close-admin-login');
    var form = document.getElementById('admin-login-form');
    var status = document.getElementById('admin-login-status');
    var passwordField = document.getElementById('admin-password');
    if (!dialog || !openButton || !closeButton || !form || !status) return;

    openButton.addEventListener('click', function () {
      status.textContent = '';
      status.classList.remove('is-error');
      dialog.showModal();
      var username = document.getElementById('admin-username');
      window.requestAnimationFrame(function () { if (username) username.focus(); });
    });

    if (passwordField) passwordField.addEventListener('pointerdown', function () { passwordField.focus(); });

    closeButton.addEventListener('click', function () { dialog.close(); });
    dialog.addEventListener('click', function (event) {
      if (event.target === dialog) dialog.close();
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (!form.reportValidity()) return;
      var values = new FormData(form);
      var username = String(values.get('username') || '').trim();
      var password = String(values.get('password') || '');

      if (username === 'İlayda' && password === 'Kadraj123.') {
        var entry = document.getElementById('admin-entry');
        var dashboard = document.getElementById('admin-dashboard');
        var successStatus = document.getElementById('admin-access-status');
        if (entry) entry.hidden = true;
        if (dashboard) dashboard.hidden = false;
        if (successStatus) {
          successStatus.hidden = false;
          window.setTimeout(function () { successStatus.hidden = true; }, 3000);
        }
        form.reset();
        dialog.close();
        if (dashboard) dashboard.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        status.textContent = 'Admin adı veya şifre hatalı.';
        status.classList.add('is-error');
      }
    });

    form.addEventListener('input', function () {
      status.textContent = '';
      status.classList.remove('is-error');
    });
  }

  /* --- Admin workspaces and local browser records --- */
  function initAdminDashboard() {
    var dashboard = document.getElementById('admin-dashboard');
    if (!dashboard) return;

    var productionsKey = 'kadraj-yapimlar';
    var announcementsKey = 'kadraj-duyurular';
    var pagesKey = 'kadraj-sayfa-icerikleri';
    var messagesKey = 'kadraj-iletisim-mesajlari';
    var starterProductions = [
      { id: 'gece-bulvari', title: 'Gece Bulvarı', type: 'dizi', genre: 'Gerilim', year: '2026', description: 'Karanlık tüm kıyıyı yutarken bir dedektif, ışıkların söndüğünü gören son kişinin izini sürer. Hafızasıyla yarıştığı bu gecede her sokak yeni bir tanık, her tanık yeni bir sır saklamaktadır.', poster: 'img/hero.jpg' },
      { id: 'uzun-gercek', title: 'Uzun Gerçek', type: 'film', genre: 'Drama', year: '2026', description: 'Yıllar sonra memleketine dönen bir gazeteci, aile arşivinde bulduğu bir mektubun peşine düşer. Uzun Gerçek, hatırlamak ile yüzleşmek arasındaki mesafeyi anlatan bir dramdır.', poster: 'img/backdrop.jpg' },
      { id: 'mukemmeliyetci', title: 'Mükemmeliyetçi', type: 'dizi', genre: 'Bilim Kurgu', year: '2026', description: 'Kusursuz görünen bir restorasyon projesindeki küçük bir hata, genç bir mimarı beklenmedik bir gizemin içine çeker. Her bölümde başka bir ayrıntı, hikâyenin yönünü değiştirir.', poster: 'img/spotlight.jpg' },
      { id: 'liman-salonu', title: 'Liman Salonu', type: 'film', genre: 'Müzik', year: '2026', description: 'Kıyıdaki eski bir müzik salonu kapanma tehlikesiyle karşı karşıyadır. Birbirinden farklı müzisyenler, salonun son gecesinde aynı sahneyi paylaşır; her şarkı orada yolları kesişen insanların hikâyesini anlatır.', poster: 'img/t4.jpg' },
      { id: 'mesai-sonrasi-sehir', title: 'Mesai Sonrası Şehir', type: 'dizi', genre: 'Gerilim', year: '2026', description: 'Şehir uykuya çekilirken işlenen bir cinayet, gece vardiyasında çalışan farklı insanların yollarını kesiştirir. Her bölümde yeni bir tanığın anlatımı olayın bilinen yönlerini yeniden sorgulatır.', poster: 'img/t5.jpg' },
      { id: 'gumus-perde-gunlukleri', title: 'Gümüş Perde Günlükleri', type: 'film', genre: 'Belgesel', year: '2026', description: 'Bir sinema salonunun geçmişinden yola çıkan bu belgesel, filmlerin nasıl hazırlandığını ve izleyicilerle nasıl buluştuğunu anlatır. Arşiv görüntüleri ve yaratıcıların anıları sinemanın perde arkasına yolculuk sunar.', poster: 'img/t6.jpg' }
    ];
    var starterAnnouncements = [
      { id: 'gerilim-haftasi', title: 'Gerilim haftası başladı', category: 'Seçki', date: '2026-11-29', content: 'Gece Bulvarı ve Mükemmeliyetçi ile gizem dolu hikâyeleri keşfedin. Karakterlerin kararlarını, ipuçlarını ve final tahminlerinizi sinema sohbetinizde tartışın.', addedAt: '2026-11-29T12:00:00.000Z' },
      { id: 'belgesel-rotasi', title: 'Hafta sonu: belgesel rotası', category: 'Etkinlik', date: '2026-11-28', content: 'Gümüş Perde Günlükleri seçkisi bu hafta sonunun odağında. Sinema tarihine ve yaratıcı sürece ilgi duyanlar için hazırlanan tanıtım sayfasına Ürünlerimiz bölümünden ulaşabilirsiniz.', addedAt: '2026-11-28T12:00:00.000Z' },
      { id: 'sinema-kulubu', title: 'Öğrenci sinema kulübü', category: 'Duyuru', date: '2026-11-27', content: 'Sinema üzerine birlikte düşünmek isteyen öğrenciler için kurgusal kulüp programımız hazır. Her buluşmada bir tür, bir karakter ve bir anlatım tekniği ele alınıyor. Görüşlerinizi iletişim formundan paylaşabilirsiniz.', addedAt: '2026-11-27T12:00:00.000Z' },
      { id: 'yeni-sezon', title: 'Yeni sezon, yeni hikâyeler', category: 'Kampanya', date: '2026-11-26', content: 'Dizi seçkimizde Gece Bulvarı, Mükemmeliyetçi ve Mesai Sonrası Şehir öne çıkıyor. Katalogda Dizi filtresini kullanarak tümünü inceleyin. Bu tanıtımda satın alma veya ücretli abonelik bulunmuyor.', addedAt: '2026-11-26T12:00:00.000Z' },
      { id: 'izleyici-onerisi', title: 'Senin önerin, bizim seçkimiz', category: 'Katılım', date: '2026-11-25', content: 'Katalogda görmek istediğiniz türü veya ele alınmasını istediğiniz konuyu bizimle paylaşın. İletişim sayfasındaki Öneri seçeneğini kullanın. Yerel sürümde mesajınız yönetici paneline kaydedilir.', addedAt: '2026-11-25T12:00:00.000Z' },
      { id: 'kadraj-her-ekranda', title: 'Kadraj artık her ekranda', category: 'Yenilik', date: '2026-11-24', content: 'Telefon, tablet ve bilgisayar için uyarlanmış yeni tasarımımızı keşfedin. Menüden tüm sayfalara ulaşabilir, duyuruları açılır pencerede okuyabilir ve katalog istatistiklerini inceleyebilirsiniz.', addedAt: '2026-11-24T12:00:00.000Z' }
    ];
    var starterPages = [
      { id: 'hakkimizda', title: 'Her hikâyeye yeni bir bakış.', content: 'Kadraj, sinemayı yalnızca izlemek değil, anlamak, konuşmak ve paylaşmak isteyenler için tasarlanmış bir film ve dizi keşif platformudur. Bağımsız yapımlardan gerilim dizilerine, belgesellerden müzik filmlerine uzanan seçkimiz farklı anlatı dünyalarını bir araya getirir.\n\nHer içerikte kısa bir özet, tür ve yayın yılı sunarız. Amacımız aradığınız hikâyeyi daha kolay bulmanızı sağlamaktır. Editoryal seçkilerimiz ve sinema sohbetlerimiz, bir yapımın son jeneriğinden sonra da düşünmeye devam etmeniz için hazırlanır.\n\nKadraj eğitim amacıyla oluşturulmuş kurgusal bir markadır. Katalogdaki yapımlar, kampanyalar ve birimler proje senaryosunun parçalarıdır; ücretli hizmet veya video yayını sunulmaz.' },
      { id: 'misyon-vizyon', title: 'İyi hikâyeler, daha geniş ufuklar.', content: 'MİSYONUMUZ\nAmacımız, sinemaya merak duyan herkesin farklı tür ve anlatılardaki film ve dizilere kolayca ulaşabilmesini sağlamaktır. İçerikleri açık, anlaşılır ve erişilebilir bir keşif deneyimi içinde sunar; tür, yayın yılı ve özet bilgilerini düzenli biçimde paylaşırız. Bu bilgiler ziyaretçilerin yapımlar arasında karşılaştırma yapmasına ve kendi ilgi alanlarına uygun seçimler yapmasına yardımcı olur. Farklı türlere yer vererek izleyicilerin daha önce karşılaşmadıkları hikâyeleri keşfetmelerini de destekleriz.\n\nVİZYONUMUZ\nFarklı seslerin ve anlatıların bir arada keşfedildiği, sinema kültürünün paylaşarak büyüdüğü güvenilir bir dijital buluşma noktası olmak istiyoruz. Kadraj’ın, ziyaretçilerin yalnızca yapım seçtiği değil; hikâyeler üzerine düşündüğü, merakını geliştirdiği ve farklı bakış açılarıyla karşılaştığı bir alan olarak gelişmesini hedefliyoruz. Kataloğumuzu ve içerik deneyimimizi ziyaretçilerin ilgi alanlarını gözeterek geliştirmeyi, sinema üzerine düşünmeye ve yeni anlatılar keşfetmeye alan açmayı amaçlıyoruz.\n\nDEĞERLERİMİZ\nÇeşitlilik: Farklı türlere, dönemlere ve anlatım biçimlerine yer vererek ziyaretçilerin yeni hikâyelerle karşılaşmasını sağlamak. Seçkide farklı bakış açılarını buluşturup her ziyaretçinin kendi ilgisine yakın yapımlar keşfedebilmesine önem vermek.\nErişilebilirlik: Mobil ve masaüstü cihazlarda kolay anlaşılır, rahat kullanılabilir ve farklı ekranlara uyum sağlayan bir deneyim sunmak. Menüleri, metinleri ve içerik kartlarını ziyaretçilerin aradıkları bilgiye kolayca ulaşabileceği biçimde düzenlemek.\nŞeffaflık: Tanıtım içeriklerini, proje kapsamında kullanılan örnek bilgileri ve sitenin işleyişini açıkça belirtmek. Yapımların tanıtım amacı taşıdığını ve arayüzdeki örnek içeriklerin proje senaryosuna ait olduğunu anlaşılır biçimde ifade etmek.\nKatılım: Ziyaretçilerin öneri ve geri bildirimlerini dinlemek; bu görüşleri deneyimi geliştirmek için dikkate almak. İletişim kanallarından gelen düşünceleri içerik ve kullanım deneyimini değerlendirmek için bir fırsat olarak görmek.' },
      { id: 'birimlerimiz', title: 'Perdenin arkasındaki ekip.', content: 'İÇERİK VE SEÇKİ\nFilm ve dizi kataloğunu düzenleyerek her yapımın doğru tür ve yayın yılı bilgileriyle sunulmasını sağlar. Tanıtım metinlerini hazırlar, yeni içeriklerin katalogdaki yerini planlar ve seçkinin farklı ilgi alanlarına hitap etmesine özen gösterir. Yapım bilgilerini anlaşılır biçimde sınıflandırır; ziyaretçilerin aradıkları türü veya hikâyeyi katalog içinde daha kolay bulmasına yardımcı olur.\n\nEDİTORYAL VE DUYURU\nTematik seçkileri, sinema sohbetlerini ve kampanya duyurularını hazırlar. Yeni içerikleri anlaşılır bir dille tanıtarak ziyaretçilerin nelerin öne çıktığını takip etmesine yardımcı olur; her duyurunun Kadraj’ın anlatım diliyle uyumlu olmasını gözetir. Seçki ve duyurularda konunun amacını açıkça aktarır, ziyaretçilerin ilgisini çekecek yapımları tutarlı bir editoryal yaklaşımla bir araya getirir.\n\nTASARIM VE TEKNOLOJİ\nSitenin mobil uyumunu, sayfa düzenini ve içerik yönetimini geliştirir. Farklı ekranlarda rahat kullanılabilen bir yapı kurar; sayfalardaki bilgilerin tutarlı, düzenli ve kolay ulaşılabilir olmasını destekler. Menülerin, kartların ve formların anlaşılır çalışmasına; içerik güncellemelerinin sayfalar arasında düzenli biçimde yansıtılmasına katkı sağlar.\n\nİZLEYİCİ İLİŞKİLERİ\nİletişim formundan gelen şikâyet ve önerileri dikkatle inceler. Görüşleri konularına göre değerlendirip ilgili birimlere iletir ve geri bildirimlerin takip edilmesine yardımcı olur. Böylece ziyaretçi ihtiyaçlarının Kadraj’ın gelişiminde dikkate alınmasını sağlar. İletişim sürecinde paylaşılan görüşlerin anlaşılır biçimde kayıt altına alınmasını ve ilgili konuya göre değerlendirilmesini önemser.' }
    ];

    function loadList(key, fallback) {
      try { var value = JSON.parse(localStorage.getItem(key) || 'null'); return Array.isArray(value) ? value : fallback.map(function (item) { return Object.assign({}, item); }); }
      catch (error) { return fallback.map(function (item) { return Object.assign({}, item); }); }
    }
    function saveList(key, value, status) {
      try { localStorage.setItem(key, JSON.stringify(value)); return true; }
      catch (error) { if (status) status.textContent = 'Tarayıcıya kaydedilemedi. Depolama alanını kontrol edip tekrar deneyin.'; return false; }
    }
    function makeButton(label, className, action) {
      var button = document.createElement('button'); button.type = 'button'; button.className = className; button.textContent = label; button.addEventListener('click', action); return button;
    }

    var productions = loadList(productionsKey, starterProductions);
    var announcements = loadList(announcementsKey, starterAnnouncements);
    var pages = loadList(pagesKey, starterPages);
    var detailsKey = 'kadraj-yapim-detaylari';
    var productionDetails = {};
    try { productionDetails = JSON.parse(localStorage.getItem(detailsKey) || '{}') || {}; } catch (error) { productionDetails = {}; }
    var productionForm = document.getElementById('production-form');
    var detailsForm = document.getElementById('production-details-form');
    var detailsSearch = document.getElementById('details-production-search');
    var detailsSuggestions = document.getElementById('details-production-suggestions');
    var detailsFields = document.getElementById('production-details-fields');
    var detailsCast = document.getElementById('details-cast');
    var detailsSeasonCount = document.getElementById('details-season-count');
    var detailsSeasonFields = document.getElementById('details-season-fields');
    var episodeCountFields = document.getElementById('details-episode-counts');
    var episodeSeasonSelect = document.getElementById('details-episode-season');
    var episodeNumberSelect = document.getElementById('details-episode-number');
    var episodeTitleField = document.getElementById('details-episode-title');
    var episodeDescriptionField = document.getElementById('details-episode-description');
    var detailsStatus = document.getElementById('production-details-status');
    var announcementForm = document.getElementById('announcement-form');
    var announcementAttachmentInput = document.getElementById('announcement-attachments');
    var announcementAttachmentList = document.getElementById('announcement-attachment-list');
    var pageForm = document.getElementById('page-content-form');
    var prodStatus = document.getElementById('production-status');
    var announcementStatus = document.getElementById('announcement-status');
    var currentAnnouncementAttachments = [];
    var pageStatus = document.getElementById('page-content-status');
    var prodSelect = document.getElementById('production-poster');
    var prodPreview = document.getElementById('poster-preview');
    var imageFile = document.getElementById('production-image-file');
    var selectedPosterData = '';
    var currentPoster = '';
    var imageProcessing = false;
    var selectedDetailsProductionId = '';
    var currentEpisodeDetails = [];
    var activeEpisodeSeason = -1;
    var activeEpisodeNumber = -1;

    var defaultCastCrew = ['Mara Vesely | Dedektif Ø Halloran', 'Ivo Kade | Sol Marchetti', 'Lena Osei | Projeksiyon görevlisi', 'Tomas Reihl | Kaptan Doyle', 'Nadia Brandt | Wren'];
    var defaultSeasonCounts = { 'gece-bulvari': 3, 'uzun-gercek': 2, mukemmeliyetci: 3, 'liman-salonu': 2, 'mesai-sonrasi-sehir': 3, 'gumus-perde-gunlukleri': 3 };
    var defaultEpisodeDetails = {
      'gece-bulvari': [
        [{ title: 'Son Işık', description: 'Kıyı boyunca elektrikler kesilirken dedektif, karanlığı gören son kişinin ifadesindeki küçük bir çelişkiyi fark eder.' }, { title: 'Kayıp Kayıt', description: 'Bulvardaki güvenlik kayıtları aynı dakikayı göstermemektedir. Bir esnafın sakladığı eski kamera, soruşturmayı kapalı sinemaya taşır.' }],
        [{ title: 'Tanıkların Sokağı', description: 'Aynı geceyi anlatan tanıkların anıları birbirini tutmaz. Dedektif, her ifadenin ardında saklanan kişisel sırrı araştırır.' }, { title: 'Hafızanın Bedeli', description: 'Soruşturma ilerledikçe dedektif kendi notlarının değiştiğini görür ve hangi anılarına güvenebileceğini sorgular.' }],
        [{ title: 'Kıyıdaki İz', description: 'Yeni bir kesinti, ekibin izini şehrin terk edilmiş kıyı hattına götürür. Orada bulunan işaret, kayıp kişinin olaydan önce hazırlık yaptığını gösterir.' }, { title: 'Gece Bulvarı', description: 'Tanıkların parçalı anlatımları tek bir gecede birleşir. Dedektif, ışıkların neden söndüğünü ve son tanığın ne gördüğünü ortaya çıkarır.' }]
      ],
      'uzun-gercek': [
        [{ title: 'Eve Dönüş', description: 'Yıllar sonra memleketine dönen gazeteci, aile evindeki arşivde kendisine bırakılmış eski bir mektup bulur.' }, { title: 'Mektubun İzinde', description: 'Mektuptaki izler, gazeteciyi geçmişte yarım kalmış bir aile hikâyesinin tanıklarına götürür.' }],
        [{ title: 'Eksik Sayfalar', description: 'Arşivdeki boşluklar büyüdükçe gazeteci, mektubun neden yıllarca saklandığını araştırır.' }, { title: 'Hatırlanan Gerçek', description: 'Aile üyelerinin farklı anıları bir araya gelir; gazeteci hatırlamakla yüzleşmek arasında seçim yapar.' }]
      ],
      'liman-salonu': [
        [{ title: 'Son Gece', description: 'Kapanma kararıyla karşı karşıya kalan Liman Salonu, birbirinden farklı müzisyenleri son bir konser için bir araya getirir.' }, { title: 'Aynı Sahnede', description: 'Provalar ilerledikçe müzisyenlerin kişisel hikâyeleri ortaya çıkar; her biri sahneye kendi şarkısını taşır.' }],
        [{ title: 'Sessiz Prova', description: 'Son konser öncesi yaşanan aksilikler, müzisyenleri salonun geleceği için ortak bir karar almaya zorlar.' }, { title: 'Son Şarkı', description: 'Salonun son gecesinde çalınan şarkılar, sahnedeki ve salondaki insanların yollarını yeniden birleştirir.' }]
      ],
      'gumus-perde-gunlukleri': [
        [{ title: 'Salonun Hafızası', description: 'Eski bir sinema salonunun arşivi, filmlerin ve izleyicilerin yıllar içinde bıraktığı izleri ortaya çıkarır.' }, { title: 'Perde Açılırken', description: 'Yapımcılar ve sinema emekçileri, bir filmin ilk fikirden çekim aşamasına uzanan yolculuğunu anlatır.' }],
        [{ title: 'Bir Filmin Yolculuğu', description: 'Bir yapımın tamamlanmasından seyirciyle buluşmasına kadar geçen süreç, arşiv kayıtlarıyla izlenir.' }, { title: 'Görünmeyen Emek', description: 'Kamera arkasındaki yaratıcı ekip, filmlerin ortaya çıkmasını sağlayan ortak çalışmayı paylaşır.' }],
        [{ title: 'Arşivden Perdeye', description: 'Geçmişten kalan görüntüler, sinema tarihinin değişen anlatım biçimlerini bugüne taşır.' }, { title: 'Sinemanın İzleri', description: 'Yaratıcıların anıları ve salonun tanıklığı, sinemanın insanlarda bıraktığı kalıcı izleri bir araya getirir.' }]
      ],
      mukemmeliyetci: [
        [{ title: 'Son Işıltı', description: 'Elektrik şebekesi saat 21.14’te kesilir. Halloran unutabileceği her şeyi kaydetmeye başlar. Bir dükkân sahibi ise ışıkların hiç yanmadığını iddia eder.' }, { title: 'Mavi Saat', description: 'Kendi jeneratörüyle çalışan bir caz barı bulvardaki tek aydınlık yer olur. Kayıp mühendis en son burada canlı görülmüştür.' }, { title: 'Makaradan Makaraya', description: 'Kapalı bir sinemada projeksiyon görevlisi, Halloran’a bu geceyi anlatan ve geceden önce biten bir film izletir.' }],
        [{ title: 'İkinci Vardiya', description: 'Bir yıl sonra elektrik kesintisi aynı dakikada yeniden yaşanır. Bu kez Halloran not defterini yanında tutar; ancak defter kendi el yazısıyla çoktan doldurulmuştur.' }, { title: 'Yedek Oyuncu', description: 'Wren, Halloran’ın aklında tutamadığı dosyayı devralır ve tanıkların ifadelerini ezberlenmiş replikler gibi prova ettiğini fark eder.' }],
        [{ title: 'Kuzey Hattı', description: 'Elektrik kesintisi şehrin üst kesimlerine yayılır ve başka bir karakol kayıt cihazını ister. Halloran hangi anılarını saklaması gerektiğine karar vermelidir.' }, { title: 'Çatıdakiler', description: 'Hiçbir merdivenin ulaşmadığı bir çatıda bekleyen bir kalabalık vardır. Projeksiyon görevlisi hepsinin adını biliyordur.' }]
      ],
      'mesai-sonrasi-sehir': [
        [{ title: 'Gece Vardiyası', description: 'Bir iş merkezinde bulunan ceset, gece çalışan güvenlik görevlisi, temizlikçi ve kuryenin ifadelerini aynı soruşturmada birleştirir.' }, { title: 'Son Kart Geçişi', description: 'Giriş kayıtlarında cinayet saatinden sonra kullanılan bir kart görünür. Kartın sahibi o gece binaya hiç gelmediğini söyler.' }],
        [{ title: 'Boş Kat', description: 'Kapalı olduğu bilinen bir katta ışıkların yandığı ortaya çıkar. Dedektif, vardiya çizelgesindeki silinmiş bir ismin peşine düşer.' }, { title: 'Birbirini Tanıyanlar', description: 'Tanıkların daha önce de aynı saatlerde karşılaştığı anlaşılır. Her biri diğerinin sır sakladığını düşünür.' }],
        [{ title: 'Son Tanık', description: 'Gece otobüsünün şoförü, olay yerinden ayrılan kişiyi gördüğünü anlatır; fakat verdiği saat resmi kayıtlarla uyuşmaz.' }, { title: 'Mesai Sonrası', description: 'Vardiya boyunca toplanan anlatımlar yeniden incelenir. Ekip, cinayetin ardındaki nedeni ve tanıkların ortak bağlantısını ortaya çıkarır.' }]
      ]
    };
    function renderEpisodeCountInputs(values) {
      episodeCountFields.replaceChildren();
      var production = productions.find(function (item) { return item.id === selectedDetailsProductionId; });
      if (!production) return;
      var seasonCount = Math.max(0, Math.min(10, Number(detailsSeasonCount.value) || 0));
      for (var season = 0; season < seasonCount; season += 1) {
        var seasonBlock = document.createElement('section'); seasonBlock.className = 'admin-season-editor';
        var seasonTitle = document.createElement('h3'); seasonTitle.textContent = (season + 1) + '. Sezon';
        var label = document.createElement('label'); label.className = 'admin-field';
        var countTitle = document.createElement('span'); countTitle.textContent = 'Bölüm sayısı';
        var input = document.createElement('input'); input.type = 'number'; input.min = '1'; input.max = '100'; input.required = true; input.value = String(values && values[season] !== undefined ? values[season] : 2); input.dataset.episodeCountEditor = String(season);
        label.append(countTitle, input); seasonBlock.append(seasonTitle, label);
        episodeCountFields.append(seasonBlock);
      }
    }
    function readEpisodeCounts() {
      return Array.prototype.map.call(episodeCountFields.querySelectorAll('[data-episode-count-editor]'), function (input) { return Math.max(0, Number(input.value) || 0); });
    }
    function resizeEpisodeDetails(counts) {
      currentEpisodeDetails = counts.map(function (count, season) {
        var existingSeason = currentEpisodeDetails[season] || [];
        return Array.from({ length: count }, function (_, episode) {
          var existing = existingSeason[episode] || {};
          return { title: existing.title || '', description: existing.description || '' };
        });
      });
    }
    function saveCurrentEpisodeFields() {
      if (activeEpisodeSeason < 0 || activeEpisodeNumber < 0 || !currentEpisodeDetails[activeEpisodeSeason] || !currentEpisodeDetails[activeEpisodeSeason][activeEpisodeNumber]) return;
      currentEpisodeDetails[activeEpisodeSeason][activeEpisodeNumber].title = episodeTitleField.value;
      currentEpisodeDetails[activeEpisodeSeason][activeEpisodeNumber].description = episodeDescriptionField.value;
    }
    function renderEpisodeSelection(selectedSeason, selectedEpisode) {
      var counts = readEpisodeCounts();
      episodeSeasonSelect.replaceChildren();
      counts.forEach(function (_, season) {
        var option = document.createElement('option'); option.value = String(season); option.textContent = (season + 1) + '. Sezon'; episodeSeasonSelect.append(option);
      });
      var seasonIndex = counts.length ? Math.max(0, Math.min(counts.length - 1, Number(selectedSeason) || 0)) : -1;
      episodeSeasonSelect.disabled = seasonIndex < 0;
      episodeNumberSelect.replaceChildren();
      if (seasonIndex < 0) {
        var empty = document.createElement('option'); empty.value = ''; empty.textContent = 'Önce sezon ekleyin'; episodeNumberSelect.append(empty); episodeNumberSelect.disabled = true;
        episodeTitleField.value = ''; episodeDescriptionField.value = ''; episodeTitleField.disabled = true; episodeDescriptionField.disabled = true;
        activeEpisodeSeason = -1; activeEpisodeNumber = -1;
        return;
      }
      episodeSeasonSelect.value = String(seasonIndex);
      var episodeCount = counts[seasonIndex] || 0;
      for (var episode = 0; episode < episodeCount; episode += 1) {
        var episodeOption = document.createElement('option'); episodeOption.value = String(episode); episodeOption.textContent = (episode + 1) + '. Bölüm'; episodeNumberSelect.append(episodeOption);
      }
      episodeNumberSelect.disabled = !episodeCount;
      var episodeIndex = episodeCount ? Math.max(0, Math.min(episodeCount - 1, Number(selectedEpisode) || 0)) : -1;
      if (episodeIndex < 0) {
        episodeTitleField.value = ''; episodeDescriptionField.value = ''; episodeTitleField.disabled = true; episodeDescriptionField.disabled = true;
        activeEpisodeSeason = -1; activeEpisodeNumber = -1;
        return;
      }
      episodeNumberSelect.value = String(episodeIndex);
      episodeTitleField.disabled = false; episodeDescriptionField.disabled = false;
      var detail = currentEpisodeDetails[seasonIndex] && currentEpisodeDetails[seasonIndex][episodeIndex] || {};
      episodeTitleField.value = detail.title || ''; episodeDescriptionField.value = detail.description || '';
      activeEpisodeSeason = seasonIndex; activeEpisodeNumber = episodeIndex;
    }
    function renderDetailsSuggestions(query) {
      detailsSuggestions.replaceChildren();
      var searchText = String(query || '').trim().toLocaleLowerCase('tr-TR');
      if (!searchText) return;
      var matches = productions.filter(function (item) { return item.title.toLocaleLowerCase('tr-TR').indexOf(searchText) !== -1; });
      matches.forEach(function (item) {
        var option = makeButton(item.title + ' · ' + (item.type === 'dizi' ? 'Dizi' : 'Film'), 'admin-secondary admin-detail-suggestion', function () {
          selectedDetailsProductionId = item.id;
          detailsSearch.value = item.title;
          detailsSuggestions.replaceChildren();
          loadProductionDetails();
        });
        option.setAttribute('role', 'option'); detailsSuggestions.append(option);
      });
      if (!matches.length) { var empty = document.createElement('p'); empty.className = 'admin-form-hint'; empty.textContent = 'Eşleşen yapım bulunamadı.'; detailsSuggestions.append(empty); }
    }
    function loadProductionDetails() {
      if (!detailsFields) return;
      var production = productions.find(function (item) { return item.id === selectedDetailsProductionId; });
      detailsFields.hidden = !production;
      detailsStatus.textContent = '';
      if (!production) return;
      var saved = productionDetails[production.id] || {};
      detailsCast.value = (saved.castCrew || defaultCastCrew).join('\n');
      detailsSeasonFields.hidden = false;
      detailsSeasonCount.required = true;
      detailsSeasonCount.value = String(saved.seasons !== undefined ? saved.seasons : (defaultSeasonCounts[production.id] || 2));
      var defaults = defaultEpisodeDetails[production.id] || [];
      var savedEpisodes = saved.episodeDetails || [];
      var seasonCount = Math.max(0, Math.min(10, Number(detailsSeasonCount.value) || 0));
      var episodeCounts = Array.from({ length: seasonCount }, function (_, season) {
        if (saved.episodeCounts && saved.episodeCounts[season] !== undefined) return Number(saved.episodeCounts[season]) || 0;
        return defaults[season] ? defaults[season].length : 2;
      });
      currentEpisodeDetails = episodeCounts.map(function (count, season) {
        return Array.from({ length: count }, function (_, episode) {
          var savedDetail = savedEpisodes[season] && savedEpisodes[season][episode] || {};
          var defaultDetail = defaults[season] && defaults[season][episode] || {};
          return {
            title: savedDetail.title || defaultDetail.title || '',
            description: savedDetail.description || defaultDetail.description || ''
          };
        });
      });
      renderEpisodeCountInputs(episodeCounts);
      renderEpisodeSelection(0, 0);
    }
    detailsSearch.addEventListener('input', function () {
      selectedDetailsProductionId = '';
      detailsFields.hidden = true;
      renderDetailsSuggestions(detailsSearch.value);
    });
    detailsSearch.addEventListener('focus', function () { renderDetailsSuggestions(detailsSearch.value); });
    detailsSeasonCount.addEventListener('change', function () {
      saveCurrentEpisodeFields();
      var selectedSeason = Number(episodeSeasonSelect.value) || 0;
      renderEpisodeCountInputs(readEpisodeCounts());
      resizeEpisodeDetails(readEpisodeCounts());
      renderEpisodeSelection(selectedSeason, 0);
    });
    episodeCountFields.addEventListener('change', function (event) {
      if (!event.target.matches('[data-episode-count-editor]')) return;
      saveCurrentEpisodeFields();
      var selectedSeason = Number(event.target.dataset.episodeCountEditor);
      resizeEpisodeDetails(readEpisodeCounts());
      renderEpisodeSelection(selectedSeason, 0);
    });
    episodeSeasonSelect.addEventListener('change', function () { saveCurrentEpisodeFields(); renderEpisodeSelection(episodeSeasonSelect.value, 0); });
    episodeNumberSelect.addEventListener('change', function () { saveCurrentEpisodeFields(); renderEpisodeSelection(episodeSeasonSelect.value, episodeNumberSelect.value); });
    episodeTitleField.addEventListener('input', saveCurrentEpisodeFields);
    episodeDescriptionField.addEventListener('input', saveCurrentEpisodeFields);
    detailsForm.addEventListener('submit', function (event) {
      event.preventDefault();
      if (!detailsForm.reportValidity()) return;
      var production = productions.find(function (item) { return item.id === selectedDetailsProductionId; });
      if (!production) return;
      var seasons = Number(detailsSeasonCount.value);
      saveCurrentEpisodeFields();
      var episodeCounts = readEpisodeCounts();
      var episodeImages = episodeCounts.map(function (count) {
        return Array.from({ length: count }, function () { return 'img/ep' + (1 + Math.floor(Math.random() * 3)) + '.jpg'; });
      });
      productionDetails[production.id] = {
        castCrew: detailsCast.value.split(/\r?\n/).map(function (name) { return name.trim(); }).filter(Boolean),
        seasons: seasons,
        episodeCounts: episodeCounts,
        episodeDetails: currentEpisodeDetails,
        episodeImages: episodeImages
      };
      try {
        localStorage.setItem(detailsKey, JSON.stringify(productionDetails));
        detailsStatus.textContent = 'Yapım detayları kaydedildi.';
      } catch (error) { detailsStatus.textContent = 'Detaylar tarayıcıya kaydedilemedi.'; }
    });

    function convertSelectedImage(file) {
      return new Promise(function (resolve, reject) {
        if (!file || !file.type || file.type.indexOf('image/') !== 0) { reject(new Error('Lütfen bir görsel dosyası seçin.')); return; }
        if (file.size > 12 * 1024 * 1024) { reject(new Error('Görsel 12 MB sınırını aşıyor. Daha küçük bir görsel seçin.')); return; }
        var reader = new FileReader();
        reader.onerror = function () { reject(new Error('Görsel okunamadı.')); };
        reader.onload = function () {
          var source = new Image();
          source.onerror = function () { reject(new Error('Bu görsel açılamadı. Başka bir dosya deneyin.')); };
          source.onload = function () {
            var scale = Math.min(1, 1400 / Math.max(source.naturalWidth, source.naturalHeight));
            var canvas = document.createElement('canvas');
            canvas.width = Math.max(1, Math.round(source.naturalWidth * scale));
            canvas.height = Math.max(1, Math.round(source.naturalHeight * scale));
            var context = canvas.getContext('2d');
            if (!context) { reject(new Error('Görsel hazırlanamadı.')); return; }
            context.drawImage(source, 0, 0, canvas.width, canvas.height);
            try { resolve(canvas.toDataURL('image/jpeg', .84)); }
            catch (error) { reject(new Error('Görsel kaydedilemedi. Başka bir dosya deneyin.')); }
          };
          source.src = String(reader.result);
        };
        reader.readAsDataURL(file);
      });
    }

    function resetProductionForm() {
      productionForm.reset(); productionForm.elements.id.value = ''; prodPreview.src = prodSelect.value;
      selectedPosterData = ''; currentPoster = ''; imageProcessing = false; imageFile.value = '';
      document.getElementById('production-editor-heading').textContent = 'Yeni kayıt';
      document.getElementById('save-production').textContent = 'Kaydet';
      document.getElementById('cancel-edit').hidden = true;
    }
    function renderProductions() {
      var list = document.getElementById('production-list'); list.replaceChildren();
      document.getElementById('production-count').textContent = String(productions.length);
      productions.forEach(function (item) {
        var row = document.createElement('article'); row.className = 'admin-record';
        var h = document.createElement('h3'); h.textContent = item.title;
        var p = document.createElement('p'); p.textContent = (item.type === 'dizi' ? 'Dizi' : 'Film') + ' · ' + item.genre + ' · ' + item.year;
        var actions = document.createElement('div'); actions.className = 'admin-record-actions';
        actions.append(makeButton('Düzenle', 'admin-secondary', function () {
          productionForm.elements.id.value = item.id; productionForm.elements.title.value = item.title; productionForm.elements.type.value = item.type;
          if (!Array.prototype.some.call(productionForm.elements.genre.options, function (option) { return option.value === item.genre; })) productionForm.elements.genre.add(new Option(item.genre, item.genre));
          productionForm.elements.genre.value = item.genre; productionForm.elements.year.value = item.year; productionForm.elements.description.value = item.description || '';
          imageFile.value = ''; selectedPosterData = '';
          if (String(item.poster || '').indexOf('data:image/') === 0) { currentPoster = item.poster; prodPreview.src = item.poster; }
          else { currentPoster = ''; prodSelect.value = item.poster; prodPreview.src = item.poster; }
          document.getElementById('production-editor-heading').textContent = 'Kaydı düzenle';
          document.getElementById('save-production').textContent = 'Güncelle'; document.getElementById('cancel-edit').hidden = false;
          prodStatus.textContent = ''; productionForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }), makeButton('Sil', 'admin-secondary admin-delete', function () {
          if (productions.length <= 3) { prodStatus.textContent = 'En az 3 yapım korunmalıdır.'; return; }
          if (!window.confirm('Bu yapımı silmek istiyor musunuz?')) return;
          productions = productions.filter(function (entry) { return entry.id !== item.id; });
          if (saveList(productionsKey, productions, prodStatus)) { renderProductions(); resetProductionForm(); prodStatus.textContent = 'Yapım silindi.'; }
        }));
        row.append(h, p, actions); list.append(row);
      });
      renderDetailsSuggestions(detailsSearch.value);
    }
    productionForm.addEventListener('submit', function (event) {
      event.preventDefault(); if (!productionForm.reportValidity()) return;
      if (imageProcessing) { prodStatus.textContent = 'Görsel hazırlanıyor; lütfen biraz bekleyin.'; return; }
      var data = new FormData(productionForm); var id = String(data.get('id') || '');
      var item = { id: id || 'yapim-' + Date.now(), title: String(data.get('title')).trim(), type: String(data.get('type')), genre: String(data.get('genre')).trim(), year: String(data.get('year')), description: String(data.get('description') || '').trim(), poster: selectedPosterData || currentPoster || String(data.get('poster')) };
      productions = id ? productions.map(function (entry) { return entry.id === id ? item : entry; }) : productions.concat(item);
      if (saveList(productionsKey, productions, prodStatus)) { renderProductions(); resetProductionForm(); prodStatus.textContent = id ? 'Yapım güncellendi.' : 'Yeni yapım eklendi.'; }
    });
    prodSelect.addEventListener('change', function () { selectedPosterData = ''; currentPoster = ''; imageFile.value = ''; prodPreview.src = prodSelect.value; });
    imageFile.addEventListener('change', function () {
      var file = imageFile.files && imageFile.files[0];
      if (!file) return;
      imageProcessing = true; selectedPosterData = ''; currentPoster = '';
      prodStatus.textContent = 'Görsel hazırlanıyor…';
      document.getElementById('save-production').disabled = true;
      convertSelectedImage(file).then(function (imageData) {
        selectedPosterData = imageData; prodPreview.src = imageData; prodStatus.textContent = 'Görsel seçildi.';
      }).catch(function (error) {
        imageFile.value = ''; prodStatus.textContent = error.message;
      }).then(function () {
        imageProcessing = false; document.getElementById('save-production').disabled = false;
      });
    });
    document.getElementById('cancel-edit').addEventListener('click', resetProductionForm);

    function resetAnnouncementForm() {
      announcementForm.reset(); announcementForm.elements.id.value = '';
      currentAnnouncementAttachments = [];
      renderAnnouncementAttachmentEditor();
      document.getElementById('announcement-editor-heading').textContent = 'Yeni duyuru';
      announcementForm.querySelector('[type="submit"]').textContent = 'Kaydet'; document.getElementById('cancel-announcement-edit').hidden = true;
    }
    function renderAnnouncementAttachmentEditor() {
      if (!announcementAttachmentList) return;
      announcementAttachmentList.replaceChildren();
      currentAnnouncementAttachments.forEach(function (attachment, index) {
        var row = document.createElement('div'); row.className = 'announcement-attachment-item';
        var name = document.createElement('span'); name.textContent = attachment.name;
        var remove = makeButton('Kaldır', 'admin-secondary admin-delete', function () {
          currentAnnouncementAttachments.splice(index, 1);
          renderAnnouncementAttachmentEditor();
        });
        row.append(name, remove); announcementAttachmentList.append(row);
      });
    }
    function readAnnouncementAttachment(file) {
      return new Promise(function (resolve, reject) {
        var reader = new FileReader();
        reader.onerror = function () { reject(new Error(file.name + ' okunamadı.')); };
        reader.onload = function () {
          var data = String(reader.result || '');
          var extension = file.name.split('.').pop().toLowerCase();
          var fallbackTypes = {
            pdf: 'application/pdf',
            doc: 'application/msword',
            docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
          };
          var declaredType = String(file.type || '').toLowerCase();
          var isSupportedType = declaredType === 'application/pdf' || declaredType === 'application/msword' ||
            declaredType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || declaredType.indexOf('image/') === 0;
          var type = isSupportedType ? declaredType : (fallbackTypes[extension] || declaredType || 'application/octet-stream');
          if (!isSupportedType && fallbackTypes[extension]) data = data.replace(/^data:[^;,]*;/i, 'data:' + type + ';');
          var attachment = { name: file.name, type: type, size: file.size, data: data };
          if (!isSafeAnnouncementAttachment(attachment)) { reject(new Error(file.name + ' desteklenen bir PDF, Word veya resim dosyası değil.')); return; }
          resolve(attachment);
        };
        reader.readAsDataURL(file);
      });
    }
    announcementAttachmentInput.addEventListener('change', function () {
      var files = Array.from(announcementAttachmentInput.files || []);
      var maxFileSize = 1024 * 1024;
      var maxTotalSize = 2 * 1024 * 1024;
      var totalSize = currentAnnouncementAttachments.reduce(function (sum, file) { return sum + (Number(file.size) || 0); }, 0) +
        files.reduce(function (sum, file) { return sum + file.size; }, 0);
      if (currentAnnouncementAttachments.length + files.length > 3) {
        announcementStatus.textContent = 'Bir duyuruya en fazla 3 dosya ekleyebilirsiniz.';
        announcementAttachmentInput.value = ''; return;
      }
      if (files.some(function (file) { return file.size > maxFileSize; }) || totalSize > maxTotalSize) {
        announcementStatus.textContent = 'Dosya başına 1 MB, duyuru başına toplam 2 MB sınırı var.';
        announcementAttachmentInput.value = ''; return;
      }
      Promise.all(files.map(readAnnouncementAttachment)).then(function (attachments) {
        currentAnnouncementAttachments = currentAnnouncementAttachments.concat(attachments);
        renderAnnouncementAttachmentEditor();
        announcementStatus.textContent = attachments.length ? attachments.length + ' dosya eklendi. Kaydettiğinizde duyuruya bağlanır.' : '';
      }).catch(function (error) {
        announcementStatus.textContent = error.message;
      }).then(function () { announcementAttachmentInput.value = ''; });
    });
    function renderAnnouncements() {
      announcements.sort(function (a, b) { return new Date(b.addedAt || b.date) - new Date(a.addedAt || a.date); });
      var list = document.getElementById('announcement-list'); list.replaceChildren();
      document.getElementById('announcement-count').textContent = String(announcements.length);
      announcements.forEach(function (item) {
        var row = document.createElement('article'); row.className = 'admin-record';
        var h = document.createElement('h3'); h.textContent = item.title;
        var p = document.createElement('p'); p.className = 'announcement-preview'; p.textContent = item.content;
        var meta = document.createElement('p'); meta.className = 'admin-record-meta'; meta.textContent = item.category + ' · ' + item.date;
        var attachmentList = document.createElement('div'); attachmentList.className = 'announcement-attachment-list';
        getAnnouncementAttachments(item).forEach(function (attachment) { attachmentList.append(createAnnouncementAttachmentLink(attachment)); });
        var actions = document.createElement('div'); actions.className = 'admin-record-actions';
        actions.append(makeButton('Düzenle', 'admin-secondary', function () {
          announcementForm.elements.id.value = item.id; announcementForm.elements.title.value = item.title; announcementForm.elements.category.value = item.category;
          announcementForm.elements.date.value = item.date; announcementForm.elements.content.value = item.content;
          currentAnnouncementAttachments = getAnnouncementAttachments(item).map(function (attachment) { return Object.assign({}, attachment); });
          announcementAttachmentInput.value = ''; renderAnnouncementAttachmentEditor();
          document.getElementById('announcement-editor-heading').textContent = 'Duyuruyu düzenle';
          announcementForm.querySelector('[type="submit"]').textContent = 'Güncelle'; document.getElementById('cancel-announcement-edit').hidden = false;
          announcementStatus.textContent = ''; announcementForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }), makeButton('Sil', 'admin-secondary admin-delete', function () {
          if (announcements.length <= 5) { announcementStatus.textContent = 'En az 5 duyuru korunmalıdır.'; return; }
          if (!window.confirm('Bu duyuruyu silmek istiyor musunuz?')) return;
          announcements = announcements.filter(function (entry) { return entry.id !== item.id; });
          if (saveList(announcementsKey, announcements, announcementStatus)) { renderAnnouncements(); resetAnnouncementForm(); announcementStatus.textContent = 'Duyuru silindi.'; }
        }));
        row.append(h, p, meta);
        if (attachmentList.childElementCount) row.append(attachmentList);
        row.append(actions); list.append(row);
      });
    }
    announcementForm.addEventListener('submit', function (event) {
      event.preventDefault(); if (!announcementForm.reportValidity()) return;
      var data = new FormData(announcementForm); var id = String(data.get('id') || '');
      var old = announcements.find(function (entry) { return entry.id === id; });
      var item = { id: id || 'duyuru-' + Date.now(), title: String(data.get('title')).trim(), category: String(data.get('category')).trim(), date: String(data.get('date')), content: String(data.get('content')).trim(), attachments: currentAnnouncementAttachments.slice(), addedAt: old ? old.addedAt : new Date().toISOString() };
      var updatedAnnouncements = id ? announcements.map(function (entry) { return entry.id === id ? item : entry; }) : announcements.concat(item);
      if (saveList(announcementsKey, updatedAnnouncements, announcementStatus)) { announcements = updatedAnnouncements; renderAnnouncements(); resetAnnouncementForm(); announcementStatus.textContent = id ? 'Duyuru güncellendi.' : 'Yeni duyuru eklendi.'; }
    });
    document.getElementById('cancel-announcement-edit').addEventListener('click', resetAnnouncementForm);

    function renderPages() {
      var list = document.getElementById('page-content-list'); list.replaceChildren();
      var editableSections = 0;
      pages.forEach(function (page) {
        var categoryName = ({ hakkimizda: 'Hakkımızda', 'misyon-vizyon': 'Misyon-Vizyon', birimlerimiz: 'Birimlerimiz' })[page.id] || page.id;
        var parts = String(page.content || '').split(/\n\s*\n/).map(function (part) { return part.trim(); }).filter(Boolean);
        var subsectionPage = page.id === 'misyon-vizyon' || page.id === 'birimlerimiz';
        var entries = subsectionPage ? parts.map(function (part, index) {
          var lines = part.split('\n');
          return { title: lines.shift() || page.title, content: lines.join('\n').trim(), sectionIndex: index };
        }) : [{ title: page.title, content: page.content, sectionIndex: '' }];

        entries.forEach(function (entry) {
          editableSections += 1;
          var row = document.createElement('article'); row.className = 'admin-record page-content-record';
          var category = document.createElement('p'); category.className = 'admin-page-category'; category.textContent = categoryName;
          var h = document.createElement('h3'); h.textContent = entry.title;
          var p = document.createElement('p'); p.className = 'page-content-preview'; p.textContent = entry.content;
          var button = makeButton('Düzenle', 'admin-secondary', function () {
            pageForm.elements.id.value = page.id;
            pageForm.elements['section-index'].value = entry.sectionIndex;
            pageForm.elements.title.value = entry.title;
            pageForm.elements.content.value = entry.content;
            document.getElementById('page-editor-prompt').hidden = true; pageForm.hidden = false;
            document.getElementById('page-form-heading').textContent = categoryName + ' · ' + entry.title + ' düzenle'; pageStatus.textContent = '';
            pageForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
          });
          var actions = document.createElement('div'); actions.className = 'admin-record-actions'; actions.append(button);
          row.append(category, h, p, actions); list.append(row);
        });
      });
      document.getElementById('page-content-count').textContent = String(editableSections);
    }
    function resetPageForm() { pageForm.reset(); pageForm.elements.id.value = ''; pageForm.elements['section-index'].value = ''; pageForm.hidden = true; document.getElementById('page-editor-prompt').hidden = false; pageStatus.textContent = ''; }
    document.getElementById('cancel-page-edit').addEventListener('click', resetPageForm);
    pageForm.addEventListener('submit', function (event) {
      event.preventDefault(); if (!pageForm.reportValidity()) return;
      var data = new FormData(pageForm); var id = String(data.get('id')); var sectionIndex = String(data.get('section-index'));
      pages = pages.map(function (page) {
        if (page.id !== id) return page;
        var newTitle = String(data.get('title')).trim(); var newContent = String(data.get('content')).trim();
        if (sectionIndex !== '') {
          var blocks = String(page.content || '').split(/\n\s*\n/).map(function (part) { return part.trim(); }).filter(Boolean);
          blocks[Number(sectionIndex)] = newTitle + (newContent ? '\n' + newContent : '');
          return { id: id, title: page.title, content: blocks.join('\n\n') };
        }
        return { id: id, title: newTitle, content: newContent };
      });
      if (saveList(pagesKey, pages, pageStatus)) { renderPages(); pageStatus.textContent = 'Sayfa içeriği kaydedildi.'; }
    });

    function renderMessages() {
      var list = document.getElementById('message-list'); list.replaceChildren();
      var messages = loadList(messagesKey, []).map(function (message, storageIndex) { return { message: message, storageIndex: storageIndex }; });
      messages.sort(function (a, b) { return new Date(b.message.savedAt) - new Date(a.message.savedAt); });
      document.getElementById('message-count').textContent = String(messages.length);
      if (!messages.length) { var empty = document.createElement('p'); empty.className = 'admin-empty-messages'; empty.textContent = 'Henüz kayıt yok.'; list.append(empty); return; }
      messages.forEach(function (record) {
        var message = record.message;
        var row = document.createElement('article'); row.className = 'admin-message';
        var header = document.createElement('div'); header.className = 'admin-message-header';
        var identity = document.createElement('div'); var h = document.createElement('h3'); h.textContent = message.name || 'İsimsiz ziyaretçi';
        var email = document.createElement('p'); email.className = 'admin-message-meta'; email.textContent = message.email || 'E-posta belirtilmemiş'; identity.append(h, email);
        var type = document.createElement('span'); type.className = 'admin-message-type'; type.textContent = message.type === 'şikayet' ? 'Şikâyet' : 'Öneri'; header.append(identity, type);
        var content = document.createElement('p'); content.className = 'admin-message-content'; content.textContent = message.message || '';
        var date = document.createElement('p'); date.className = 'admin-message-date'; var parsed = new Date(message.savedAt); date.textContent = isNaN(parsed.getTime()) ? 'Tarih belirtilmemiş' : parsed.toLocaleString('tr-TR');
        var remove = makeButton('Sil', 'btn-cta btn-ghost admin-delete', function () {
          var current = loadList(messagesKey, []);
          current.splice(record.storageIndex, 1);
          if (saveList(messagesKey, current, null)) renderMessages();
        });
        var actions = document.createElement('div'); actions.className = 'admin-record-actions'; actions.append(remove);
        row.append(header, content, date, actions); list.append(row);
      });
    }

    var tabs = Array.prototype.slice.call(document.querySelectorAll('.admin-tab[data-admin-target]'));
    var workspaces = Array.prototype.slice.call(document.querySelectorAll('.admin-workspace[id]'));
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var target = tab.getAttribute('data-admin-target');
        workspaces.forEach(function (workspace) { workspace.hidden = workspace.id !== target; });
        tabs.forEach(function (item) { var active = item === tab; item.classList.toggle('is-active', active); if (active) item.setAttribute('aria-current', 'page'); else item.removeAttribute('aria-current'); });
        if (target === 'messages-workspace') renderMessages();
      });
    });
    document.getElementById('close-admin').addEventListener('click', function () {
      dashboard.hidden = true; document.getElementById('admin-entry').hidden = false;
      resetProductionForm(); resetAnnouncementForm(); resetPageForm(); window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    renderProductions(); renderAnnouncements(); renderPages(); renderMessages();
  }

  /* --- Homepage announcement cards and reading dialog --- */
  function initHomeAnnouncements() {
    var list = document.getElementById('home-announcement-list');
    var dialog = document.getElementById('home-announcement-dialog');
    if (!list || !dialog) return;
    var modalAttachments = document.getElementById('home-announcement-attachments');

    var announcements = getPublicAnnouncements().slice(0, 6);
    list.replaceChildren();
    announcements.forEach(function (item) {
      var card = document.createElement('article');
      card.className = 'home-announcement-card reveal is-in';
      var category = document.createElement('p'); category.className = 'eyebrow'; category.textContent = item.category || 'Duyuru';
      var title = document.createElement('h3'); title.textContent = item.title || 'Duyuru';
      var open = document.createElement('button'); open.type = 'button'; open.className = 'home-announcement-open'; open.textContent = 'Duyuruyu oku ↗';
      open.addEventListener('click', function () {
        document.getElementById('home-announcement-category').textContent = item.category || 'Duyuru';
        document.getElementById('home-announcement-title').textContent = item.title || 'Duyuru';
        document.getElementById('home-announcement-content').textContent = item.content || '';
        if (modalAttachments) {
          modalAttachments.replaceChildren();
          getAnnouncementAttachments(item).forEach(function (attachment) { modalAttachments.append(createAnnouncementAttachmentLink(attachment)); });
        }
        dialog.showModal();
      });
      card.append(category, title, open); list.append(card);
    });

    dialog.querySelector('.home-announcement-close').addEventListener('click', function () { dialog.close(); });
    dialog.addEventListener('click', function (event) { if (event.target === dialog) dialog.close(); });
  }

  function initAnnouncementArchive() {
    var list = document.getElementById('announcement-archive-list');
    if (!list) return;
    var announcements = getPublicAnnouncements();
    list.replaceChildren();
    if (!announcements.length) {
      var empty = document.createElement('p');
      empty.className = 'announcement-archive-empty';
      empty.textContent = 'Henüz duyuru bulunmuyor.';
      list.append(empty);
      return;
    }
    announcements.forEach(function (item) {
      var card = document.createElement('article');
      card.className = 'announcement-archive-card reveal is-in';
      var meta = document.createElement('div'); meta.className = 'announcement-archive-meta';
      var category = document.createElement('p'); category.className = 'eyebrow'; category.textContent = item.category || 'Duyuru';
      var date = document.createElement('time');
      date.dateTime = item.date || '';
      var parsedDate = item.date ? new Date(item.date + 'T00:00:00') : null;
      date.textContent = parsedDate && !Number.isNaN(parsedDate.getTime()) ? new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }).format(parsedDate) : '';
      meta.append(category, date);
      var title = document.createElement('h2'); title.textContent = item.title || 'Duyuru';
      var content = document.createElement('p'); content.className = 'announcement-archive-content'; content.textContent = item.content || '';
      card.append(meta, title, content);
      getAnnouncementAttachments(item).forEach(function (attachment) { card.append(createAnnouncementAttachmentLink(attachment)); });
      list.append(card);
    });
  }

  /* --- Apply admin-managed content to public pages --- */
  function initCatalogFilters() {
    var grid = document.querySelector('.catalog-grid');
    var form = document.getElementById('catalog-filters');
    if (!grid || !form) return;

    var search = document.getElementById('catalog-search');
    var typeSelect = document.getElementById('catalog-type');
    var genreSelect = document.getElementById('catalog-genre');
    var count = document.getElementById('catalog-result-count');
    var cards = Array.prototype.slice.call(grid.querySelectorAll('.catalog-card'));

    var genreRoutes = {
      gerilim: 'Gerilim', belgesel: 'Belgesel', komedi: 'Komedi',
      'bilim-kurgu': 'Bilim Kurgu', drama: 'Drama',
      'cocuk-ve-aile': 'Çocuk ve Aile', muzik: 'Müzik', anime: 'Anime'
    };
    var requestedGenre = new URLSearchParams(window.location.search).get('tur');
    var shouldFocusSearch = new URLSearchParams(window.location.search).get('ara') === '1';
    var requestedLabel = genreRoutes[requestedGenre];
    if (requestedLabel) {
      var requestedValue = requestedLabel.toLocaleLowerCase('tr-TR');
      var hasOption = Array.prototype.some.call(genreSelect.options, function (option) { return option.value === requestedValue; });
      if (!hasOption) genreSelect.add(new Option(requestedLabel, requestedValue));
      genreSelect.value = requestedValue;
    }

    function filterCards() {
      var query = search.value.trim().toLocaleLowerCase('tr-TR');
      var selectedType = typeSelect.value.toLocaleLowerCase('tr-TR');
      var selectedGenre = genreSelect.value.toLocaleLowerCase('tr-TR');
      var visible = 0;

      cards.forEach(function (card) {
        var title = (card.querySelector('.rank-card__meta h2, .catalog-card__meta h2') || {}).textContent || '';
        var type = (card.querySelector('.catalog-card__type') || {}).textContent || '';
        var genre = ((card.querySelector('.rank-card__meta p, .catalog-card__meta p') || {}).textContent || '').split('·')[0].trim();
        var matches = title.toLocaleLowerCase('tr-TR').indexOf(query) !== -1 &&
          (!selectedType || type.toLocaleLowerCase('tr-TR') === selectedType) &&
          (!selectedGenre || genre.toLocaleLowerCase('tr-TR') === selectedGenre);
        card.hidden = !matches;
        if (matches) visible += 1;
      });

      count.textContent = visible + ' yapım bulundu';
    }

    form.addEventListener('input', filterCards);
    form.addEventListener('change', filterCards);
    filterCards();
    if (shouldFocusSearch) {
      window.requestAnimationFrame(function () {
        search.focus();
        search.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    }
  }

  /* --- Apply admin-managed content to public pages --- */
  function migrateInstitutionalPageCopy() {
    var revisions = {
      'misyon-vizyon': [
        ['Sinemaya merak duyan herkesin farklı türlerden yapımlara kolayca ulaşmasını sağlamak; açık, anlaşılır ve erişilebilir bir keşif deneyimi sunmak. İçerikleri doğru kategorilerle tanıtarak bilinçli seçim yapmaya yardımcı olmak.', 'Amacımız, sinemaya merak duyan herkesin farklı tür ve anlatılardaki film ve dizilere kolayca ulaşabilmesini sağlamaktır. İçerikleri açık, anlaşılır ve erişilebilir bir keşif deneyimi içinde sunar; tür, yayın yılı ve özet bilgilerini düzenli biçimde paylaşırız. Böylece ziyaretçiler ilgi alanlarına uygun yapımları daha bilinçli seçebilir ve yeni hikâyeler keşfedebilir.'],
        ['Farklı seslerin ve anlatıların bir arada keşfedildiği, sinema kültürünün paylaşarak büyüdüğü bir dijital buluşma noktası olmak.', 'Farklı seslerin ve anlatıların bir arada keşfedildiği, sinema kültürünün paylaşarak büyüdüğü güvenilir bir dijital buluşma noktası olmak istiyoruz. Kadraj’ın, ziyaretçilerin yalnızca yapım seçtiği değil; hikâyeler üzerine düşündüğü, merakını geliştirdiği ve farklı bakış açılarıyla karşılaştığı bir alan olarak gelişmesini hedefliyoruz.'],
        ['Çeşitlilik: Farklı türlere ve anlatılara yer vermek.', 'Çeşitlilik: Farklı türlere, dönemlere ve anlatım biçimlerine yer vererek ziyaretçilerin yeni hikâyelerle karşılaşmasını sağlamak.'],
        ['Erişilebilirlik: Mobilde ve masaüstünde anlaşılır bir deneyim sunmak.', 'Erişilebilirlik: Mobil ve masaüstü cihazlarda kolay anlaşılır, rahat kullanılabilir ve farklı ekranlara uyum sağlayan bir deneyim sunmak.'],
        ['Şeffaflık: Tanıtım içeriğini ve demo verilerini açıkça belirtmek.', 'Şeffaflık: Tanıtım içeriklerini, proje kapsamında kullanılan örnek bilgileri ve sitenin işleyişini açıkça belirtmek.'],
        ['Katılım: Önerileri dinlemek ve geri bildirimlerle gelişmek.', 'Katılım: Ziyaretçilerin öneri ve geri bildirimlerini dinlemek; bu görüşleri deneyimi geliştirmek için dikkate almak.']
      ],
      'birimlerimiz': [
        ['Film ve dizi kataloğunu düzenler; tür, yayın yılı ve tanıtım metinlerini hazırlar. Yeni yapımların katalogdaki yerini planlar.', 'Film ve dizi kataloğunu düzenleyerek her yapımın doğru tür ve yayın yılı bilgileriyle sunulmasını sağlar. Tanıtım metinlerini hazırlar, yeni içeriklerin katalogdaki yerini planlar ve seçkinin farklı ilgi alanlarına hitap etmesine özen gösterir.'],
        ['Tematik seçkileri, film sohbetlerini ve kampanya duyurularını hazırlar. Ziyaretçilere neyin yeni olduğunu aktarır.', 'Tematik seçkileri, sinema sohbetlerini ve kampanya duyurularını hazırlar. Yeni içerikleri anlaşılır bir dille tanıtarak ziyaretçilerin nelerin öne çıktığını takip etmesine yardımcı olur; her duyurunun Kadraj’ın anlatım diliyle uyumlu olmasını gözetir.'],
        ['Sitenin mobil uyumunu, sayfa düzenini ve içerik yönetimini geliştirir. Verilerin tutarlı ve ulaşılabilir olmasını sağlar.', 'Sitenin mobil uyumunu, sayfa düzenini ve içerik yönetimini geliştirir. Farklı ekranlarda rahat kullanılabilen bir yapı kurar; sayfalardaki bilgilerin tutarlı, düzenli ve kolay ulaşılabilir olmasını destekler.'],
        ['İletişim formundan gelen şikâyet ve önerileri inceler. Sorunların ilgili birime iletilmesini ve yanıt sürecini takip eder.', 'İletişim formundan gelen şikâyet ve önerileri dikkatle inceler. Görüşleri konularına göre değerlendirip ilgili birimlere iletir ve geri bildirimlerin takip edilmesine yardımcı olur. Böylece ziyaretçi ihtiyaçlarının Kadraj’ın gelişiminde dikkate alınmasını sağlar.']
      ]
    };
    var expandedRevisions = {
      'misyon-vizyon': [
        ['Amacımız, sinemaya merak duyan herkesin farklı tür ve anlatılardaki film ve dizilere kolayca ulaşabilmesini sağlamaktır. İçerikleri açık, anlaşılır ve erişilebilir bir keşif deneyimi içinde sunar; tür, yayın yılı ve özet bilgilerini düzenli biçimde paylaşırız. Böylece ziyaretçiler ilgi alanlarına uygun yapımları daha bilinçli seçebilir ve yeni hikâyeler keşfedebilir.', 'Amacımız, sinemaya merak duyan herkesin farklı tür ve anlatılardaki film ve dizilere kolayca ulaşabilmesini sağlamaktır. İçerikleri açık, anlaşılır ve erişilebilir bir keşif deneyimi içinde sunar; tür, yayın yılı ve özet bilgilerini düzenli biçimde paylaşırız. Bu bilgiler ziyaretçilerin yapımlar arasında karşılaştırma yapmasına ve kendi ilgi alanlarına uygun seçimler yapmasına yardımcı olur. Farklı türlere yer vererek izleyicilerin daha önce karşılaşmadıkları hikâyeleri keşfetmelerini de destekleriz.'],
        ['Farklı seslerin ve anlatıların bir arada keşfedildiği, sinema kültürünün paylaşarak büyüdüğü güvenilir bir dijital buluşma noktası olmak istiyoruz. Kadraj’ın, ziyaretçilerin yalnızca yapım seçtiği değil; hikâyeler üzerine düşündüğü, merakını geliştirdiği ve farklı bakış açılarıyla karşılaştığı bir alan olarak gelişmesini hedefliyoruz.', 'Farklı seslerin ve anlatıların bir arada keşfedildiği, sinema kültürünün paylaşarak büyüdüğü güvenilir bir dijital buluşma noktası olmak istiyoruz. Kadraj’ın, ziyaretçilerin yalnızca yapım seçtiği değil; hikâyeler üzerine düşündüğü, merakını geliştirdiği ve farklı bakış açılarıyla karşılaştığı bir alan olarak gelişmesini hedefliyoruz. Kataloğumuzu ve içerik deneyimimizi ziyaretçilerin ilgi alanlarını gözeterek geliştirmeyi, sinema üzerine düşünmeye ve yeni anlatılar keşfetmeye alan açmayı amaçlıyoruz.'],
        ['Çeşitlilik: Farklı türlere, dönemlere ve anlatım biçimlerine yer vererek ziyaretçilerin yeni hikâyelerle karşılaşmasını sağlamak.', 'Çeşitlilik: Farklı türlere, dönemlere ve anlatım biçimlerine yer vererek ziyaretçilerin yeni hikâyelerle karşılaşmasını sağlamak. Seçkide farklı bakış açılarını buluşturup her ziyaretçinin kendi ilgisine yakın yapımlar keşfedebilmesine önem vermek.'],
        ['Erişilebilirlik: Mobil ve masaüstü cihazlarda kolay anlaşılır, rahat kullanılabilir ve farklı ekranlara uyum sağlayan bir deneyim sunmak.', 'Erişilebilirlik: Mobil ve masaüstü cihazlarda kolay anlaşılır, rahat kullanılabilir ve farklı ekranlara uyum sağlayan bir deneyim sunmak. Menüleri, metinleri ve içerik kartlarını ziyaretçilerin aradıkları bilgiye kolayca ulaşabileceği biçimde düzenlemek.'],
        ['Şeffaflık: Tanıtım içeriklerini, proje kapsamında kullanılan örnek bilgileri ve sitenin işleyişini açıkça belirtmek.', 'Şeffaflık: Tanıtım içeriklerini, proje kapsamında kullanılan örnek bilgileri ve sitenin işleyişini açıkça belirtmek. Yapımların tanıtım amacı taşıdığını ve arayüzdeki örnek içeriklerin proje senaryosuna ait olduğunu anlaşılır biçimde ifade etmek.'],
        ['Katılım: Ziyaretçilerin öneri ve geri bildirimlerini dinlemek; bu görüşleri deneyimi geliştirmek için dikkate almak.', 'Katılım: Ziyaretçilerin öneri ve geri bildirimlerini dinlemek; bu görüşleri deneyimi geliştirmek için dikkate almak. İletişim kanallarından gelen düşünceleri içerik ve kullanım deneyimini değerlendirmek için bir fırsat olarak görmek.']
      ],
      'birimlerimiz': [
        ['Film ve dizi kataloğunu düzenleyerek her yapımın doğru tür ve yayın yılı bilgileriyle sunulmasını sağlar. Tanıtım metinlerini hazırlar, yeni içeriklerin katalogdaki yerini planlar ve seçkinin farklı ilgi alanlarına hitap etmesine özen gösterir.', 'Film ve dizi kataloğunu düzenleyerek her yapımın doğru tür ve yayın yılı bilgileriyle sunulmasını sağlar. Tanıtım metinlerini hazırlar, yeni içeriklerin katalogdaki yerini planlar ve seçkinin farklı ilgi alanlarına hitap etmesine özen gösterir. Yapım bilgilerini anlaşılır biçimde sınıflandırır; ziyaretçilerin aradıkları türü veya hikâyeyi katalog içinde daha kolay bulmasına yardımcı olur.'],
        ['Tematik seçkileri, sinema sohbetlerini ve kampanya duyurularını hazırlar. Yeni içerikleri anlaşılır bir dille tanıtarak ziyaretçilerin nelerin öne çıktığını takip etmesine yardımcı olur; her duyurunun Kadraj’ın anlatım diliyle uyumlu olmasını gözetir.', 'Tematik seçkileri, sinema sohbetlerini ve kampanya duyurularını hazırlar. Yeni içerikleri anlaşılır bir dille tanıtarak ziyaretçilerin nelerin öne çıktığını takip etmesine yardımcı olur; her duyurunun Kadraj’ın anlatım diliyle uyumlu olmasını gözetir. Seçki ve duyurularda konunun amacını açıkça aktarır, ziyaretçilerin ilgisini çekecek yapımları tutarlı bir editoryal yaklaşımla bir araya getirir.'],
        ['Sitenin mobil uyumunu, sayfa düzenini ve içerik yönetimini geliştirir. Farklı ekranlarda rahat kullanılabilen bir yapı kurar; sayfalardaki bilgilerin tutarlı, düzenli ve kolay ulaşılabilir olmasını destekler.', 'Sitenin mobil uyumunu, sayfa düzenini ve içerik yönetimini geliştirir. Farklı ekranlarda rahat kullanılabilen bir yapı kurar; sayfalardaki bilgilerin tutarlı, düzenli ve kolay ulaşılabilir olmasını destekler. Menülerin, kartların ve formların anlaşılır çalışmasına; içerik güncellemelerinin sayfalar arasında düzenli biçimde yansıtılmasına katkı sağlar.'],
        ['İletişim formundan gelen şikâyet ve önerileri dikkatle inceler. Görüşleri konularına göre değerlendirip ilgili birimlere iletir ve geri bildirimlerin takip edilmesine yardımcı olur. Böylece ziyaretçi ihtiyaçlarının Kadraj’ın gelişiminde dikkate alınmasını sağlar.', 'İletişim formundan gelen şikâyet ve önerileri dikkatle inceler. Görüşleri konularına göre değerlendirip ilgili birimlere iletir ve geri bildirimlerin takip edilmesine yardımcı olur. Böylece ziyaretçi ihtiyaçlarının Kadraj’ın gelişiminde dikkate alınmasını sağlar. İletişim sürecinde paylaşılan görüşlerin anlaşılır biçimde kayıt altına alınmasını ve ilgili konuya göre değerlendirilmesini önemser.']
      ]
    };
    try {
      var pages = JSON.parse(localStorage.getItem('kadraj-sayfa-icerikleri') || 'null');
      if (!Array.isArray(pages)) return;
      var changed = false;
      pages.forEach(function (page) {
        var replacements = revisions[page.id];
        if (!replacements || typeof page.content !== 'string') return;
        replacements.forEach(function (pair) {
          if (page.content.indexOf(pair[0]) !== -1) {
            page.content = page.content.split(pair[0]).join(pair[1]);
            changed = true;
          }
        });
        (expandedRevisions[page.id] || []).forEach(function (pair) {
          if (page.content.indexOf(pair[0]) !== -1) {
            page.content = page.content.split(pair[0]).join(pair[1]);
            changed = true;
          }
        });
      });
      if (changed) localStorage.setItem('kadraj-sayfa-icerikleri', JSON.stringify(pages));
    } catch (error) { /* Depolama kapalıysa sayfalardaki güncel başlangıç metinleri kullanılır. */ }
  }

  function initManagedPublicContent() {
    try {
      var savedProductions = JSON.parse(localStorage.getItem('kadraj-yapimlar') || 'null');
      var catalog = document.querySelector('.catalog-grid');
      if (Array.isArray(savedProductions) && catalog) {
        catalog.replaceChildren();
        savedProductions.forEach(function (item) {
          var card = document.createElement('article'); card.className = 'catalog-card reveal is-in'; card.setAttribute('role', 'listitem');
          var link = document.createElement('a'); link.href = 'title.html?id=' + encodeURIComponent(item.id); link.setAttribute('aria-label', item.title + ' tanıtım sayfasını aç');
          var poster = document.createElement('div'); poster.className = 'rank-card__poster catalog-card__poster';
          var type = document.createElement('span'); type.className = 'catalog-card__type'; type.textContent = item.type === 'dizi' ? 'Dizi' : 'Film';
          var image = document.createElement('img'); image.src = item.poster || 'img/hero.jpg'; image.alt = item.title + ' yapım görseli'; image.loading = 'lazy'; poster.append(type, image);
          var meta = document.createElement('div'); meta.className = 'rank-card__meta';
          var title = document.createElement('h2'); title.textContent = item.title;
          var details = document.createElement('p'); details.textContent = (item.genre || '') + ' · ' + (item.year || '');
          meta.append(title, details); link.append(poster, meta); card.append(link); catalog.append(card);
        });
      }

      var trendingRow = document.getElementById('trendingRow');
      if (Array.isArray(savedProductions) && trendingRow) {
        trendingRow.replaceChildren();
        savedProductions.forEach(function (item, index) {
          var card = document.createElement('article'); card.className = 'rank-card'; card.setAttribute('role', 'listitem');
          var number = document.createElement('span'); number.className = 'rank-card__num'; number.setAttribute('aria-hidden', 'true'); number.textContent = String(index + 1);
          var body = document.createElement('div'); body.className = 'rank-card__body';
          var poster = document.createElement('div'); poster.className = 'rank-card__poster';
          var image = document.createElement('img'); image.src = item.poster || 'img/hero.jpg'; image.alt = item.title + ' yapım görseli'; image.loading = 'lazy';
          var open = document.createElement('a'); open.className = 'rank-card__play'; open.href = 'title.html?id=' + encodeURIComponent(item.id); open.setAttribute('aria-label', item.title + ' ayrıntılarını aç');
          var icon = document.createElement('span'); icon.textContent = '↗'; open.append(icon); poster.append(image, open);
          var meta = document.createElement('div'); meta.className = 'rank-card__meta';
          var title = document.createElement('h3'); title.textContent = item.title;
          var details = document.createElement('p'); details.textContent = (item.genre || '') + ' · ' + (item.type === 'dizi' ? 'Dizi' : 'Film');
          meta.append(title, details); body.append(poster, meta); card.append(number, body); trendingRow.append(card);
        });
      }

      var pageId = document.body.getAttribute('data-managed-page');
      if (!pageId) return;
      var savedPages = JSON.parse(localStorage.getItem('kadraj-sayfa-icerikleri') || 'null');
      if (!Array.isArray(savedPages)) return;
      var page = savedPages.find(function (item) { return item.id === pageId; });
      if (!page) return;
      var titleNode = document.querySelector('.about-page-heading h1');
      var copy = document.querySelector('.about-page-copy');
      if (titleNode && page.title) titleNode.textContent = page.title;
      if (!copy || !page.content) return;

      var blocks = String(page.content).split(/\n\s*\n/).map(function (part) { return part.trim(); }).filter(Boolean);
      if (pageId === 'hakkimizda') {
        copy.replaceChildren.apply(copy, blocks.map(function (text) { var p = document.createElement('p'); p.textContent = text; return p; }));
        return;
      }
      copy.replaceChildren();
      blocks.forEach(function (blockText, index) {
        var lines = blockText.split('\n');
        var sectionTitle = lines.shift() || '';
        var section = document.createElement('section'); section.className = pageId === 'misyon-vizyon' ? 'mission-block' : 'mission-block';
        if (pageId === 'misyon-vizyon' && sectionTitle.toLocaleUpperCase('tr-TR').indexOf('DEĞERLER') === 0) section.classList.add('mission-values');
        var h = document.createElement('h2'); h.textContent = sectionTitle; section.append(h);
        var sectionIds = {
          'misyon-vizyon': { 'MİSYONUMUZ': 'mission-title', 'VİZYONUMUZ': 'vision-title', 'DEĞERLERİMİZ': 'values-title' },
          'birimlerimiz': { 'İÇERİK VE SEÇKİ': 'department-content-title', 'EDİTORYAL VE DUYURU': 'department-editorial-title', 'TASARIM VE TEKNOLOJİ': 'department-design-title', 'İZLEYİCİ İLİŞKİLERİ': 'department-relations-title' }
        };
        var pageSectionIds = sectionIds[pageId] || {};
        h.id = pageSectionIds[sectionTitle.toLocaleUpperCase('tr-TR')] || '';
        lines.join('\n').split('\n').map(function (line) { return line.trim(); }).filter(Boolean).forEach(function (line) {
          var p = document.createElement('p');
          if (pageId === 'misyon-vizyon' && section.classList.contains('mission-values') && line.indexOf(':') > 0) {
            var parts = line.split(':'); var strong = document.createElement('strong'); strong.textContent = parts.shift() + ':'; p.append(strong, document.createTextNode(' ' + parts.join(':').trim()));
          } else p.textContent = line;
          section.append(p);
        });
        copy.append(section);
      });
    } catch (error) { /* Depolama verisi geçersizse sayfanın kayıtlı HTML içeriği kullanılır. */ }
  }

  function initManagedStatistics() {
    if (!document.querySelector('.stats-page-section')) return;
    var fallbackProductions = [
      { type: 'dizi', genre: 'Gerilim' }, { type: 'film', genre: 'Drama' },
      { type: 'dizi', genre: 'Bilim Kurgu' }, { type: 'film', genre: 'Müzik' },
      { type: 'dizi', genre: 'Gerilim' }, { type: 'film', genre: 'Belgesel' }
    ];
    function getList(key, fallback) {
      try { var value = JSON.parse(localStorage.getItem(key) || 'null'); return Array.isArray(value) ? value : fallback; }
      catch (error) { return fallback; }
    }
    var productions = getList('kadraj-yapimlar', fallbackProductions);
    var announcements = getList('kadraj-duyurular', [1, 2, 3, 4, 5, 6]);
    var genres = {};
    var series = 0;
    var films = 0;
    productions.forEach(function (item) {
      if (String(item.type).toLocaleLowerCase('tr-TR') === 'dizi') series += 1; else films += 1;
      var name = String(item.genre || '').trim(); if (name) genres[name] = (genres[name] || 0) + 1;
    });
    var rows = Object.keys(genres).map(function (name) { return [name, genres[name]]; }).sort(function (a, b) { return b[1] - a[1] || a[0].localeCompare(b[0], 'tr-TR'); });
    var setText = function (selector, value) { var node = document.querySelector(selector); if (node) node.textContent = String(value); };
    setText('#stats-production-count', productions.length);
    setText('#stats-genre-count', rows.length);
    setText('#stats-announcement-count', announcements.length);
    setText('#stats-total-in-donut', productions.length);
    setText('#stats-series-legend', 'Dizi: ' + series + ' (%' + (productions.length ? Math.round(series / productions.length * 100) : 0) + ')');
    setText('#stats-films-legend', 'Film: ' + films + ' (%' + (productions.length ? Math.round(films / productions.length * 100) : 0) + ')');

    var donut = document.getElementById('stats-type-donut');
    if (donut) {
      var seriesPercent = productions.length ? series / productions.length * 100 : 0;
      donut.style.background = productions.length ? 'conic-gradient(#e9ad63 0 ' + seriesPercent + '%, #a6c7bc ' + seriesPercent + '% 100%)' : 'conic-gradient(#252c3d 0 100%)';
      donut.setAttribute('aria-label', productions.length + ' yapımın ' + series + ' tanesi dizi, ' + films + ' tanesi film');
    }
    var bars = document.getElementById('stats-genre-bars');
    var table = document.getElementById('stats-genre-table');
    if (!bars || !table) return;
    bars.replaceChildren(); table.replaceChildren();
    var maxCount = Math.max(1, ...rows.map(function (row) { return row[1]; }));
    rows.forEach(function (entry) {
      var bar = document.createElement('div'); bar.className = 'genre-row';
      var label = document.createElement('div'); label.className = 'genre-label';
      var name = document.createElement('span'); name.textContent = entry[0];
      var count = document.createElement('strong'); count.textContent = String(entry[1]); label.append(name, count);
      var track = document.createElement('div'); track.className = 'genre-track';
      var fill = document.createElement('span'); fill.style.width = (entry[1] / maxCount * 100) + '%'; track.append(fill); bar.append(label, track); bars.append(bar);
      var tr = document.createElement('tr'); var th = document.createElement('th'); th.scope = 'row'; th.textContent = entry[0];
      var td = document.createElement('td'); td.textContent = String(entry[1]); tr.append(th, td); table.append(tr);
    });
    if (!rows.length) { var trEmpty = document.createElement('tr'); var empty = document.createElement('td'); empty.colSpan = 2; empty.textContent = 'Henüz yapım kaydı yok.'; trEmpty.append(empty); table.append(trEmpty); bars.textContent = 'Henüz tür bilgisi yok.'; }
  }

  /* --- Smooth-scroll for in-page anchors (accounts for fixed header) --- */
  function initSmoothScroll() {
    var links = document.querySelectorAll('a[href^="#"]');
    if (!links.length) return;
    var header = document.getElementById('siteHeader');

    links.forEach(function (link) {
      var id = link.getAttribute('href');
      if (id === '#' || id.length < 2) return;
      link.addEventListener('click', function (e) {
        var target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        var offset = (header ? header.offsetHeight : 0) + 12;
        var top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top: top, behavior: 'smooth' });
        if (history.replaceState) { history.replaceState(null, '', id); }
      });
    });
  }

  /* --- Scroll reveal with IntersectionObserver --- */
  function initReveal() {
    var items = document.querySelectorAll('.reveal');
    if (!items.length) return;

    if (!('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });

    items.forEach(function (el) { io.observe(el); });
  }

  function initHomepageProductionCounts() {
    var totalNode = document.getElementById('home-production-count');
    if (!totalNode) return;
    try {
      var productions = JSON.parse(localStorage.getItem('kadraj-yapimlar') || 'null');
      if (!Array.isArray(productions)) return;
      var series = 0;
      var films = 0;
      var genres = {};
      productions.forEach(function (item) {
        if (String(item.type || '').toLocaleLowerCase('tr-TR') === 'dizi') series += 1;
        else films += 1;
        var genre = String(item.genre || '').trim();
        if (genre) genres[genre.toLocaleLowerCase('tr-TR')] = true;
      });
      totalNode.textContent = String(productions.length);
      document.getElementById('home-series-count').textContent = String(series);
      document.getElementById('home-film-count').textContent = String(films);
      document.getElementById('home-genre-count').textContent = String(Object.keys(genres).length);
    } catch (error) { /* Katalog verisi okunamazsa sayfadaki başlangıç sayıları korunur. */ }
  }

  function migrateRequestedProductionGenres() {
    var revisionKey = 'kadraj-genre-alignment-2026-12';
    try {
      if (localStorage.getItem(revisionKey)) return;
      var saved = JSON.parse(localStorage.getItem('kadraj-yapimlar') || 'null');
      if (!Array.isArray(saved)) return;
      saved.forEach(function (item) {
        if (item.id === 'gece-bulvari') item.genre = 'Gerilim';
        if (item.id === 'uzun-gercek') item.genre = 'Drama';
        if (item.id === 'mukemmeliyetci') item.genre = 'Bilim Kurgu';
        if (item.id === 'liman-salonu') item.genre = 'Müzik';
        if (item.id === 'mesai-sonrasi-sehir') item.genre = 'Gerilim';
        if (item.id === 'gumus-perde-gunlukleri') item.genre = 'Belgesel';
      });
      localStorage.setItem('kadraj-yapimlar', JSON.stringify(saved));
      localStorage.setItem(revisionKey, '1');
    } catch (error) { /* Depolama kapalıysa sabit içerik ve varsayılan kayıtlar kullanılır. */ }
  }

  /* --- boot --- */
  function boot() {
    redirectInstitutionalSubpages();
    migrateRequestedProductionGenres();
    initHeader();
    initHeaderSubmenus();
    initFooterContactDetails();
    initHeaderSearch();
    initMobileNav();
    initScrollRows();
    initHeroCarousel();
    initTitlePage();
    initSeasonTabs();
    initNewsletter();
    initContactForm();
    initAdminLogin();
    migrateInstitutionalPageCopy();
    initAdminDashboard();
    initHomeAnnouncements();
    initAnnouncementArchive();
    initManagedPublicContent();
    initCatalogFilters();
    initHomepageProductionCounts();
    initManagedStatistics();
    initSmoothScroll();
    initReveal();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();

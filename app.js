async function boot(){
  const cfg = await fetch('config.json').then(r=>r.json()).catch(()=>({}));
  const mail = 'mailto:'+(cfg.contactEmail||'hello@example.com');
  ['contact','footMail','contact_inv'].forEach(id=>{ const a=document.getElementById(id); if(a) a.href=mail; });
  document.getElementById('brand').textContent = cfg.brand || 'WorkHub';
  document.getElementById('brand2').textContent = cfg.brand || 'WorkHub';
  document.getElementById('year').textContent = new Date().getFullYear();

  // EmailJS
  async function loadEmailJS(){
    return new Promise((res,rej)=>{
      if (window.emailjs) return res();
      const s=document.createElement('script'); s.src='https://cdn.jsdelivr.net/npm/emailjs-com@3/dist/email.min.js';
      s.onload=()=>res(); s.onerror=rej; document.head.appendChild(s);
    });
  }
  async function emailSend(vars){
    if (!cfg.emailjs?.enable) return;
    try{ await loadEmailJS(); emailjs.init(cfg.emailjs.publicKey); await emailjs.send(cfg.emailjs.serviceID, cfg.emailjs.templateID, vars); }
    catch(e){ console.warn('EmailJS error', e); }
  }

  // Background animation
  const canvas=document.getElementById('bgfx'); const ctx=canvas.getContext('2d');
  function resize(){ canvas.width=innerWidth; canvas.height=innerHeight; }
  addEventListener('resize', resize); resize();
  const nodes = Array.from({length: 60}).map(()=> ({x:Math.random()*canvas.width, y:Math.random()*canvas.height, dx:(Math.random()-.5)*0.6, dy:(Math.random()-.5)*0.6}));
  (function loop(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    const g = ctx.createRadialGradient(canvas.width*.7, canvas.height*.2, 80, canvas.width*.7, canvas.height*.2, canvas.width*.85);
    g.addColorStop(0,'rgba(124,58,237,0.40)'); g.addColorStop(1,'rgba(6,182,212,0.10)');
    ctx.fillStyle=g; ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.lineWidth=1.2; ctx.strokeStyle='rgba(180,210,255,0.22)';
    for(let i=0;i<nodes.length;i++){ const a=nodes[i]; a.x+=a.dx; a.y+=a.dy; if(a.x<0||a.x>canvas.width) a.dx*=-1; if(a.y<0||a.y>canvas.height) a.dy*=-1;
      for(let j=i+1;j<nodes.length;j++){ const b=nodes[j]; const d=Math.hypot(a.x-b.x, a.y-b.y); if(d<220){ ctx.globalAlpha=1-d/220; ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.stroke(); } } }
    requestAnimationFrame(loop);
  })();

  // i18n dictionary (PL / RU / EN)
  const t = {
    pl:{nav_app:"Aplikacja",nav_benefits:"Korzyści",nav_find:"Znajdź wykonawcę",nav_video:"Wideo & Pitch",nav_faq:"FAQ",nav_inv:"Dla inwestorów",
        demo_banner:"DEMO / prototyp — ceny i terminy poglądowe. Funkcje w rozwoju.",
        hero_h1:"„Znajdowanie fachowca staje się <span class='accent'>bliższe</span> i <span class='accent'>przyjemniejsze</span>.”",
        hero_lead:"Masz dość obietnic bez pokrycia i fałszywych komentarzy? W WorkHub <b>komentarze ze zdjęciami</b> przechodzą weryfikację — widzi to realny człowiek. Remont staje się przyjemnością, bo <b>Twój mistrz zawsze pod ręką</b> — dosłownie w telefonie.",
        cta_phrase:"Dziś zlecasz — jutro zrobione. Koniec z przypadkowymi fachowcami.",
        h1:"Zgłoszenie 30 s (opis, zdjęcia, budżet, adres)", h2:"Oferty z ETA i ceną + czat i rezerwacja", h3:"Płatność po odbiorze — escrow, wsparcie w sporach", h4:"Opinie ze zdjęciami — zero marketingowych bajek",
        tab_client:"Klient", tab_pro:"Wykonawca", legend:"Klient: zgłoszenie → oferty → czat → rezerwacja • Wykonawca: profil + portfolio → weryfikacja → zlecenia • Dorywcze: koszenie, sprzątanie, pomoc",
        benefits_t:"Jak WorkHub pomaga", benefits_c_t:"Dla klientów", benefits_p_t:"Dla firm i fachowców",
        b_c1:"Oszczędzasz 60–80% czasu — bez obdzwaniania", b_c2:"Realne ETA i widełki cenowe", b_c3:"Escrow: płatność po odbiorze + wsparcie sporów", b_c4:"Komentarze ze zdjęciami → prawdziwy obraz jakości",
        b_p1:"Mniej wydatków na reklamę — leady przychodzą do Ciebie", b_p2:"Dopasowanie po lokalizacji, kategorii i reputacji", b_p3:"Szybkie wypłaty (escrow), kalendarz i automatyczne faktury", b_p4:"Portfolio, opinie i ranking zwiększają zaufanie",
        b_p5:"Dorywcze zlecenia: koszenie, sprzątanie, pomoc domowa",
        find_t:"Znajdź wykonawcę", f_cat:"Kategoria", f_city:"Miasto", f_radius:"Promień (km)", f_rate:"Min. ocena", f_btn:"Szukaj", f_gig:"Tylko dorywcze",
        inv_t:"Dla inwestorów", inv_note:"To DEMO / wersja prototypowa. Ceny i parametry mają charakter informacyjny. Funkcje są rozwijane.", inv_dl:"Pobierz PDF pitch", inv_cta:"Kontakt do założyciela",
        video_t:"Wideo i prezentacje", faq_t:"FAQ", fq1_q:"Czy muszę płacić z góry?", fq1_a:"Nie. Depozyt escrow to blokada środków. Wypłata po odbiorze.", fq2_q:"Co z fałszywymi opiniami?", fq2_a:"Opinie są powiązane z zakończonym zleceniem i mogą zawierać zdjęcia. Zgłoszenia nadużyć weryfikuje moderator.",
        // Client
        c_cat:"Kategorie", back:"Wstecz", next:"Dalej", send:"Wyślij",
        c_items:["Hydraulik","Elektryk","Montaż i naprawy","AGD/RTV","Koszenie trawy","Sprzątanie terenu","Pomoc domowa","Inne / Własne zlecenie"],
        c_det:"Szczegóły zgłoszenia", c_sel:"Wybrana kategoria", c_desc:"Opis usterki / zadania", c_ph:"Zdjęcia", c_add:"+ Dodaj zdjęcia", c_budget:"Budżet (PLN)", c_addr:"Adres (miasto/ulica)",
        c_type_t:"Typ zlecenia", c_type_one:"Jednorazowe", c_type_rec:"Cykliczne",
        c_off:"Oferty", choose:"Wybierz", eta:"ETA", rating:"Ocena",
        c_track:"Śledzenie", c_status:["Wysłane","Przyjęte","W drodze","Zakończone"], c_thanks:"Dziękujemy! Zgłoszenie otrzymane.", c_ok:"Zlecenie przyjęte ✅", c_talk:"Możemy omówić szczegóły albo od razu zarezerwować termin.",
        discuss:"Omów szczegóły", book:"Zarezerwuj termin", sched:"Wybierz termin", confirm:"Potwierdź", done:"Rezerwacja zapisana 🎉", donep:"Potwierdzenie wysłane na e‑mail.", new:"Nowe zgłoszenie",
        me:"Czy dziś 18:00 pasuje?", ok:"Tak, proszę zarezerwować w aplikacji.",
        // Pro
        p_intro:"Rejestracja wykonawcy — krok po kroku",
        p_prof:"Profil i umiejętności", p_name:"Imię i nazwisko", p_cat:"Kategorie", p_tags:"Tagi/Umiejętności", p_exp:"Lata doświadczenia", p_desc:"Opis profilu (linki, certyfikaty)", p_lang:"Języki", p_vat:"Płatnik VAT", p_nip:"NIP (opcjonalnie)",
        p_port:"Portfolio (do 6 zdjęć)", p_addph:"+ Dodaj zdjęcia", p_gig:"Przyjmuję zlecenia dorywcze",
        p_area:"Obszar działania", p_city:"Miasto", p_radius:"Promień (km)",
        p_price:"Cennik", p_hour:"Stawka godzinowa (PLN/h)", p_fixed:"Ceny stałe (opis → cena)", p_examples:"np. Montaż baterii 150 zł; Koszenie trawnika 90 zł/h",
        p_avail:"Dostępność i płatności", p_days:"Dni pracy", p_pay:"Konto do wypłat (IBAN)", p_terms:"Akceptuję regulamin i politykę prywatności", p_submit:"Wyślij profil",
        p_done:"Profil przyjęty do weryfikacji", p_donep:"Wkrótce uruchomimy Twoje zlecenia."
    },
    ru:{nav_app:"Приложение",nav_benefits:"Преимущества",nav_find:"Найти мастера",nav_video:"Видео и презентации",nav_faq:"FAQ",nav_inv:"Для инвесторов",
        demo_banner:"DEMO / прототип — цены и сроки ознакомительные. Функции в разработке.",
        hero_h1:"«Находить мастера становится <span class='accent'>ближе</span> и <span class='accent'>приятнее</span>.»",
        hero_lead:"Надоели обещания и ложные отзывы? В WorkHub <b>комментарии с фото</b> проходят модерацию — их проверяет реальный человек. Ремонт — в удовольствие, потому что <b>ваш мастер всегда под рукой</b> — прямо в телефоне.",
        cta_phrase:"Сегодня — заявка, завтра — готово. Хватит случайных мастеров.",
        h1:"Заявка за 30 сек (описание, фото, бюджет, адрес)", h2:"Оферты с ETA и ценой + чат и бронь", h3:"Оплата после приёмки — эскроу, поддержка споров", h4:"Отзывы с фото — без маркетинговых сказок",
        tab_client:"Клиент", tab_pro:"Исполнитель", legend:"Клиент: заявка → оферты → чат → бронь • Исполнитель: профиль + портфолио → верификация → заказы • Подработка: косить траву, уборка, помощь",
        benefits_t:"Как помогает WorkHub", benefits_c_t:"Для клиентов", benefits_p_t:"Для компаний и мастеров",
        b_c1:"Экономия 60–80% времени — без обзвона", b_c2:"Реальный ETA и ценовые вилки", b_c3:"Эскроу + поддержка споров", b_c4:"Отзывы с фото → реальная картинка качества",
        b_p1:"Меньше расходов на рекламу — лиды приходят сами", b_p2:"Подбор по гео, категории и репутации", b_p3:"Быстрые выплаты (эскроу), календарь и счета", b_p4:"Портфолио, отзывы и рейтинг усиливают доверие",
        b_p5:"Подработки: кошение травы, уборка, помощь по дому",
        find_t:"Найти мастера", f_cat:"Категория", f_city:"Город", f_radius:"Радиус (км)", f_rate:"Мин. рейтинг", f_btn:"Искать", f_gig:"Только подработки",
        inv_t:"Для инвесторов", inv_note:"Это DEMO / прототип. Цены и параметры носят ознакомительный характер. Функции развиваются.", inv_dl:"Скачать pitch PDF", inv_cta:"Связаться с основателем",
        video_t:"Видео и презентации", faq_t:"FAQ", fq1_q:"Плачу ли я заранее?", fq1_a:"Нет. Депозит эскроу — блокировка средств. Выплата после приёмки.", fq2_q:"Что с фейковыми отзывами?", fq2_a:"Отзывы привязаны к завершённым заказам и могут содержать фото. Жалобы проверяет модератор.",
        c_cat:"Категории", back:"Назад", next:"Далее", send:"Отправить",
        c_items:["Сантехника","Электрика","Монтаж и ремонт","Бытовая техника","Кошение травы","Уборка территории","Помощь по дому","Другое / Своя задача"],
        c_det:"Детали заявки", c_sel:"Выбранная категория", c_desc:"Описание задачи/проблемы", c_ph:"Фото", c_add:"+ Добавить фото", c_budget:"Бюджет (PLN)", c_addr:"Адрес (город/улица)",
        c_type_t:"Тип задания", c_type_one:"Разовое", c_type_rec:"Периодическое",
        c_off:"Оферты", choose:"Выбрать", eta:"ETA", rating:"Оценка",
        c_track:"Статусы", c_status:["Отправлено","Принято","В пути","Завершено"], c_thanks:"Спасибо! Заявка получена.", c_ok:"Заказ принят ✅", c_talk:"Можем обсудить детали или сразу забронировать.",
        discuss:"Обсудить детали", book:"Забронировать", sched:"Выберите время", confirm:"Подтвердить", done:"Бронирование сохранено 🎉", donep:"Подтверждение отправлено на e‑mail.", new:"Новая заявка",
        me:"Подойдёт сегодня в 18:00?", ok:"Да, забронируйте, пожалуйста.",
        // Pro
        p_intro:"Регистрация исполнителя — пошагово",
        p_prof:"Профиль и навыки", p_name:"Имя и фамилия", p_cat:"Категории", p_tags:"Теги/Навыки", p_exp:"Годы опыта", p_desc:"Описание профиля (ссылки, сертификаты)", p_lang:"Языки", p_vat:"Плательщик VAT", p_nip:"NIP (опционально)",
        p_port:"Портфолио (до 6 фото)", p_addph:"+ Добавить фото", p_gig:"Беру разовые подработки",
        p_area:"Район работы", p_city:"Город", p_radius:"Радиус (км)",
        p_price:"Прайс", p_hour:"Почасовая (PLN/ч)", p_fixed:"Фиксированные цены (описание → цена)", p_examples:"напр. Установка смесителя 150 zł; Кошение 90 zł/ч",
        p_avail:"Доступность и выплаты", p_days:"Дни работы", p_pay:"Счёт для выплат (IBAN)", p_terms:"Принимаю правила и политику конфиденциальности", p_submit:"Отправить профиль",
        p_done:"Профиль принят на модерацию", p_donep:"Скоро начнут приходить заказы."
    },
    en:{nav_app:"App",nav_benefits:"Benefits",nav_find:"Find a pro",nav_video:"Video & Pitch",nav_faq:"FAQ",nav_inv:"For investors",
        demo_banner:"DEMO / prototype — pricing and timing are indicative. Features in development.",
        hero_h1:"“Finding a pro becomes <span class='accent'>closer</span> and <span class='accent'>nicer</span>.”",
        hero_lead:"Tired of wrong promises and fake reviews? On WorkHub, <b>photo reviews</b> are moderated by a real human. Home repair becomes enjoyable because <b>your pro is always at hand</b> — right on your phone.",
        cta_phrase:"Request today — done tomorrow. No more random pros.",
        h1:"30‑second request (description, photos, budget, address)", h2:"Offers with ETA & price + chat & booking", h3:"Pay after approval (escrow), dispute support", h4:"Photo reviews — no marketing fluff",
        tab_client:"Customer", tab_pro:"Pro", legend:"Customer: request → offers → chat → booking • Pro: profile + portfolio → verification → jobs • Gigs: lawn, cleaning, help",
        benefits_t:"How WorkHub helps", benefits_c_t:"For customers", benefits_p_t:"For companies & pros",
        b_c1:"Save 60–80% time — no cold calling", b_c2:"Real ETA & price ranges", b_c3:"Escrow + dispute support", b_c4:"Photo reviews — a true picture of quality",
        b_p1:"Lower ad spend — leads come to you", b_p2:"Matching by location, category and reputation", b_p3:"Fast payouts (escrow), calendar & invoices", b_p4:"Portfolio, reviews & ranking build trust",
        b_p5:"Side gigs: mowing, yard cleaning, house help",
        find_t:"Find a pro", f_cat:"Category", f_city:"City", f_radius:"Radius (km)", f_rate:"Min. rating", f_btn:"Search", f_gig:"Only gigs",
        inv_t:"For investors", inv_note:"This is a DEMO / prototype. Pricing and parameters are indicative. Features are evolving.", inv_dl:"Download pitch PDF", inv_cta:"Contact founder",
        video_t:"Video & presentations", faq_t:"FAQ", fq1_q:"Do I pay upfront?", fq1_a:"No. Escrow deposit is a hold; payout after approval.", fq2_q:"What about fake reviews?", fq2_a:"Reviews are tied to completed jobs and may include photos. Abuse reports are moderated.",
        c_cat:"Categories", back:"Back", next:"Next", send:"Send",
        c_items:["Plumber","Electrician","Assembly & repairs","Appliances","Lawn mowing","Yard cleaning","House help","Other / Custom job"],
        c_det:"Request details", c_sel:"Selected category", c_desc:"Task / issue description", c_ph:"Photos", c_add:"+ Add photos", c_budget:"Budget (PLN)", c_addr:"Address (city/street)",
        c_type_t:"Job type", c_type_one:"One-off", c_type_rec:"Recurring",
        c_off:"Offers", choose:"Choose", eta:"ETA", rating:"Rating",
        c_track:"Tracking", c_status:["Sent","Accepted","On the way","Done"], c_thanks:"Thanks! Request received.", c_ok:"Job accepted ✅", c_talk:"We can discuss details or book a time.",
        discuss:"Discuss details", book:"Book a time", sched:"Pick a time", confirm:"Confirm", done:"Booking saved 🎉", donep:"Confirmation sent to your email.", new:"New request",
        me:"Does 6pm today work?", ok:"Yes, please book in the app.",
        // Pro
        p_intro:"Pro onboarding — step by step",
        p_prof:"Profile & skills", p_name:"Full name", p_cat:"Categories", p_tags:"Tags/Skills", p_exp:"Years of experience", p_desc:"Profile description (links, certificates)", p_lang:"Languages", p_vat:"VAT payer", p_nip:"NIP (optional)",
        p_port:"Portfolio (up to 6 photos)", p_addph:"+ Add photos", p_gig:"I accept one‑off gigs",
        p_area:"Operating area", p_city:"City", p_radius:"Radius (km)",
        p_price:"Pricing", p_hour:"Hourly rate (PLN/h)", p_fixed:"Fixed prices (item → price)", p_examples:"e.g. Faucet install 150 zł; Lawn 90 zł/h",
        p_avail:"Availability & payouts", p_days:"Working days", p_pay:"Payout account (IBAN)", p_terms:"I accept the Terms & Privacy Policy", p_submit:"Submit profile",
        p_done:"Profile submitted for review", p_donep:"We will enable your jobs soon."
    }
  };
  let lang='pl';
  function applyI18n(){
    const d=t[lang];
    document.querySelectorAll('[data-i18n]').forEach(el=>{ const k=el.getAttribute('data-i18n'); if(d[k]) el.innerHTML=d[k]; });
    renderPhone(d);
  }
  // language buttons
  const langBox = document.createElement('div');
  langBox.className='lang';
  langBox.innerHTML = `<button data-lang="pl" class="active">PL</button><button data-lang="ru">RU</button><button data-lang="en">EN</button>`;
  document.querySelector('.right').prepend(langBox);
  langBox.querySelectorAll('button').forEach(b=> b.addEventListener('click',()=>{
    langBox.querySelectorAll('button').forEach(x=>x.classList.remove('active')); b.classList.add('active'); lang=b.dataset.lang; applyI18n();
  }));

  // Phone flows
  const screen=document.getElementById('screen');
  let role='client';
  const tabs = document.querySelectorAll('.tabs button');
  tabs[0].textContent = t[lang].tab_client; tabs[1].textContent = t[lang].tab_pro;
  tabs.forEach(btn=> btn.addEventListener('click',()=>{
    tabs.forEach(x=>x.classList.remove('active')); btn.classList.add('active'); role = btn.textContent===t[lang].tab_pro ? 'pro':'client'; applyI18n();
  }));

  function renderPhone(d){ if(role==='client') renderClient(d); else renderPro(d); }

  function renderClient(d){
    screen.innerHTML = `
      <div class="view" data-view="c1">
        <h4>${d.c_cat}</h4>
        <div class="list">${d.c_items.map(c=>`<button class="row between item cat"><span>${c}</span><span>→</span></button>`).join('')}</div>
        <div class="bottom row between"><button class="btn tiny ghost" disabled>${d.back}</button><button class="btn tiny" id="c_next1">${d.next}</button></div>
      </div>
      <div class="view hidden" data-view="c2">
        <h4>${d.c_det}</h4>
        <div class="form">
          <label>${d.c_sel}</label><div class="input" id="c_sel">—</div>
          <label>${d.c_type_t}</label>
          <select class="input" id="c_type"><option value="one">${d.c_type_one}</option><option value="rec">${d.c_type_rec}</option></select>
          <label>${d.c_desc}</label><textarea class="input input-area" id="c_desc" placeholder="${d.c_desc}"></textarea>
          <label>${d.c_ph} (0/3)</label><div class="thumbs" id="c_thumbs"></div>
          <input id="c_file" type="file" accept="image/*" multiple hidden/>
          <button class="btn tiny ghost" id="c_add">${d.c_add}</button>
          <label>${d.c_budget}</label><div class="input" contenteditable="true" id="c_budget">150–220</div>
          <label>${d.c_addr}</label><div class="input" contenteditable="true" id="c_addr">${lang==='pl'?'Kraków, ul. Przykładowa 1': lang==='ru'?'Краков, ул. Примерная 1':'Kraków, Example St 1'}</div>
        </div>
        <div class="bottom row between"><button class="btn tiny ghost" id="c_back2">${d.back}</button><button class="btn tiny" id="c_next2">${d.send}</button></div>
      </div>
      <div class="view hidden" data-view="c3">
        <h4>${d.c_off}</h4>
        ${[{n:'TILEMAX',city:'Warszawa',eta:35,p:'od 80 zł/m²',r:'4.92 • 182',photo:true,gig:false},
           {n:'Glazur Pro',city:'Kraków',eta:45,p:'90–110 zł/m²',r:'4.85 • 134',photo:true,gig:false},
           {n:'GardenGo',city:'Kraków',eta:30,p:'70–100 zł/h',r:'4.78 • 64',photo:true,gig:true},
           {n:'CleanYard',city:'Warszawa',eta:50,p:'60–90 zł/h',r:'4.72 • 51',photo:true,gig:true}].map(o=>`
        <div class="card">
          <div class="row between center"><strong>${o.n} • ${o.city}</strong><span>${d.eta} ${o.eta} min</span></div>
          <div class="muted">${d.rating} ${o.r} ${o.photo?'• Foto ✓':''} ${o.gig?'• '+(lang==='pl'?'Dorywczo ✓':lang==='ru'?'Подработка ✓':'Gig ✓'):''}</div>
          <div class="row between center"><span class="price">${o.p}</span><button class="btn tiny choose" data-pro="${o.n}">${d.choose}</button></div>
        </div>`).join('')}
        <div class="bottom row between"><button class="btn tiny ghost" id="c_back3">${d.back}</button><button class="btn tiny" id="c_next3">${d.next}</button></div>
      </div>
      <div class="view hidden" data-view="c4">
        <h4>${d.c_track}</h4>
        <div class="timeline"><div class="dot done"></div><span>${d.c_status[0]}</span><div class="dot active"></div><span>${d.c_status[1]}</span><div class="dot"></div><span>${d.c_status[2]}</span><div class="dot"></div><span>${d.c_status[3]}</span></div>
        <div class="chat" id="c_chat"><div class="bubble you">${d.c_thanks}</div></div>
        <div class="bottom col"><button class="btn tiny" id="c_discuss">${d.discuss}</button><button class="btn tiny primary" id="c_book">${d.book}</button><button class="btn tiny ghost" id="c_back4">${d.back}</button></div>
      </div>
      <div class="view hidden" data-view="c5">
        <h4>${d.sched}</h4>
        <div class="slots" id="c_slots"></div>
        <div class="bottom row between"><button class="btn tiny ghost" id="c_back5">${d.back}</button><button class="btn tiny" id="c_confirm">${d.confirm}</button></div>
      </div>
      <div class="view hidden" data-view="c6">
        <h4>${d.done}</h4><p class="muted small">${d.donep}</p>
        <div class="bottom"><button class="btn tiny" id="c_restart">${d.new}</button></div>
      </div>`;

    let sel=null, photos=[], pro=null, slot=null;
    function show(k){document.querySelectorAll('.view').forEach(v=>v.classList.add('hidden'));document.querySelector(`.view[data-view="${k}"]`).classList.remove('hidden');}
    show('c1');
    document.querySelectorAll('.cat').forEach(b=> b.addEventListener('click',()=>{ sel=b.querySelector('span').textContent; document.getElementById('c_sel').textContent=sel; }));
    document.getElementById('c_next1').onclick=()=>{ if(!sel){alert(d.c_cat);return;} show('c2'); };
    document.getElementById('c_back2').onclick=()=> show('c1');
    const f=document.getElementById('c_file'), th=document.getElementById('c_thumbs');
    document.getElementById('c_add').onclick=()=> f.click();
    f.addEventListener('change',()=>{ Array.from(f.files||[]).slice(0,3-photos.length).forEach(fi=>photos.push(URL.createObjectURL(fi))); th.innerHTML=''; photos.forEach(src=>{const im=new Image(); im.src=src; th.appendChild(im);}); });
    document.getElementById('c_next2').onclick=()=> show('c3');
    document.getElementById('c_back3').onclick=()=> show('c2');
    document.querySelectorAll('.choose').forEach(b=> b.addEventListener('click',()=>{ pro=b.dataset.pro; show('c4'); masterReply(); }));
    document.getElementById('c_next3').onclick=()=>{ if(!pro){alert(d.c_off);return;} show('c4'); masterReply(); };
    const chat=document.getElementById('c_chat');
    function push(w,t){const div=document.createElement('div'); div.className='bubble '+(w==='me'?'me':'you'); div.textContent=t; chat.appendChild(div); chat.scrollTop=chat.scrollHeight;}
    function masterReply(){ chat.innerHTML = `<div class="bubble you">${d.c_thanks}</div>`; setTimeout(()=>push('you',`${pro||'Pro'}: ${d.c_ok}`),800); setTimeout(()=>push('you',d.c_talk),1500); }
    document.getElementById('c_discuss').onclick=()=>{ push('me', d.me); setTimeout(()=>push('you', d.ok), 900); };
    document.getElementById('c_book').onclick=()=> show('c5');
    document.getElementById('c_back4').onclick=()=> show('c3');
    const slots=document.getElementById('c_slots'); const now=new Date();
    for(let d0=0; d0<3; d0++){ const day=new Date(now.getFullYear(),now.getMonth(),now.getDate()+d0); ['12:00','14:30','18:00'].forEach(h=>{
      const b=document.createElement('button'); b.className='btn tiny ghost'; b.textContent = `${day.toLocaleDateString(lang==='ru'?'ru-RU':lang==='en'?'en-GB':'pl-PL')} • ${h}`;
      b.onclick=()=>{ Array.from(slots.querySelectorAll('.btn')).forEach(x=>x.classList.remove('primary')); b.classList.add('primary'); slot=b.textContent; }; slots.appendChild(b);
    }); }
    document.getElementById('c_back5').onclick=()=> show('c4');
    document.getElementById('c_confirm').onclick=async ()=>{
      const jobType = document.getElementById('c_type').value === 'rec' ? (d.c_type_rec) : (d.c_type_one);
      await emailSend({role:'client', jobType, category: sel, desc: document.getElementById('c_desc').value, budget: document.getElementById('c_budget').textContent, addr: document.getElementById('c_addr').textContent, slot, pro});
      show('c6');
    };
    document.getElementById('c_restart').onclick=()=> renderClient(d);
  }

  function renderPro(d){
    screen.innerHTML = `
      <div class="view" data-view="p1">
        <h4>${d.p_intro}</h4>
        <div class="bottom"><button class="btn tiny primary" id="p_start">${d.tab_pro||'Start'}</button></div>
      </div>
      <div class="view hidden" data-view="p2">
        <h4>${d.p_prof}</h4>
        <div class="form">
          <label>${d.p_name}</label><div class="input" id="p_name" contenteditable="true">${lang==='ru'?'Иван Иванов':(lang==='en'?'John Smith':'Jan Kowalski')}</div>
          <label>${d.p_cat}</label><div class="input" id="p_cat" contenteditable="true">${lang==='ru'?'Плитка, Косение травы':(lang==='en'?'Tiling, Lawn mowing':'Glazurnik, Koszenie trawy')}</div>
          <label>${d.p_tags}</label><div class="input" id="p_tags" contenteditable="true">${lang==='ru'?'Плитка, затирка, бензокосилка':(lang==='en'?'Tiles, grout, petrol mower':'Płytki, fugowanie, kosiarka spalinowa')}</div>
          <label>${d.p_exp}</label><div class="input" id="p_exp" contenteditable="true">3</div>
          <label>${d.p_desc}</label><textarea class="input input-area" id="p_desc" placeholder="${d.p_desc}"></textarea>
          <label>${d.p_lang}</label><div class="input" id="p_lang" contenteditable="true">${lang==='ru'?'RU, PL':(lang==='en'?'EN, PL':'PL, RU')}</div>
          <label>${d.p_vat}</label><div class="input" id="p_vat" contenteditable="true">${lang==='ru'?'Да':(lang==='en'?'Yes':'Tak')}</div>
          <label>${d.p_nip}</label><div class="input" id="p_nip" contenteditable="true"></div>
          <label>${d.p_port} (0/6)</label><div class="thumbs" id="p_thumbs"></div>
          <input id="p_file" type="file" accept="image/*" multiple hidden/>
          <button class="btn tiny ghost" id="p_add">${d.p_addph}</button>
          <label><input type="checkbox" id="p_gig"/> ${d.p_gig}</label>
        </div>
        <div class="bottom row between"><button class="btn tiny ghost" id="p_back2">${d.back}</button><button class="btn tiny" id="p_next2">${d.next}</button></div>
      </div>
      <div class="view hidden" data-view="p3">
        <h4>${d.p_area}</h4>
        <div class="form"><label>${d.p_city}</label><div class="input" id="p_city" contenteditable="true">${lang==='ru'?'Краков':(lang==='en'?'Krakow':'Kraków')}</div><label>${d.p_radius}</label><div class="input" id="p_radius" contenteditable="true">25</div></div>
        <div class="bottom row between"><button class="btn tiny ghost" id="p_back3">${d.back}</button><button class="btn tiny" id="p_next3">${d.next}</button></div>
      </div>
      <div class="view hidden" data-view="p4">
        <h4>${d.p_price}</h4>
        <div class="form"><label>${d.p_hour}</label><div class="input" id="p_hour" contenteditable="true">60</div><label>${d.p_fixed}</label><div class="input" id="p_fixed" contenteditable="true">${d.p_examples}</div></div>
        <div class="bottom row between"><button class="btn tiny ghost" id="p_back4">${d.back}</button><button class="btn tiny" id="p_next4">${d.next}</button></div>
      </div>
      <div class="view hidden" data-view="p5">
        <h4>${d.p_avail}</h4>
        <div class="form"><label>${d.p_days}</label><div class="input" id="p_days" contenteditable="true">${lang==='ru'?'Пн–Пт':(lang==='en'?'Mon–Fri':'Pn–Pt')}</div><label>${d.p_pay}</label><div class="input" id="p_iban" contenteditable="true">PL00 0000 0000 0000</div><label>${d.p_terms}</label><div><input type="checkbox" id="p_terms"/></div></div>
        <div class="bottom row between"><button class="btn tiny ghost" id="p_back5">${d.back}</button><button class="btn tiny" id="p_submit">${d.p_submit}</button></div>
      </div>
      <div class="view hidden" data-view="p6">
        <h4>${d.p_done}</h4><p class="muted small">${d.p_donep}</p>
        <div class="bottom"><button class="btn tiny" id="p_new">${d.tab_pro||'Start'}</button></div>
      </div>`;

    function show(k){document.querySelectorAll('.view').forEach(v=>v.classList.add('hidden'));document.querySelector(`.view[data-view="${k}"]`).classList.remove('hidden');}
    show('p1');
    document.getElementById('p_start').onclick=()=> show('p2');
    document.getElementById('p_back2').onclick=()=> show('p1');
    let p_photos=[]; const pf=document.getElementById('p_file'), th=document.getElementById('p_thumbs');
    document.getElementById('p_add').onclick=()=> pf.click();
    pf.addEventListener('change',()=>{ Array.from(pf.files||[]).slice(0,6-p_photos.length).forEach(fi=> p_photos.push(URL.createObjectURL(fi))); th.innerHTML=''; p_photos.forEach(src=>{const im=new Image(); im.src=src; th.appendChild(im);}); });
    document.getElementById('p_next2').onclick=()=> show('p3');
    document.getElementById('p_back3').onclick=()=> show('p2');
    document.getElementById('p_next3').onclick=()=> show('p4');
    document.getElementById('p_back4').onclick=()=> show('p3');
    document.getElementById('p_next4').onclick=()=> show('p5');
    document.getElementById('p_back5').onclick=()=> show('p4');
    document.getElementById('p_submit').onclick=async ()=>{
      if(!document.getElementById('p_terms').checked){ alert(lang==='ru'?'Примите правила':(lang==='en'?'Accept the terms':'Zaakceptuj regulamin.')); return; }
      await emailSend({
        role:'pro', gig: document.getElementById('p_gig').checked ? 'yes':'no',
        name: document.getElementById('p_name').textContent,
        cat: document.getElementById('p_cat').textContent,
        tags: document.getElementById('p_tags').textContent,
        exp: document.getElementById('p_exp').textContent,
        city: document.getElementById('p_city').textContent,
        radius: document.getElementById('p_radius').textContent,
        hour: document.getElementById('p_hour').textContent,
        fixed: document.getElementById('p_fixed').textContent
      });
      show('p6');
    };
    document.getElementById('p_new').onclick=()=> show('p2');
  }

  // Find a pro dataset + search
  const pros = [
    {name:'TILEMAX', cat:'Glazurnik', city:'Warszawa', rating:4.92, price:'od 80 zł/m²', img:'assets/port_1.jpg', tags:['łazienki','kuchnie','fugi'], photo:true, gig:false},
    {name:'Glazur Pro', cat:'Glazurnik', city:'Kraków', rating:4.85, price:'90–110 zł/m²', img:'assets/port_6.jpg', tags:['gres','mozaika','docinki'], photo:true, gig:false},
    {name:'HydroFix', cat:'Hydraulik', city:'Warszawa', rating:4.88, price:'149–199 zł', img:'assets/port_2.jpg', tags:['baterie','syfony','odpływy'], photo:true, gig:false},
    {name:'DripFix', cat:'Hydraulik', city:'Kraków', rating:4.80, price:'149–189 zł', img:'assets/port_2.jpg', tags:['uszczelnienia','odpływy','awarie'], photo:true, gig:false},
    {name:'WattPro', cat:'Elektryk', city:'Gdańsk', rating:4.74, price:'90–150 zł', img:'assets/port_3.jpg', tags:['gniazdka','włączniki','lampy'], photo:false, gig:false},
    {name:'VoltMax', cat:'Elektryk', city:'Wrocław', rating:4.82, price:'100–160 zł', img:'assets/port_3.jpg', tags:['oświetlenie','bezpieczniki','pomiary'], photo:true, gig:false},
    {name:'MontujTo', cat:'Montaż', city:'Wrocław', rating:4.66, price:'120–220 zł', img:'assets/port_4.jpg', tags:['meble','AGD','TV'], photo:false, gig:false},
    {name:'AGD-Serwis', cat:'AGD/RTV', city:'Poznań', rating:4.81, price:'od 120 zł', img:'assets/port_5.jpg', tags:['pralki','zmywarki','piekarniki'], photo:true, gig:false},
    {name:'GardenGo', cat:'Koszenie trawy', city:'Kraków', rating:4.78, price:'70–100 zł/h', img:'assets/port_7.jpg', tags:['kosiarka','krawędzie','wywóz'], photo:true, gig:true},
    {name:'CleanYard', cat:'Sprzątanie terenu', city:'Warszawa', rating:4.72, price:'60–90 zł/h', img:'assets/port_8.jpg', tags:['liście','śmieci','odśnieżanie'], photo:true, gig:true},
    {name:'HomeHelp', cat:'Pomoc domowa', city:'Gdańsk', rating:4.76, price:'50–80 zł/h', img:'assets/port_9.jpg', tags:['sprzątanie','prasowanie','okna'], photo:true, gig:true}
  ];
  function renderCards(list){
    const wrap=document.getElementById('cards');
    if (!wrap) return;
    wrap.innerHTML='';
    list.forEach(p=>{
      const el=document.createElement('div');
      el.className='cardPro';
      const mail='mailto:'+(cfg.contactEmail||'hello@example.com')+`?subject=WorkHub: kontakt do ${encodeURIComponent(p.name)}&body=Proszę o kontakt w sprawie: ${encodeURIComponent(p.cat)} (${encodeURIComponent(p.city)})`;
      el.innerHTML = `
        <img src="${p.img}" alt="${p.name}"/>
        <div class="body">
          <div class="row between center"><strong>${p.name}</strong><span>★ ${p.rating.toFixed(2)}</span></div>
          <div class="muted">${p.cat} • ${p.city} ${p.photo?'<span class="badge">Foto recenzje ✓</span>':''} ${p.gig?'<span class="badge">Dorywczo ✓</span>':''}</div>
          <div class="row gap-12" style="margin:8px 0">${p.tags.slice(0,3).map(t=>`<span class="badge">${t}</span>`).join('')}</div>
          <div class="brev">„Szybko i dokładnie. Zdjęcia przed/po w profilu.”</div>
          <div class="row between center" style="margin-top:6px"><span class="price">${p.price}</span><a class="btn tiny" href="${mail}">Kontakt</a></div>
        </div>`;
      wrap.appendChild(el);
    });
  }
  renderCards(pros);
  // simple search UI if exists
  const fBtn = document.getElementById('fSearch');
  if (fBtn){
    fBtn.onclick=()=>{
      const cat=document.getElementById('fCat').value;
      const city=document.getElementById('fCity').value;
      const rate=parseFloat(document.getElementById('fRate').value||'0');
      const onlyGig=document.getElementById('fGig').checked;
      const res=pros.filter(p=> p.cat===cat && p.city===city && p.rating>=rate && (!onlyGig || p.gig));
      renderCards(res);
    };
  }

  // i18n apply on load
  applyI18n();
}
boot();
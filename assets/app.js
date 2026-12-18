(function(){
  var KEY='dogear-lang';
  function apply(lang){
    document.documentElement.lang = lang==='vi' ? 'vi' : 'en';
    document.querySelectorAll('[data-lang]').forEach(function(el){
      el.hidden = el.getAttribute('data-lang') !== lang;
    });
    document.querySelectorAll('.langtoggle button').forEach(function(b){
      b.setAttribute('aria-pressed', b.getAttribute('data-set-lang')===lang ? 'true':'false');
    });
    try{localStorage.setItem(KEY,lang);}catch(e){}
  }
  var saved='en';
  try{saved=localStorage.getItem(KEY)||'en';}catch(e){}
  if(saved!=='vi') saved='en';
  apply(saved);
  document.querySelectorAll('.langtoggle button').forEach(function(b){
    b.addEventListener('click',function(){apply(b.getAttribute('data-set-lang'));});
  });
  var menu=document.querySelector('.menu-btn'), nav=document.querySelector('nav.main');
  if(menu&&nav){menu.addEventListener('click',function(){
    var open=nav.classList.toggle('open');
    menu.setAttribute('aria-expanded',open?'true':'false');
    menu.textContent=open?'\u2715':'\u2630';
  });}
  document.querySelectorAll('[data-copy]').forEach(function(btn){
    btn.addEventListener('click',function(){
      var text=btn.getAttribute('data-copy');
      function done(){
        btn.querySelectorAll('[data-lang]').forEach(function(s){s.dataset.orig=s.textContent;});
        var en=btn.querySelector('[data-lang="en"]'), vi=btn.querySelector('[data-lang="vi"]');
        if(en)en.textContent='Copied'; if(vi)vi.textContent='Đã sao chép';
        setTimeout(function(){if(en)en.textContent=en.dataset.orig;if(vi)vi.textContent=vi.dataset.orig;},1800);
      }
      if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(text).then(done).catch(done);}
      else{var ta=document.createElement('textarea');ta.value=text;document.body.appendChild(ta);ta.select();try{document.execCommand('copy');}catch(e){}ta.remove();done();}
    });
  });
  // Blog filter + search
  var cards=document.querySelectorAll('[data-category]');
  var filterBtns=document.querySelectorAll('[data-filter]');
  var search=document.querySelector('[data-blog-search]');
  if(cards.length){
    var active='all';
    function run(){
      var q=search?search.value.trim().toLowerCase():'';
      var shown=0;
      cards.forEach(function(c){
        var okCat=active==='all'||c.getAttribute('data-category')===active;
        var okQ=!q||(c.getAttribute('data-search')||'').toLowerCase().indexOf(q)>-1;
        c.hidden=!(okCat&&okQ); if(!c.hidden)shown++;
      });
      var empty=document.querySelector('[data-blog-empty]');
      if(empty)empty.hidden=shown>0;
    }
    filterBtns.forEach(function(b){b.addEventListener('click',function(){
      active=b.getAttribute('data-filter');
      filterBtns.forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false');});
      run();
    });});
    if(search)search.addEventListener('input',run);
  }
})();
// Compare database filters (desktop table + mobile cards share data-device)
(function(){
  var boxes=document.querySelectorAll('[data-compare-filter]');
  var rows=document.querySelectorAll('[data-device]');
  if(!boxes.length||!rows.length)return;
  var groupSel=document.querySelector('[data-compare-group]');
  var search=document.querySelector('[data-compare-search]');
  var total={};rows.forEach(function(r){total[r.getAttribute('data-device')]=1;});
  var totalN=Object.keys(total).length;
  function run(){
    var want={};boxes.forEach(function(b){want[b.getAttribute('data-compare-filter')]=b.checked;});
    var group=groupSel?groupSel.value:'all';
    var q=search?search.value.trim().toLowerCase():'';
    var shownSlugs={};
    rows.forEach(function(r){
      var ok=true;
      if(group!=='all'&&r.getAttribute('data-group')!==group)ok=false;
      ['frontlight','open','colour','android','viet'].forEach(function(k){
        if(want[k]&&r.getAttribute('data-'+k)!=='1')ok=false;
      });
      if(want.budget100&&parseFloat(r.getAttribute('data-price'))>=100)ok=false;
      if(want.budget200&&parseFloat(r.getAttribute('data-price'))>=200)ok=false;
      if(q&&(r.getAttribute('data-name')||'').indexOf(q)===-1)ok=false;
      r.hidden=!ok;
      if(ok)shownSlugs[r.getAttribute('data-device')]=1;
      else{
        var d=document.getElementById('more-'+r.getAttribute('data-device'));
        if(d)d.hidden=true;
        var m=document.getElementById('m-more-'+r.getAttribute('data-device'));
        if(m)m.hidden=true;
      }
    });
    var shown=Object.keys(shownSlugs).length;
    var c=document.querySelector('[data-compare-count]');
    if(c){c.setAttribute('data-count-n',shown+' / '+totalN);
      var l=document.documentElement.lang==='vi';
      c.textContent=(l?c.getAttribute('data-count-vi'):c.getAttribute('data-count-en')).replace('{n}',shown+' / '+totalN);}
    var e=document.querySelector('[data-compare-empty]');
    if(e)e.hidden=shown>0;
  }
  boxes.forEach(function(b){b.addEventListener('change',run);});
  if(groupSel)groupSel.addEventListener('change',run);
  if(search)search.addEventListener('input',run);
  run();
})();
// v3: bilingual <option> labels, compare count language, more-specs rows
(function(){
  function lang(){return document.documentElement.lang==='vi'?'vi':'en';}
  function applyOptions(){
    var l=lang();
    document.querySelectorAll('option[data-en]').forEach(function(o){
      o.textContent = l==='vi' ? o.getAttribute('data-vi') : o.getAttribute('data-en');
    });
    document.querySelectorAll('[data-count-en]').forEach(function(el){
      var n=el.getAttribute('data-count-n')||'';
      el.textContent = (l==='vi'?el.getAttribute('data-count-vi'):el.getAttribute('data-count-en')).replace('{n}',n);
    });
    document.querySelectorAll('.more-btn').forEach(function(b){
      var open=b.getAttribute('aria-expanded')==='true';
      b.textContent = open ? (l==='vi'?'Thu gọn':'Less specs') : (l==='vi'?'Thông số thêm':'More specs');
    });
  }
  document.querySelectorAll('.langtoggle button').forEach(function(b){
    b.addEventListener('click',function(){setTimeout(applyOptions,0);});
  });
  applyOptions();
  document.querySelectorAll('.more-btn').forEach(function(b){
    b.addEventListener('click',function(){
      var row=document.getElementById(b.getAttribute('data-target'));
      if(!row)return;
      var open=row.hidden;
      row.hidden=!open;
      b.setAttribute('aria-expanded',open?'true':'false');
      applyOptions();
    });
  });
  // keep more-rows in sync with compare filtering: hide detail row when its device row hides
  var rows=document.querySelectorAll('[data-device]');
  if(rows.length && window.MutationObserver){
    var obs=new MutationObserver(function(){
      rows.forEach(function(r){
        var d=document.getElementById('more-'+r.getAttribute('data-device'));
        if(d && r.hidden) d.hidden=true;
      });
    });
    rows.forEach(function(r){obs.observe(r,{attributes:true,attributeFilter:['hidden']});});
  }
})();
// v4: build Deals mobile cards from the desktop table (single affiliate link in DOM)
(function(){
  var rows=document.querySelectorAll('tr[data-deal]');
  if(!rows.length)return;
  var containers=document.querySelectorAll('[data-deals-cards]');
  // group rows by their section table order: containers appear in same order as tables
  var tables=document.querySelectorAll('.table-scroll.only-desktop table');
  function bi(en,vi){return '<span data-lang="en">'+en+'</span><span data-lang="vi">'+vi+'</span>';}
  function esc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;');}
  tables.forEach(function(table,i){
    var box=containers[i]; if(!box)return;
    table.querySelectorAll('tr[data-deal]').forEach(function(r){
      var d=r.dataset;
      var card=document.createElement('article'); card.className='dev-card';
      card.innerHTML='<div class="dev-card-head"><img src="'+d.img+'" alt="'+esc(d.name)+'" loading="lazy" class="cut"><div>'
        +'<h3>'+esc(d.name)+'</h3>'
        +'<p class="price">'+esc(d.price)+' <span class="per">· '+esc(d.retailer)+'</span></p>'
        +'<p class="meta">'+bi('checked 18 Dec 2026','kiểm tra 18/12/2026')+' · '+bi(esc(d.availEn),esc(d.availVi))+'</p>'
        +'</div></div>'
        +'<p class="small">'+bi(esc(d.noteEn),esc(d.noteVi))+'</p>'
        +'<p class="dev-cta"><a class="btn small-btn" href="'+d.checkUrl+'" rel="'+d.rel+'">'+bi('Check price','Kiểm tra giá')+'</a></p>';
      box.appendChild(card);
    });
  });
  var lang=document.documentElement.lang==='vi'?'vi':'en';
  document.querySelectorAll('[data-deals-cards] [data-lang]').forEach(function(el){
    el.hidden=el.getAttribute('data-lang')!==lang;
  });
})();

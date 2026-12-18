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
// Compare database filters
(function(){
  var boxes=document.querySelectorAll('[data-compare-filter]');
  var rows=document.querySelectorAll('[data-device]');
  if(!boxes.length||!rows.length)return;
  var groupSel=document.querySelector('[data-compare-group]');
  function run(){
    var want={};boxes.forEach(function(b){want[b.getAttribute('data-compare-filter')]=b.checked;});
    var group=groupSel?groupSel.value:'all';
    var shown=0;
    rows.forEach(function(r){
      var ok=true;
      if(group!=='all'&&r.getAttribute('data-group')!==group)ok=false;
      ['frontlight','open','colour','android','viet'].forEach(function(k){
        if(want[k]&&r.getAttribute('data-'+k)!=='1')ok=false;
      });
      if(want.budget100&&parseFloat(r.getAttribute('data-price'))>=100)ok=false;
      if(want.budget200&&parseFloat(r.getAttribute('data-price'))>=200)ok=false;
      r.hidden=!ok;if(ok)shown++;
    });
    var c=document.querySelector('[data-compare-count]');
    if(c)c.textContent=shown+' / '+rows.length;
    var e=document.querySelector('[data-compare-empty]');
    if(e)e.hidden=shown>0;
  }
  boxes.forEach(function(b){b.addEventListener('change',run);});
  if(groupSel)groupSel.addEventListener('change',run);
  run();
})();

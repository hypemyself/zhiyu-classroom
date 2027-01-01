(() => {
  const readLocal = key => localStorage.getItem('zhiyu.campus.learning' + key);
  const home = document.getElementById('app');
  const status = document.getElementById('start-status');
  const retry = document.getElementById('start-retry');
  const catalog = document.getElementById('start-catalog');
  const themeButton = document.querySelector('[data-act="theme"]');
  const actions = new AbortController();
  const options = {signal:actions.signal};
  const titles = {books:'课程目录',book:'课程目录',read:'课程讲解',practice:'高数题库',words:'背词中心',exam:'四六级训练',history:'学习中心',guide:'知识速查',about:'学习指南'};
  let loading, script, pendingAction;

  function useTheme(dark) {
    document.documentElement.classList.toggle('night',dark);
    themeButton.querySelector('span').textContent=dark?'☀':'☾';
  }

  function useLayout(list) {
    home.querySelector('.areas')?.classList.toggle('linear',list);
    for(const button of home.querySelectorAll('.switch button')) {
      button.classList.toggle('picked',button.dataset.act===(list?'list':'grid'));
    }
  }

  document.getElementById('start-date').textContent=new Intl.DateTimeFormat('zh-CN',{
    month:'long',day:'numeric',weekday:'long'
  }).format(new Date());
  try {
    useTheme(readLocal('.dark')==='true');
    useLayout(readLocal('.layout')==='list');
    const saved=JSON.parse(readLocal('')||'null');
    const recent=Object.values(saved?.seen||{}).filter(item=>
      typeof item?.key==='string'&&/^[a-z0-9_.%/-]+$/i.test(item.key)
    ).sort((a,b)=>b.time-a.time)[0];
    if(recent){
      const resume=document.getElementById('start-resume');
      resume.href='#/read/'+recent.key;
      resume.hidden=false;
    }
  } catch {}

  function showStatus(title, error=false) {
    const [page,subject='']=location.hash.slice(2).split('/');
    status.hidden=false;
    catalog.hidden=page!=='books';
    if(!catalog.hidden){
      const category=Array.from(catalog.querySelectorAll('[data-course-tab]')).some(tab=>tab.dataset.courseTab===subject)?subject:'';
      for(const tab of catalog.querySelectorAll('[data-course-tab]')){
        tab.classList.toggle('on',tab.dataset.courseTab===category);
      }
      for(const book of catalog.querySelectorAll('[data-course-subject]')){
        book.hidden=Boolean(category&&book.dataset.courseSubject!==category);
      }
    }
    status.querySelector('h1').textContent=title;
    status.querySelector('p').textContent=error?'课程资料暂时没有加载成功。可以重试，或返回首页。':'正在读取课程资料…';
    retry.hidden=!error;
  }

  function start(label) {
    if (loading) {
      home.hidden=true;
      showStatus(label);
      return;
    }
    home.hidden=true;
    showStatus(label);
    // Start transferring content and scripts together.
    window.zhiyuBootData=fetch('__DATA_URL__')
      .then(response=>{if(!response.ok)throw Error('课程数据 '+response.status);return response.json()});
    window.zhiyuBootData.catch(()=>{});
    loading=window.zhiyuStartApp?Promise.resolve():new Promise((resolve,reject)=>{
      script=document.createElement('script');
      script.src='__SCRIPT_URL__';
      script.onload=()=>window.zhiyuStartApp?resolve():reject(Error('学习工具没有加载成功'));
      script.onerror=()=>reject(Error('学习工具没有加载成功'));
      document.head.append(script);
    });
    Promise.all([loading,window.zhiyuBootData]).then(async()=>{
      const focusHref=catalog.contains(document.activeElement)?document.activeElement.getAttribute('href'):null;
      home.hidden=false;
      await window.zhiyuStartApp();
      actions.abort();
      status.hidden=true;
      if(focusHref){
        Array.from(home.querySelectorAll('a')).find(link=>link.getAttribute('href')===focusHref)?.focus({preventScroll:true});
      }
      if(pendingAction==='search') document.querySelector('[data-act="search"]').click();
    }).catch(error=>{
      console.error(error);
      loading=null;
      if(!window.zhiyuStartApp)script?.remove();
      if(location.hash.slice(2)||pendingAction){
        home.hidden=true;
        showStatus(label,true);
      }
    });
  }

  function followHash() {
    const page=location.hash.slice(2).split('/')[0];
    if(page)start(titles[page]||'打开学习内容');
    else {status.hidden=true;home.hidden=false;}
  }
  function search() {
    pendingAction='search';
    start('搜索课程与知识点');
  }
  document.addEventListener('click',event=>{
    const button=event.target.closest('button');
    if(!button)return;
    const action=button.dataset.act;
    if(action==='search'){event.stopImmediatePropagation();search();}
    if(action==='theme'&&themeButton.querySelector('span')){
      event.stopImmediatePropagation();
      const dark=!document.documentElement.classList.contains('night');
      useTheme(dark);
      try{localStorage.setItem('zhiyu.campus.learning.dark',String(dark));}catch{}
    }
    if(action==='grid'||action==='list'){
      event.stopImmediatePropagation();
      useLayout(action==='list');
      try{localStorage.setItem('zhiyu.campus.learning.layout',action);}catch{}
    }
  },{...options,capture:true});
  document.addEventListener('keydown',event=>{
    if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='k'){
      event.preventDefault();
      event.stopImmediatePropagation();
      search();
    }
  },{...options,capture:true});
  retry.addEventListener('click',()=>start(status.querySelector('h1').textContent),options);
  window.addEventListener('hashchange',followHash,options);
  followHash();
})();

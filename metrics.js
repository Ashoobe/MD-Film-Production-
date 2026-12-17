(() => {
  const id = 'G-CL48M4MNK7', key = 'marcdee.analytics.v1';
  const button = document.getElementById('md-preferences');
  const panel = document.createElement('aside');
  panel.id = 'md-choice';
  panel.setAttribute('aria-label','Analytics preferences');
  panel.hidden = true;
  panel.innerHTML = `<strong>Help Marc understand his audience</strong>
    <p>Allow Google Analytics cookies to measure visits, music plays, downloads and enquiries? You can change your choice in the footer.</p>
    <div><button type="button" data-value="no">Decline</button><button type="button" data-value="yes">Allow analytics</button></div>`;
  const style = document.createElement('style');
  style.textContent = `
    #md-preferences{background:none;color:inherit;border:0;padding:8px 0;font:inherit;text-decoration:underline;text-underline-offset:4px;cursor:pointer}
    .credits{flex-wrap:wrap}
    #md-choice[hidden]{display:none}
    #md-choice{position:fixed;z-index:9;bottom:16px;left:16px;width:min(380px,100vw - 32px);max-height:85dvh;overflow:auto;background:#121227;color:#fff;border:1px solid #ffffff42;box-shadow:0 8px 36px #0007;border-radius:18px;padding:18px;font:500 15px/1.4 "Space Grotesk",sans-serif;text-align:left}
    #md-choice strong{font-size:16px}#md-choice p{margin:7px 0 14px;color:#d9daee;font:inherit}
    #md-choice div{display:flex;gap:10px}
    #md-choice button{flex:1;border:1px solid #67f4ff;border-radius:24px;color:#67f4ff;background:transparent;min-height:42px;padding:6px;font:700 14px/1.2 "Space Grotesk",sans-serif;cursor:pointer}
    #md-choice button:hover,#md-choice button:focus-visible{background:#67f4ff;color:#09091b}
    @media(max-width:850px){body:has(#deck:not([hidden])) #md-choice{top:12px;bottom:auto}}
  `;
  document.head.append(style);
  document.body.append(panel);
  let active=false, returnFocus=false;
  function read(){try{return localStorage.getItem(key)}catch{return null}}
  function tag(){window.dataLayer.push(arguments)}
  function enable(){
    if(active)return;
    active=true;
    window['ga-disable-'+id]=false;
    window.dataLayer=window.dataLayer||[];
    tag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    tag('js',new Date());
    let ref='';
    try{ref=new URL(document.referrer).origin}catch{}
    tag('config',id,{page_location:location.origin+location.pathname,page_referrer:ref,
      allow_google_signals:false,allow_ad_personalization_signals:false,cookie_domain:'marcdee.com',cookie_expires:15552000});
    const script=document.createElement('script');
    script.async=true;
    script.src='https://www.googletagmanager.com/gtag/js?id='+id;
    document.head.append(script);
  }
  function apply(value){
    panel.hidden=true;
    if(value==='yes'){enable();return}
    active=false;
    window['ga-disable-'+id]=true;
    for(const cookie of ['_ga','_ga_'+id.slice(2)]){
      for(const domain of ['','; Domain=marcdee.com']){
        document.cookie=cookie+'=; Max-Age=0; Path=/'+domain;
      }
    }
  }
  button.onclick=()=>{
    panel.hidden=false;returnFocus=true;
    panel.querySelector('button').focus();
  };
  panel.onclick=e=>{
    const value=e.target.dataset.value;
    if(!value)return;
    try{localStorage.setItem(key,value)}catch{}
    apply(value);
    if(returnFocus)button.focus();
  };
  window.addEventListener('storage',e=>{if(e.key===key||e.key===null)apply(read())});
  window.addEventListener('pageshow',e=>{if(e.persisted)apply(read())});
  const choice=read();
  if(choice)apply(choice);else panel.hidden=false;
  function count(name,params={}){if(active)tag('event',name,params)}
  for(const name of ['music_play','booking_request','contact_request']){
    document.addEventListener('md:'+name,()=>count(name));
  }
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href]');
    if(!a)return;
    if(a.hasAttribute('download'))count('press_download',{file_type:a.pathname.endsWith('.pdf')?'pdf':'zip'});
    else if(['open.spotify.com','music.apple.com','audiomack.com','soundcloud.com','www.deezer.com','youtu.be','www.youtube.com'].includes(a.hostname))count('music_click',{platform:a.hostname});
  });
})();

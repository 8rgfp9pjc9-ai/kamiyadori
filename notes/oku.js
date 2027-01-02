// 奥行きの絵（椿と夜の人形工房）。カーソルや指の動きで視点が変わり、椿の顔に当たる灯りも変わる。
// <div class="oku"><img …></div> の中の絵を、用意ができたら動く絵に替える。動かせないときは、もとの絵のまま。
// 絵の作り方と、試した数字は 見本_奥行きの絵/（tsubaki.py・index.html）。
(function(){
  var DIR='notes/oku/',NAMES=['eda','kobo','tsukue','tsubaki','akari1','akari2','akari3','akari4'];
  var still=matchMedia('(prefers-reduced-motion:reduce)').matches;
  function lim(v){return Math.max(-1,Math.min(1,v))}
  // ぼんやりした光の玉（先に1枚作って使い回す）
  function glow(stops){
    var c=document.createElement('canvas'),x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);
    c.width=c.height=128;stops.forEach(function(s){g.addColorStop(s[0],s[1])});x.fillStyle=g;x.fillRect(0,0,128,128);return c;
  }
  function start(box){
    var ita=document.createElement('div'),cv=document.createElement('canvas'),c=cv.getContext('2d');
    if(!c)return;
    ita.className='ita';ita.appendChild(cv);
    var I={},W,H,U,M,S,sky,vig,to=[0,0],at=[0,0],held=0,last=0,raf=0,seen=false,ready=false;
    var HI=glow([[0,'rgba(255,214,130,.95)'],[.28,'rgba(255,160,60,.42)'],[.62,'rgba(255,130,40,.12)'],[1,'rgba(255,130,40,0)']]),
        TERI=glow([[0,'rgba(255,190,105,.5)'],[.5,'rgba(255,150,70,.18)'],[1,'rgba(255,150,70,0)']]),
        TSUKI=glow([[0,'rgba(150,170,215,.5)'],[.4,'rgba(150,170,215,.28)'],[1,'rgba(150,170,215,0)']]),
        KO=glow([[0,'#ffd9a0'],[.45,'rgba(255,120,40,.55)'],[1,'rgba(255,120,40,0)']]),
        ME=glow([[0,'#fff3d2'],[.55,'rgba(255,205,130,.75)'],[1,'rgba(255,205,130,0)']]);

    function size(){
      W=box.clientWidth;H=box.clientHeight;U=H*.75;M=Math.round(Math.min(60,W*.06));
      S=Math.min(window.devicePixelRatio||1,W<600?2:1.5);
      cv.width=Math.round((W+M*2)*S);cv.height=Math.round((H+M*2)*S);
      cv.style.cssText='left:'+-M+'px;top:'+-M+'px;width:'+(W+M*2)+'px;height:'+(H+M*2)+'px';
      sky=c.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#070b18');sky.addColorStop(.46,'#16233f');sky.addColorStop(.62,'#2c405f');sky.addColorStop(1,'#16213a');
      // ふちの暗がり
      vig=document.createElement('canvas');vig.width=Math.round(W/2);vig.height=Math.round(H/2);
      var v=vig.getContext('2d'),e=Math.min(46,H*.11),s=.5;v.scale(s,s);
      [[0,0,e,0,0,0,e,H],[W,0,W-e,0,W-e,0,e,H],[0,0,0,e,0,0,W,e],[0,H,0,H-e,0,H-e,W,e]].forEach(function(q){
        var g=v.createLinearGradient(q[0],q[1],q[2],q[3]);g.addColorStop(0,'rgba(4,6,14,.72)');g.addColorStop(.5,'rgba(4,6,14,.24)');g.addColorStop(1,'rgba(4,6,14,0)');
        v.fillStyle=g;v.fillRect(q[4],q[5],q[6],q[7]);});
    }
    function pic(n,cx,top,w,a){var i=I[n];c.globalAlpha=a==null?1:a;c.drawImage(i,cx-w/2,top,w,w*i.naturalHeight/i.naturalWidth);c.globalAlpha=1}
    function ball(s,x,y,r,a){c.globalAlpha=a;c.drawImage(s,x-r,y-r,r*2,r*2);c.globalAlpha=1}

    function hana(t,front,X,Y){       // 椿の花びら。手前のものは、顔の前を通さない
      for(var i=0;i<13;i++){
        var f=i%3===0;if(f!==front)continue;
        var r=(i*.618)%1,d=f?-.16-r*.2:.05+r*.5,k=d/(1+d),z=U*(.026+.016*((i*.37)%1)),T=11+r*8,
            p=(t/1000/T+(i*.53)%1)%1,x0=f?(i%2?-.05:.04)*W:(-.1+(i*.381)%1)*W,go=U*(f?.12:.15+.3*r),
            x=x0+go*p+Math.sin(p*9+i)*U*.03+X*k,y=-.12*H+H*1.14*p+Y*k,
            a=Math.min(1,p/.08,(1-p)/.12)*.95,w=p*14+i;
        c.save();c.globalAlpha=Math.max(0,a);c.translate(x,y);c.rotate(.5+w*.35);c.scale(1,.25+.75*Math.abs(Math.cos(w)));
        c.fillStyle=Math.cos(w)>0?'#d23f3c':'#a51b22';c.beginPath();c.moveTo(-z*.5,0);c.bezierCurveTo(-z*.35,-z*.5,z*.3,-z*.5,z*.5,-z*.08);c.bezierCurveTo(z*.4,z*.35,-z*.2,z*.45,-z*.5,0);c.fill();c.restore();
      }
    }
    function draw(t){
      var a=at[0],b=at[1],X=a*U*.36,Y=b*U*.12,g=(a+1)/2,yure=.88+.12*Math.sin(t/430)*Math.sin(t/710+1);
      function k(d){return d/(1+d)}
      c.setTransform(S,0,0,S,M*S,M*S);c.clearRect(-M,-M,W+M*2,H+M*2);
      c.save();c.beginPath();c.rect(0,0,W,H);c.clip();
      c.fillStyle=sky;c.fillRect(0,0,W,H);
      var q=k(4),mx=W*.13+U*.065+X*q,my=H*.17+U*.065+Y*q;
      ball(TSUKI,mx,my,U*.26,1);c.fillStyle='#f3ead0';c.beginPath();c.arc(mx,my,U*.065,0,7);c.fill();
      q=k(1.9);pic('eda',W*.16+X*q,H*.02+Y*q,U*.9);
      var KW=2.9*U,KH=KW*788/1400,K0=(H-KH)/2;
      q=.5;pic('kobo',W*.5+X*q,K0+Y*q,KW);
      q=k(.5);var tw=1.855*U,th=tw*523/1068,tx=W*.13+X*q,ty=K0+KH*.455+Y*q;
      pic('tsukue',tx,ty,tw);ball(HI,tx-tw/2+tw*.475,ty+th*.27,U*.32,yure);
      ball(TERI,W/2+U*.655+X*k(.12),H-U*.145+Y*k(.12),U*.475,.35+.65*g);
      if(!still){
        hana(t,false,X,Y);
        for(var i=0;i<9;i++){var r=(i*.618)%1,d=.1+r*.9,T=7+r*6,p=(t/1000/T+(i*.53)%1)%1;
          ball(KO,((i*.381)%1)*W+p*40+X*k(d),(.5+.5*((i*.27)%1))*H-p*H*.45+Y*k(d),U*(.006+.007*((i*.37)%1)),Math.min(1,p/.15,(1-p)/.25));}
      }
      c.drawImage(vig,0,0,W,H);c.restore();
      c.lineWidth=5;c.strokeStyle='#4d3717';c.strokeRect(-1,-1,W+2,H+2);c.lineWidth=3;c.strokeStyle='#a9803f';c.strokeRect(-1,-1,W+2,H+2);
      // 椿：下だけ額で切り、髪や袖は額の外へ出してよい
      c.save();c.beginPath();c.rect(-M,-M,W+M*2,H+M);c.clip();
      q=k(-.05);var w=.95*U,h=w*977/760,iki=still?0:.5-.5*Math.cos(t/732);
      c.translate(W*.56+X*q,H+U*.03+Y*q);c.scale(1+.006*iki,1+.014*iki);
      pic('tsubaki',0,-h,w);
      var n=.45+g*3.55;for(i=1;i<5;i++){var al=Math.max(0,Math.min(1,n-i+1));if(al>.01)pic('akari'+i,0,-h,w,al)}
      [[.709,.419],[.813,.425]].forEach(function(e){ball(ME,-w/2+w*(e[0]+.0075+(1-g)*.0105),-h+h*(e[1]+.0058-b*.0035),w*.0075,.25+.7*g)});
      c.restore();
      if(!still)hana(t,true,X,Y);
      ita.style.transform='rotateX('+b*4.5+'deg) rotateY('+-a*13+'deg)';
    }
    function loop(t){
      if(!seen||document.hidden){raf=0;return}
      if(t>held&&!still)to=[Math.sin(t/2600)*.6,Math.sin(t/3700)*.35];      // さわっていないときは、ゆっくり揺れる
      var e=1-Math.pow(.925,Math.min(6,(t-last)/16.7));last=t;
      at[0]+=(to[0]-at[0])*e;at[1]+=(to[1]-at[1])*e;draw(t);
      raf=requestAnimationFrame(loop);
    }
    function go(){if(ready&&seen&&!raf&&!document.hidden){last=performance.now();raf=requestAnimationFrame(loop)}}
    function aim(e){
      var r=box.getBoundingClientRect(),m=e.pointerType==='mouse';
      to=[lim((e.clientX-r.left-r.width/2)/(m?innerWidth*.45:r.width*.45)),lim((e.clientY-r.top-r.height/2)/(m?innerHeight*.5:r.height*.5))];
      held=performance.now()+2500;
    }
    addEventListener('pointermove',function(e){if(seen&&e.pointerType==='mouse')aim(e)},{passive:true});
    ['pointerdown','pointermove'].forEach(function(k){box.addEventListener(k,function(e){if(e.pointerType!=='mouse')aim(e)},{passive:true})});
    document.addEventListener('visibilitychange',go);
    // 近づいたら絵を読みこむ
    var near=new IntersectionObserver(function(s){
      if(!s[0].isIntersecting)return;near.disconnect();
      Promise.all(NAMES.map(function(n){var i=new Image();i.src=DIR+n+'.webp';I[n]=i;return i.decode()})).then(function(){
        size();ready=true;box.appendChild(ita);draw(0);box.classList.add('on');go();
        var w0=box.clientWidth;new ResizeObserver(function(){if(box.clientWidth!==w0){w0=box.clientWidth;size();draw(performance.now())}}).observe(box);
      }).catch(function(){});                     // 読めなければ、もとの絵のまま
    },{rootMargin:'700px'});near.observe(box);
    new IntersectionObserver(function(s){seen=s[0].isIntersecting;go()}).observe(box);
    box.look=function(a,b){to=[a,b];at=[a,b];held=1/0;draw(performance.now())};      // 確認用
  }
  if(window.IntersectionObserver&&window.ResizeObserver&&window.Promise)[].forEach.call(document.querySelectorAll('.oku'),start);
})();

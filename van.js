/* Bộ máy học Ngữ văn. Lộ trình: lo-trinh.js. Bài học: bai/l<lớp>-<bài>.js, chỉ tải khi mở lớp đó (văn bản có ký hiệu, xem HUONG-DAN-SOAN.md). */
(function(){
'use strict';
var L=window.LT,CO=window.CO||{},B=window.BAI=window.BAI||{},app=document.getElementById('app'),KEY='van.v1',st;
try{st=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){st={}}
['xong','on','bai','tick'].forEach(function(k){st[k]=st[k]||{}});
function luu(){try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function hl(s){return esc(s).replace(/\*([^*]+)\*/g,'<mark>$1</mark>').replace(/_([^_]+)_/g,'<i>$1</i>')}
function $(s){return app.querySelector(s)}
function $$(s){return Array.prototype.slice.call(app.querySelectorAll(s))}
function mix(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function ngay(){var d=new Date();return Math.floor((d.getTime()-d.getTimezoneOffset()*6e4)/864e5)}
function mon(g){return g<6?'Tiếng Việt':'Ngữ văn'}

/* ---- đọc nội dung bài ---- */
var LOAI={'#':'note','?':'mc','&':'group','~':'order','%':'tim','_':'fill','"':'open','^':'essay',':':'speak','>':'read'};
var cache={};
function doc(g,u){
  var k=g+'.'+u;if(k in cache)return cache[k];
  var t=B[g]&&B[g][u];if(!t)return null;
  var R={buoi:[],sd:[],tn:[]},cur=null,mode='';
  t.replace(/\r/g,'').trim().split(/\n\s*\n/).forEach(function(b){
    var l=b.split('\n').map(function(x){return x.trim()}).filter(Boolean),h=l[0];
    if(h.slice(0,3)==='==='){var p=h.slice(3).trim().split('|');cur={ten:p[0],phu:p[1],phut:p[2],items:[],bai:[]};R.buoi.push(cur);mode='';l.shift();if(!l.length)return;h=l[0]}
    if(h==='=SD'){mode='sd';l.shift()}
    if(h==='=TN'){mode='tn';l.shift()}
    if(mode){l.forEach(function(x){var i=x.indexOf(':');if(mode==='sd')R.sd.push([x.slice(0,i),x.slice(i+1).split(';').map(function(y){return y.trim()})]);else R.tn.push([x.slice(0,i),x.slice(i+1).trim()])});return}
    cur.items.push(muc(l,cur));
  });
  return cache[k]=R;
}
function muc(l,cur){
  var o={t:LOAI[l[0][0]],q:l[0].slice(1).trim(),l:[],ok:[],no:[],tc:[],mau:[],gt:'',go:''};
  if(!o.t)throw Error('Ký hiệu lạ: '+l[0]);
  var raw=[];
  l.slice(1).forEach(function(x){
    var c=x[0],r=x.slice(1).trim();
    if(o.t==='read'||o.t==='note'){raw.push(x);return}
    if(c==='!')o.gt+=(o.gt?'\n':'')+r;
    else if(c==='$')o.go=r;
    else if(c==='@')o.n=+r;
    else if(c==='=')o.mau.push(r);
    else if(c==='*'&&x[1]===' ')o.tc.push(r);
    else if((o.t==='mc'||o.t==='tim')&&(c==='+'||c==='-')){o.l.push([r,c==='+'])}
    else if(c==='-')o.l.push(r);
    else if(o.t==='group'){var i=x.indexOf(':');o.l.push([x.slice(0,i),x.slice(i+1).split(';').map(function(y){return y.trim()}).filter(Boolean)])}
    else if(o.t==='order')o.l.push(x);
    else o.q+='\n'+x;
  });
  if(o.t==='read'){var p=o.q.split('|');o.ten=p[0].trim();o.ng=(p[1]||'').trim();o.mp3=(p[2]||'').trim();o.doan=raw;cur.bai.push(o);cur.nay=o}
  else if(o.t==='note')o.l=raw;
  o.ctx=cur.nay||null;
  return o;
}
function thanBai(o){
  var h='',v=[];
  function x(){if(v.length){h+='<p class="th">'+v.map(hl).join('\n')+'</p>';v=[]}}
  o.doan.forEach(function(d){if(d[0]==='/'){var s=d.slice(1).trim();if(s)v.push(s);else x()}else{x();h+='<p>'+hl(d)+'</p>'}});x();
  return h;
}
function giay(o,dong){
  return '<article class="giay'+(dong?' dong':'')+'"><div class="hg" style="justify-content:space-between"><h3>'+hl(o.ten)+'</h3>'+(dong!==undefined?'<button class="nut nh mobai" type="button">'+(dong?'Mở bài đọc':'Thu gọn')+'</button>':'')+'</div><div class="than">'+(o.mp3?'<audio controls preload="metadata" onerror="this.remove()" src="am-thanh/'+o.mp3+'.mp3" aria-label="Nghe đọc bài"></audio>':'')+thanBai(o)+'<p class="ng">'+hl(o.ng)+'</p></div></article>';
}
function noiGiay(){var b=$('.mobai');if(b)b.onclick=function(){var d=$('.giay').classList.toggle('dong');b.textContent=d?'Mở bài đọc':'Thu gọn'}}

/* ---- tiến độ ---- */
function id(g,u,b){return g+'.'+u+'.'+b}
function demXong(g,u){var R=CO[g]&&CO[g][u],n=0;if(!R)return[0,0];R.forEach(function(x,i){if(st.xong[id(g,u,i+1)])n++});return[n,R.length]}
function canOn(){var t=ngay();return Object.keys(st.on).filter(function(k){return st.on[k].d<=t})}
var HEN=[1,3,7,14,30];
function ghiOn(k,dung){var o=st.on[k];
  if(!dung)st.on[k]={h:0,d:ngay()+1};
  else if(o&&o.d<=ngay()){o.h++;if(o.h>=HEN.length)delete st.on[k];else o.d=ngay()+HEN[o.h]}
  luu()}
function layMuc(k){var p=k.split('.'),R=doc(p[0],p[1]),b=R&&R.buoi[p[2]-1];return b&&b.items[p[3]]}

/* ---- các trang ---- */
function trang(h){app.innerHTML=h;window.scrollTo(0,0)}
function thanh(ve,chu){return '<div class="w rong bar"><a href="#'+ve+'">← '+chu+'</a><span class="hg" style="gap:20px"><a href="#/on">Ôn tập'+(canOn().length?' ('+canOn().length+')':'')+'</a><a href="#/so-tay">Sổ tay</a></span></div>'}
var CHAN='<footer><div class="w rong">Lộ trình theo tên bài trong bộ sách Kết nối tri thức với cuộc sống. Các em cần có sách giáo khoa để đọc văn bản chính. Phần giảng, câu hỏi, văn bản luyện thêm và bài mẫu do người làm trang biên soạn; đây không phải trang của Nhà xuất bản.</div></footer>';
function nha(){
  var n=canOn().length;
  function khoi(t,p,a){return '<section><h2>'+t+'</h2><p class="mo">'+p+'</p><div class="lop">'+a.map(function(g){var s=[0,0];Object.keys(CO[g]||{}).forEach(function(u){var d=demXong(g,u);s[0]+=d[0];s[1]+=d[1]});return '<a href="#/'+g+'"><b>Lớp '+g+'</b><span>'+mon(g)+'</span><span>'+(s[0]?'Đã học '+s[0]+'/'+s[1]+' buổi':'Chưa học')+'</span></a>'}).join('')+'</div></section>'}
  trang('<header class="to"><div class="w rong"><h1>Tự học Ngữ văn<br>lớp 3 đến lớp 12</h1><p>Theo lộ trình sách Kết nối tri thức với cuộc sống. Mỗi buổi 15–30 phút: đọc kĩ, hiểu đúng, viết được.</p></div></header><main class="w rong">'+
  (tenCuoi()?'<section><h2>Học tiếp</h2><div class="hg"><a class="nut" href="#/'+st.cuoi.replace(/\./g,'/')+'">Lớp '+st.cuoi.split('.')[0]+': '+esc(tenCuoi())+'</a>'+(n?'<a class="nut nh" href="#/on">Ôn '+n+' câu đến hạn</a>':'')+'</div></section>':'')+
  khoi('Tiểu học','Đọc trôi chảy, dùng từ đặt câu đúng, viết đoạn văn rõ ý.',[3,4,5])+
  khoi('Trung học cơ sở','Đọc hiểu theo thể loại, nắm tiếng Việt, viết bài văn có bố cục và dẫn chứng.',[6,7,8,9])+
  khoi('Trung học phổ thông','Phân tích, so sánh, lập luận; luyện đọc hiểu và viết với văn bản ngoài sách.',[10,11,12])+
  '<section><h2>Cách học một bài</h2><ol class="buoc"><li><span><b>Đọc sách trước.</b> Mở sách giáo khoa, đọc văn bản một lần rồi mới vào trang này.</span></li><li><span><b>Tự nghĩ, tự viết.</b> Viết câu trả lời của em trước khi bấm xem gợi ý. Viết chưa hay cũng không sao.</span></li><li><span><b>Đối chiếu.</b> So bài của em với tiêu chí và bài tham khảo, đánh dấu chỗ đã đạt và sửa chỗ còn thiếu.</span></li><li><span><b>Ôn đúng hẹn.</b> Câu làm sai tự quay lại sau 1, 3, 7, 14 và 30 ngày trong mục Ôn tập.</span></li></ol></section></main>'+CHAN);
}
function tenCuoi(){if(!st.cuoi)return '';var p=st.cuoi.split('.'),R=CO[p[0]]&&CO[p[0]][p[1]];return R&&R[p[2]-1]||''}
function trangLop(g){
  var X=L[g];if(!X)return nha();
  var h='',ky='';
  X.bai.forEach(function(u){
    if(u.ky!==ky){ky=u.ky;h+=(h?'</div></section>':'')+'<section><h2>'+ky+'</h2><div>'}
    var d=demXong(g,u.so),co=d[1]>0;
    var ten='<span><b>'+esc(u.ten)+'</b><span class="mo" style="display:block">'+esc(u.phu||'')+'</span></span>';
    if(co)h+='<ul class="ds" style="border-top:0"><li><a href="#/'+g+'/'+u.so+'"><span class="so">'+u.so+'</span>'+ten+'<span class="tt'+(d[0]===d[1]?' x':'')+'">'+(d[0]===d[1]?'Đã xong':d[0]?d[0]+'/'+d[1]+' buổi':'Vào học')+'</span></a></li></ul>';
    else h+='<details class="u"><summary><span class="so">'+u.so+'</span>'+ten+'<span class="tt c">Đang soạn</span></summary><div class="trong">'+noiDung(u)+'</div></details>';
  });
  trang(thanh('/','Chọn lớp')+'<header class="to"><div class="w rong"><h1>'+mon(g)+' '+g+'</h1><p>'+esc(X.mt)+'</p></div></header><main class="w">'+
  '<section><h2>Nhịp học gợi ý</h2><p>'+esc(X.nhip)+'</p></section>'+h+'</div></section></main>'+CHAN);
}
function noiDung(u){return '<dl style="margin:0">'+u.nd.map(function(x){return '<dt>'+esc(x[0])+'</dt><dd>'+x[1].map(esc).join('<br>')+'</dd>'}).join('')+'</dl>'}
function timBai(g,u){return L[g]&&L[g].bai.filter(function(x){return String(x.so)===String(u)})[0]}
function trangBai(g,u){
  var X=timBai(g,u),R=doc(g,u);if(!X||!R)return trangLop(g);
  var d=demXong(g,u);
  trang(thanh('/'+g,'Lớp '+g)+'<main class="w"><section><p class="loai">'+mon(g)+' '+g+' · '+(g<6?'Chủ điểm ':'Bài ')+u+'</p><h1 style="color:var(--muc);font-size:clamp(28px,7vw,40px);line-height:1.2">'+esc(X.ten)+'</h1><div class="vach" role="progressbar" aria-valuenow="'+d[0]+'" aria-valuemax="'+d[1]+'" aria-label="Số buổi đã học"><i style="width:'+d[0]/d[1]*100+'%"></i></div></section>'+
  '<section><ul class="ds">'+R.buoi.map(function(b,i){var s=st.xong[id(g,u,i+1)];return '<li><a href="#/'+g+'/'+u+'/'+(i+1)+'"><span class="so">'+(i+1)+'</span><span><b>'+esc(b.ten)+'</b><span class="mo">'+esc(b.phu)+' · khoảng '+b.phut+' phút</span></span><span class="tt'+(s?' x':'')+'">'+(s?(s.t?s.d+'/'+s.t+' đúng':'Đã học'):'Vào học')+'</span></a></li>'}).join('')+'</ul></section>'+
  '<section><div class="hg"><a class="nut nh" href="#/'+g+'/'+u+'/so-do">Sơ đồ tư duy của bài</a></div></section>'+
  '<section><h2>Trong sách giáo khoa</h2>'+noiDung(X)+(X.ghi?'<p class="mo">'+esc(X.ghi)+'</p>':'')+'</section></main>'+CHAN);
}
var MAU=['#4b2a7b','#a81f45','#0f6a63','#9a4a00','#2557a7','#5d6b12'];
function soDo(g,u){
  var X=timBai(g,u),R=doc(g,u);if(!R)return trangLop(g);
  function ve(a,o){return a.map(function(x){return '<div class="n" style="--m:'+MAU[x[2]%6]+'"><b>'+esc(x[0])+'</b><ul>'+x[1].map(function(y){return '<li><span>'+hl(y)+'</span></li>'}).join('')+'</ul></div>'}).join('')}
  var a=R.sd.map(function(x,i){return[x[0],x[1],i]});
  trang(thanh('/'+g+'/'+u,'Về bài học')+'<main class="w rong"><section><h1 style="color:var(--muc);font-size:28px">Sơ đồ tư duy</h1><p>Đọc qua một lượt, bấm *Tự nhớ* để che các ý, nói to từng ý rồi chạm vào để kiểm tra.</p><div class="hg"><button class="nut" id="tn" type="button">Tự nhớ</button><button class="nut nh" type="button" id="in">In sơ đồ</button></div></section><div class="sd"><div class="tam">'+esc(X.ten)+'</div><div class="nhanh trai">'+ve(a.filter(function(x,i){return i%2}))+'</div><div class="nhanh phai">'+ve(a.filter(function(x,i){return !(i%2)}))+'</div></div></main>');
  app.innerHTML=app.innerHTML.replace('*Tự nhớ*','<b>Tự nhớ</b>');
  $('#tn').onclick=function(){var c=$('.sd').classList.toggle('che');$$('.sd li').forEach(function(x){x.classList.remove('mo2');if(c)x.tabIndex=0;else x.removeAttribute('tabindex')});this.textContent=c?'Hiện tất cả':'Tự nhớ'};
  $$('.sd li').forEach(function(x){x.onclick=x.onkeydown=function(e){if(e.type==='click'||e.key==='Enter')x.classList.toggle('mo2')}});
  $('#in').onclick=function(){window.print()};
}
function soTay(){
  var h='',n=0;
  Object.keys(B).forEach(function(g){Object.keys(B[g]).forEach(function(u){var R=doc(g,u);h+='<section data-g="'+g+'"><h2>Lớp '+g+': '+esc(timBai(g,u).ten)+'</h2><dl class="tn">'+R.tn.map(function(x){n++;return '<div><dt>'+esc(x[0])+'</dt><dd>'+hl(x[1])+'</dd></div>'}).join('')+'</dl></section>'})});
  trang(thanh('/','Trang chính')+'<main class="w"><section><h1 style="color:var(--muc);font-size:32px">Sổ tay thuật ngữ</h1><p>'+n+' khái niệm cần nhớ, giải thích ngắn kèm ví dụ.</p><input class="go" id="tim" type="search" placeholder="Tìm: ẩn dụ, danh từ, người kể chuyện…" aria-label="Tìm thuật ngữ"></section>'+h+'<p id="ko" hidden>Chưa có khái niệm này. Em thử từ ngắn hơn nhé.</p></main>'+CHAN);
  $('#tim').oninput=function(){var q=boDau(this.value.trim().toLowerCase()),c=0;$$('.tn div').forEach(function(d){var s=boDau(d.textContent.toLowerCase()).indexOf(q)>=0;d.hidden=!s;if(s)c++});$$('section[data-g]').forEach(function(s){s.hidden=!s.querySelector('.tn div:not([hidden])')});$('#ko').hidden=c>0};
}

/* ---- so câu trả lời gõ ---- */
function boDau(s){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').normalize('NFC')}
function gon(s){var z=s.trim();s=s.normalize('NFD').toLowerCase();
  s=s.replace(/([ou])([\u0300\u0301\u0303\u0309\u0323])([aey])(?![a-zđ\u0300-\u036f])/g,'$1$3$2');
  return s.normalize('NFC').replace(/[.,;:!?"“”'‘’()…\-–]/g,' ').replace(/\s+/g,' ').trim()||z}
function soChu(s){return(s.trim().match(/\S+/g)||[]).length}

/* ---- phòng học ---- */
var KHEN=[['Giỏi lắm!','Em đọc rất kĩ!','Chính xác!','Tuyệt vời!','Em nhớ bài tốt quá!'],['Chính xác!','Lập luận tốt!','Em đọc rất kĩ!','Đúng rồi, tiếp tục nhé!','Nắm bài rất chắc!'],['Chính xác.','Đọc rất tinh.','Nắm vững rồi.','Nhận định đúng.','Lập luận chặt chẽ.']];
function khen(g,chuoi){if(chuoi>=5&&chuoi%5===0)return chuoi+' câu đúng liên tiếp!';var a=KHEN[g<6?0:g<10?1:2];return a[Math.floor(Math.random()*a.length)]}
var TEN={note:'Kiến thức',mc:'Chọn câu trả lời đúng',group:'Xếp nhóm',order:'Sắp xếp theo thứ tự',tim:'Tìm trong câu',fill:'Gõ câu trả lời',open:'Viết câu trả lời',essay:'Viết',speak:'Nói và nghe',read:'Đọc bài'};
var dongHo=null;
function hoc(g,u,b){
  var R=doc(g,u),X=R&&R.buoi[b-1];if(!X)return trangBai(g,u);
  st.cuoi=id(g,u,b);luu();
  chay(X.items.map(function(x,i){return[id(g,u,b)+'.'+i,x]}),+g,X.ten,'/'+g+'/'+u,function(d,t){
    st.xong[id(g,u,b)]={d:d,t:t,n:ngay()};
    var nx=R.buoi[b]?'/'+g+'/'+u+'/'+(+b+1):'';st.cuoi=nx?id(g,u,+b+1):id(g,u,b);luu();
    return{nx:nx,sd:'/'+g+'/'+u+'/so-do'}});
}
function onTap(){
  var a=canOn().filter(layMuc).slice(0,15);
  if(!a.length){var c=Object.keys(st.on).length;trang(thanh('/','Trang chính')+'<main class="w"><section><h1 style="color:var(--muc);font-size:32px">Ôn tập</h1><p>'+(c?'Hôm nay không có câu nào đến hạn. Còn '+c+' câu sẽ quay lại trong những ngày tới.':'Chưa có câu nào cần ôn. Khi em làm sai một câu, câu đó sẽ xuất hiện ở đây vào hôm sau.')+'</p><div><a class="nut" href="#/">Vào học bài</a></div></section></main>');return}
  chay(a.map(function(k){return[k,layMuc(k)]}),+a[0].split('.')[0],'Ôn tập','/',function(){return{}});
}
function chay(Q,g,ten,ve,xong){
  var i=0,dung=0,tong=0,chuoi=0;
  function buoc(){
    clearInterval(dongHo);
    if(i>=Q.length)return het();
    var k=Q[i][0],o=Q[i][1],hai=o.ctx&&o.t!=='read'&&o.t!=='essay'&&o.t!=='note'&&o.t!=='speak';
    trang('<div class="w rong"><div class="bar"><a href="#'+ve+'">← Thoát</a><span class="mo">'+esc(ten)+' · '+(i+1)+'/'+Q.length+'</span></div><div class="vach"><i style="width:'+i/Q.length*100+'%"></i></div></div><div class="w'+(hai?' rong hoc hai':' hoc')+'">'+(hai?giay(o.ctx,true):'')+'<div class="cot" id="c"><p class="loai">'+TEN[o.t]+'</p></div></div>');
    noiGiay();VE[o.t](o,k,$('#c'));
  }
  function tiep(c,chu){var d=document.createElement('div');d.className='hg';d.innerHTML='<button class="nut" type="button">'+(chu||'Tiếp tục')+'</button>';c.appendChild(d);var n=d.firstChild;n.onclick=function(){i++;buoc()};return n}
  function cham(c,o,k,d,kem){
    tong++;if(d){dung++;chuoi++}else chuoi=0;ghiOn(k,d);
    var x=document.createElement('div');x.className='kq '+(d?'d':'s');x.setAttribute('role','status');
    x.innerHTML='<b>'+(d?khen(g,chuoi):'Chưa đúng. Em xem lại nhé.')+'</b>'+(kem?'<p>'+kem+'</p>':'')+(o.gt?'<p>'+hl(o.gt)+'</p>':'');
    c.appendChild(x);var n=tiep(c);n.focus({preventScroll:true});x.scrollIntoView({block:'nearest'})}
  function de(o){return '<p class="de">'+hl(o.q)+'</p>'+(o.go?'<details><summary class="lk">Gợi ý</summary><p>'+hl(o.go)+'</p></details>':'')}
  function them(c,h){var d=document.createElement('div');d.style.display='grid';d.style.gap='16px';d.innerHTML=h;c.appendChild(d);return d}
  var VE={
    note:function(o,k,c){var h='',ul=0;o.l.forEach(function(x){if(x[0]==='-'){h+=(ul?'':'<ul>')+'<li>'+hl(x.slice(1).trim())+'</li>';ul=1}else{h+=(ul?'</ul>':'')+'<p>'+hl(x)+'</p>';ul=0}});them(c,'<h2>'+hl(o.q)+'</h2><div class="ghi">'+h+(ul?'</ul>':'')+'</div>');tiep(c,'Em đã hiểu')},
    read:function(o,k,c){them(c,giay(o));tiep(c,'Em đã đọc xong')},
    mc:function(o,k,c){var a=mix(o.l),x=them(c,de(o)+'<div class="pa">'+a.map(function(y){return '<button type="button">'+hl(y[0])+'</button>'}).join('')+'</div>');
      var n=Array.prototype.slice.call(x.querySelectorAll('.pa button'));n.forEach(function(e,j){e.onclick=function(){n.forEach(function(z,m){z.disabled=true;if(a[m][1])z.classList.add('dung')});if(!a[j][1])e.classList.add('sai');cham(c,o,k,a[j][1])}})},
    tim:function(o,k,c){var x=them(c,de(o)+'<p class="cau">'+o.l.map(function(y){return '<button type="button">'+hl(y[0])+'</button>'}).join(' ')+'</p><div class="hg"><button class="nut" type="button" disabled>Kiểm tra</button></div>');
      var n=Array.prototype.slice.call(x.querySelectorAll('.cau button')),ok=x.querySelector('.nut'),s=-1;
      n.forEach(function(e,j){e.onclick=function(){n.forEach(function(z){z.classList.remove('chon')});e.classList.add('chon');s=j;ok.disabled=false}});
      ok.onclick=function(){n.forEach(function(z,m){z.disabled=true;z.classList.remove('chon');if(o.l[m][1])z.classList.add('dung')});if(!o.l[s][1])n[s].classList.add('sai');ok.parentNode.remove();cham(c,o,k,o.l[s][1])}},
    group:function(o,k,c){var w=[];o.l.forEach(function(x,j){x[1].forEach(function(y){w.push([y,j])})});w=mix(w);
      var x=them(c,de(o)+'<div class="nhom">'+w.map(function(y){return '<div><b>'+hl(y[0])+'</b><span class="hg">'+o.l.map(function(z){return '<button type="button" aria-pressed="false">'+esc(z[0])+'</button>'}).join('')+'</span></div>'}).join('')+'</div><div class="hg"><button class="nut" type="button" disabled>Kiểm tra</button></div>');
      var r=Array.prototype.slice.call(x.querySelectorAll('.nhom>div')),s=w.map(function(){return -1}),ok=x.lastChild.firstChild;
      r.forEach(function(e,j){var n=Array.prototype.slice.call(e.querySelectorAll('button'));n.forEach(function(z,m){z.onclick=function(){n.forEach(function(y){y.classList.remove('chon');y.setAttribute('aria-pressed','false')});z.classList.add('chon');z.setAttribute('aria-pressed','true');s[j]=m;ok.disabled=s.indexOf(-1)>=0}})});
      ok.onclick=function(){var d=0;r.forEach(function(e,j){var y=s[j]===w[j][1];if(y)d++;e.className=y?'d':'s';e.querySelector('b').setAttribute('data-d',o.l[w[j][1]][0]);e.querySelectorAll('button').forEach(function(z){z.disabled=true})});ok.parentNode.remove();cham(c,o,k,d===w.length,d<w.length?'Đúng '+d+'/'+w.length+' mục.':'')}},
    order:function(o,k,c){var a;do a=mix(o.l);while(o.l.length>1&&a.join()===o.l.join());var s=[];
      var x=them(c,de(o)+'<p class="mo">Chạm lần lượt theo thứ tự đúng. Chạm lại để bỏ chọn.</p><div class="xep">'+a.map(function(y){return '<button type="button"><i></i><span>'+hl(y)+'</span></button>'}).join('')+'</div><div class="hg"><button class="nut" type="button" disabled>Kiểm tra</button></div>');
      var n=Array.prototype.slice.call(x.querySelectorAll('.xep button')),ok=x.lastChild.firstChild;
      function v(){n.forEach(function(e,j){var p=s.indexOf(j);e.querySelector('i').textContent=p<0?'':p+1});ok.disabled=s.length<n.length}
      n.forEach(function(e,j){e.onclick=function(){var p=s.indexOf(j);if(p<0)s.push(j);else s.splice(p,1);v()}});
      ok.onclick=function(){var d=s.every(function(j,p){return a[j]===o.l[p]});n.forEach(function(e){e.disabled=true});ok.parentNode.remove();cham(c,o,k,d,d?'':'Thứ tự đúng:<br>'+o.l.map(function(y,p){return (p+1)+'. '+hl(y)}).join('<br>'))}},
    fill:function(o,k,c){var x=them(c,'<form style="display:grid;gap:16px">'+de(o)+'<input class="go" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Câu trả lời"><div class="hg"><button class="nut">Kiểm tra</button></div></form>'),f=x.firstChild,e=f.querySelector('input');
      f.onsubmit=function(v){v.preventDefault();if(!e.value.trim()||e.disabled)return;var a=o.mau.join('|').split('|').map(function(y){return y.trim()}),t=gon(e.value),d=a.some(function(y){return gon(y)===t}),m=!d&&a.some(function(y){return boDau(gon(y))===boDau(t)});
        e.disabled=true;f.querySelector('.nut').parentNode.remove();cham(c,o,k,d||m,m?'Nhớ viết đủ dấu: <b>'+esc(a[0])+'</b>':d?'':'Đáp án: <b>'+esc(a[0])+'</b>')}},
    open:function(o,k,c){viet(o,k,c,false)},
    essay:function(o,k,c){viet(o,k,c,true)},
    speak:function(o,k,c){var n=o.n||60,x=them(c,de(o)+(o.l.length?'<div><h3>Em có thể nói theo các ý</h3><ul>'+o.l.map(function(y){return '<li>'+hl(y)+'</li>'}).join('')+'</ul></div>':'')+'<div class="hg"><span class="dem" aria-live="off">'+gio(n)+'</span><button class="nut" type="button">Bắt đầu nói</button></div>'),dem=x.querySelector('.dem'),nut=x.querySelector('.nut'),r=n;
      nut.onclick=function(){clearInterval(dongHo);if(nut.dataset.c){xongNoi();return}nut.dataset.c=1;nut.textContent='Em nói xong';dongHo=setInterval(function(){r--;dem.textContent=gio(Math.max(r,0));if(r<=0){clearInterval(dongHo);xongNoi()}},1000)};
      function xongNoi(){clearInterval(dongHo);if(!nut.parentNode)return;nut.remove();them(c,'<div class="kq"><b>Em tự đánh giá</b>'+tick(o,k)+'</div>');noiTick(c,k);tiep(c)}}
  };
  function gio(s){return Math.floor(s/60)+':'+('0'+s%60).slice(-2)}
  function tick(o,k){var t=st.tick[k]||[];return '<div class="tick">'+o.tc.map(function(y,j){return '<label><input type="checkbox" data-j="'+j+'"'+(t.indexOf(j)>=0?' checked':'')+'><span>'+hl(y)+'</span></label>'}).join('')+'</div>'}
  function noiTick(c,k){c.querySelectorAll('.tick input').forEach(function(e){e.onchange=function(){st.tick[k]=[].slice.call(c.querySelectorAll('.tick input:checked')).map(function(x){return +x.dataset.j});luu()}})}
  function viet(o,k,c,dai){
    var x=them(c,de(o)+(dai&&o.l.length?'<div><h3>Dàn ý gợi ý</h3><ul>'+o.l.map(function(y){return '<li>'+hl(y)+'</li>'}).join('')+'</ul></div>':'')+'<textarea'+(dai?' class="dai"':'')+' aria-label="Bài viết của em" placeholder="'+(dai?'Viết bài của em ở đây. Bài được tự lưu trên máy này.':'Viết câu trả lời của em…')+'"></textarea><div class="hg"><button class="nut" type="button" disabled>'+(dai?'Viết xong, tự soát bài':'So với gợi ý')+'</button><button class="nut nh" type="button">'+(dai?'Để sau':'Em chưa nghĩ ra')+'</button><span class="mo" id="sc"></span></div>');
    var e=x.querySelector('textarea'),n=x.querySelectorAll('.nut'),sc=x.querySelector('#sc');e.value=st.bai[k]||'';
    function v(){var s=soChu(e.value);sc.textContent=s+' chữ'+(o.n?' / khoảng '+o.n:'');n[0].disabled=s<(dai?15:3)}
    e.oninput=function(){st.bai[k]=e.value;luu();v()};v();
    n[0].onclick=function(){hien(true)};
    n[1].onclick=function(){if(dai){i++;buoc()}else hien(false)};
    function hien(co){n[0].parentNode.remove();var s=soChu(e.value);
      them(c,'<div class="kq">'+(co?'<b>Đánh dấu những điều em đã làm được</b>'+(o.n&&s<o.n*.7?'<p>Bài của em có '+s+' chữ, còn ngắn so với yêu cầu. Em thử viết thêm lí do hoặc dẫn chứng.</p>':'')+tick(o,k):'<b>Không sao, em đọc gợi ý rồi viết lại bằng lời của mình nhé.</b><ul>'+o.tc.map(function(y){return '<li>'+hl(y)+'</li>'}).join('')+'</ul>')+'</div>'+(o.mau.length?'<details'+(dai?'':' open')+'><summary class="lk">'+(dai?'Đọc bài tham khảo':'Gợi ý trả lời')+'</summary><div class="mau">'+o.mau.map(function(y){return '<p>'+hl(y)+'</p>'}).join('')+'</div></details>':'')+(dai?'<div class="hg"><button class="nut nh" type="button" id="cp">Sao chép bài để gửi thầy cô</button></div>':''));
      noiTick(c,k);var b=$('#cp');if(b)b.onclick=function(){e.select();var ok=false;try{ok=document.execCommand('copy')}catch(z){}b.textContent=ok?'Đã sao chép':'Em giữ vào bài viết để sao chép'};
      tiep(c)}
  }
  function het(){
    var r=xong(dung,tong)||{},tl=tong?dung/tong:1;
    trang('<main class="w" style="padding-top:40px"><section><h1 style="color:var(--muc);font-size:34px;line-height:1.25">'+(tl>=.8?'Em đã hoàn thành rất tốt!':tl>=.5?'Em đã hoàn thành!':'Em đã cố gắng đến cuối!')+'</h1>'+(tong?'<p style="font-size:20px">Đúng <b>'+dung+'/'+tong+'</b> câu.</p><p>'+(dung<tong?'Những câu chưa đúng sẽ quay lại trong mục Ôn tập từ ngày mai.':'Không có câu nào phải ôn lại.')+'</p>':'<p>Em đã làm xong phần luyện viết của buổi này.</p>')+'</section><section><h2>Nói lại bằng lời của em</h2><p>Gấp sách, nói to ba điều em nhớ nhất từ buổi học này. Chỗ nào chưa nói được thì xem lại'+(r.sd?' trên sơ đồ':'')+'.</p></section><div class="hg">'+(r.nx?'<a class="nut" href="#'+r.nx+'">Học buổi tiếp theo</a>':'')+(r.sd?'<a class="nut nh" href="#'+r.sd+'">Xem sơ đồ tư duy</a>':'')+'<a class="nut nh" href="#'+ve+'">'+(r.sd?'Về bài học':'Về trang chính')+'</a></div></main>');
  }
  buoc();
}
/* ---- tải bài của các lớp cần dùng ---- */
var daTai={};
function nap(a,xong){
  var S=[],con,hong=false;
  a.forEach(function(g){Object.keys(CO[g]||{}).forEach(function(u){var f='bai/l'+g+'-'+u+'.js';if(!daTai[f])S.push(f)})});
  con=S.length;if(!con)return xong(true);
  trang('<main class="w" style="padding-top:60px"><p class="mo" role="status">Đang mở bài…</p></main>');
  S.forEach(function(f){var s=document.createElement('script');
    s.onload=function(){daTai[f]=1;if(!--con)xong(!hong)};
    s.onerror=function(){hong=true;s.remove();if(!--con)xong(false)};
    s.src=f+'?v='+window.PB;document.head.appendChild(s)});
}
var luot=0;
function di(){
  clearInterval(dongHo);
  var p=location.hash.replace(/^#\/?/,'').split('/'),n=++luot,a=[];
  if(p[0]==='so-tay')a=Object.keys(CO);
  else if(p[0]==='on')canOn().forEach(function(k){var g=k.split('.')[0];if(a.indexOf(g)<0)a.push(g)});
  else if(p[0]&&p[1])a=[p[0]];
  nap(a,function(duoc){if(n!==luot)return;
    if(!duoc){trang(thanh('/','Trang chính')+'<main class="w"><section><p>Chưa tải được bài học. Em kiểm tra mạng rồi bấm nút bên dưới nhé.</p><div><button class="nut" id="lai" type="button">Tải lại</button></div></section></main>');$('#lai').onclick=di;return}
    mo(p)});
}
function mo(p){
  if(!p[0])nha();else if(p[0]==='on')onTap();else if(p[0]==='so-tay')soTay();
  else if(!p[1])trangLop(p[0]);else if(!p[2])trangBai(p[0],p[1]);else if(p[2]==='so-do')soDo(p[0],p[1]);else hoc(p[0],p[1],p[2]);
}
window.addEventListener('hashchange',di);
window.VAN={doc:doc,gon:gon,nap:nap};
di();
})();

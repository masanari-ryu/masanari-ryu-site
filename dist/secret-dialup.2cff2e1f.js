// 裏ページを開いたときのダイアルアップ風の演出。画面も音もオリジナルで、音はその場で合成する。
(function(){
  const dialog=document.querySelector('#dialup');
  if(!dialog||typeof dialog.showModal!=='function')return;
  const canvas=dialog.querySelector('canvas');
  const ctx=canvas.getContext('2d');
  const status=dialog.querySelector('#dialup-status');
  const bar=dialog.querySelector('#dialup-bar');
  const sound=dialog.querySelector('#dialup-sound');
  const STAGES=[[0,'裏回線にダイヤルしています…'],[1.9,'呼び出しています…'],[2.9,'ぴーーー…'],[4,'ひょろろろろろ…'],[5.6,'がーーーーーっ…'],[8.4,'つながりました！ ようこそ裏ページへ']];
  const LENGTH=8.4;
  let audio=null,master=null,startedAt=0,running=false,timer=0;

  function scheduleSound(ac,out,at){
    const tone=(from,to,freqs,level)=>freqs.forEach((freq)=>{
      const osc=ac.createOscillator(),gain=ac.createGain();
      osc.frequency.value=freq;
      gain.gain.setValueAtTime(0,at+from);
      gain.gain.linearRampToValueAtTime(level/freqs.length,at+from+.01);
      gain.gain.setValueAtTime(level/freqs.length,at+to-.01);
      gain.gain.linearRampToValueAtTime(0,at+to);
      osc.connect(gain).connect(out);osc.start(at+from);osc.stop(at+to);
      return osc;
    });
    // 受話器を上げた音と、プッシュ音
    tone(0,.5,[400],.5);
    [[770,1336],[697,1477],[852,1209],[941,1336],[770,1209],[697,1336],[852,1477]].forEach((pair,i)=>tone(.65+i*.16,.75+i*.16,pair,.7));
    // 呼び出し音
    tone(1.95,2.7,[392,408],.5);
    // ぴーーー
    tone(2.9,4,[2100],.5);
    // ひょろろろろろ
    [[1180,980,.045],[1850,1650,.03]].forEach(([high,low,span],index)=>{
      const osc=ac.createOscillator(),gain=ac.createGain();
      osc.type=index?'sine':'triangle';
      const from=4+index*.35;
      for(let t=from,i=0;t<5.7;t+=span,i+=1)osc.frequency.setValueAtTime((i%2?high:low)+Math.sin(t*9)*180,at+t);
      gain.gain.setValueAtTime(.3,at+from);gain.gain.setValueAtTime(.3,at+5.65);gain.gain.linearRampToValueAtTime(0,at+5.7);
      osc.connect(gain).connect(out);osc.start(at+from);osc.stop(at+5.7);
    });
    // がーーーーーっ
    const noise=ac.createBufferSource(),buffer=ac.createBuffer(1,Math.ceil(ac.sampleRate*2.8),ac.sampleRate),data=buffer.getChannelData(0);
    for(let i=0;i<data.length;i+=1)data[i]=Math.random()*2-1;
    noise.buffer=buffer;
    const band=ac.createBiquadFilter(),gain=ac.createGain();
    band.type='bandpass';band.Q.value=.8;
    band.frequency.setValueAtTime(1100,at+5.6);band.frequency.setValueAtTime(2100,at+6.3);band.frequency.setValueAtTime(1700,at+7.1);
    gain.gain.setValueAtTime(0,at+5.6);gain.gain.linearRampToValueAtTime(.75,at+5.65);
    gain.gain.setValueAtTime(.45,at+6.25);gain.gain.setValueAtTime(.8,at+6.35);
    gain.gain.setValueAtTime(.8,at+8.1);gain.gain.linearRampToValueAtTime(0,at+8.4);
    noise.connect(band).connect(gain).connect(out);noise.start(at+5.6);noise.stop(at+8.4);
    tone(5.6,6.2,[1800],.25);
  }

  function draw(time){
    const dot=(color,x,y,w,h)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h)};
    dot('#000018',0,0,120,44);
    [[8,5],[40,9],[63,4],[96,7],[113,20],[52,17]].forEach(([x,y])=>dot('#7487ff',x,y,1,1));
    // 四畳半の机とパソコン
    dot('#8a5a34',4,36,34,3);dot('#5c3a20',7,39,2,5);dot('#5c3a20',33,39,2,5);
    dot('#c8b8e8',10,19,20,15);dot('#101040',12,21,16,10);dot('#c8b8e8',17,34,6,2);
    dot('#00ff66',14,23,Math.min(12,Math.floor(time*2)%13),1);dot('#00ff66',14,26,time>3?9:3,1);dot('#ffff00',14,28,time>5.6?11:1,1);
    // 裏ページの星
    [[5,0,1],[4,1,3],[0,2,11],[1,3,9],[2,4,7],[2,5,7],[1,6,3],[7,6,3]].forEach(([x,y,w])=>dot(time>=LENGTH?'#ffff00':'#a08820',98+x,18+y*2,w,2));
    // 回線を流れる信号
    for(let i=0;i<10;i+=1){
      const lit=time>=LENGTH||(time>0&&i<=Math.floor(time*3)%11);
      dot(lit?'#ff5ce1':'#38305c',36+i*6,29,3,3);
    }
  }

  function render(time){
    draw(time);
    bar.value=Math.min(100,Math.round(time/LENGTH*100));
    const stage=STAGES.filter(([from])=>time>=from).pop();
    if(stage&&status.textContent!==stage[1])status.textContent=stage[1];
  }

  function stopSound(){
    window.clearInterval(timer);running=false;
    if(audio){audio.close().catch(()=>{});audio=null}
  }
  function enter(){stopSound();if(dialog.open)dialog.close()}
  function goBack(){
    stopSound();
    if(!document.referrer||window.history.length<2){window.location.href='/';return}
    window.history.back();
    // 同じページ内の履歴に戻っただけのときは、表のページへ
    window.setTimeout(()=>{window.location.href='/'},900);
  }

  function connect(){
    if(running||!audio)return;
    running=true;
    master=audio.createGain();master.gain.value=.16;master.connect(audio.destination);
    startedAt=audio.currentTime+.05;
    scheduleSound(audio,master,startedAt);
    sound.textContent='音を消す';
    timer=window.setInterval(()=>{
      const time=Math.max(0,audio.currentTime-startedAt);
      render(time);
      if(time>LENGTH+1.4)enter();
    },100);
  }

  sound.addEventListener('click',()=>{
    if(running){
      const muted=master.gain.value===0;
      master.gain.value=muted?.16:0;
      sound.textContent=muted?'音を消す':'音を出す';
      return;
    }
    if(audio)audio.resume().then(connect).catch(()=>{});
  });
  dialog.querySelectorAll('[data-dialup=enter]').forEach((button)=>button.addEventListener('click',enter));
  dialog.querySelectorAll('[data-dialup=back]').forEach((button)=>button.addEventListener('click',goBack));
  dialog.addEventListener('close',stopSound);
  window.addEventListener('pagehide',()=>{stopSound();if(dialog.open)dialog.close()});

  render(0);
  status.textContent='「接続する」を押すと、接続音が流れます。';
  dialog.showModal();
  try{
    audio=new (window.AudioContext||window.webkitAudioContext)();
    // 音の自動再生が許されていれば、そのまま接続を始める
    if(audio.state==='running')connect();
    else{
      audio.addEventListener('statechange',()=>{if(audio&&audio.state==='running'&&dialog.open)connect()});
      audio.resume().catch(()=>{});
    }
  }catch{
    sound.hidden=true;
    status.textContent='「次へ」を押すと入れます。';
  }
})();

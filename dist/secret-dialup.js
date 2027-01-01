// 裏ページを開いたときのダイアルアップ風の演出。画面も音もオリジナルで、音はその場で合成する。
(function(){
  const dialog=document.querySelector('#dialup');
  if(!dialog||typeof dialog.showModal!=='function')return;
  const canvas=dialog.querySelector('canvas');
  const ctx=canvas.getContext('2d');
  const status=dialog.querySelector('#dialup-status');
  const bar=dialog.querySelector('#dialup-bar');
  const sound=dialog.querySelector('#dialup-sound');
  const withSound=dialog.querySelector('#dialup-with-sound');
  const STAGES=[
    [0,'受話器を上げています…'],
    [.7,'ダイヤルしています…'],
    [2.5,'呼び出しています…'],
    [3.9,'相手が応答しました'],
    [6.3,'あいさつしています…'],
    [8.3,'回線をしらべています…'],
    [10,'データを流しています…'],
    [13.6,'接続しました！ ようこそ裏ページへ']
  ];
  const LENGTH=13.6;
  let audio=null,master=null,startedAt=0,running=false,timer=0,shown=0;

  // モデムの通信手順にならって、電話の音を1本の波形として計算する。録音は使わない。
  function modemSound(rate){
    const out=new Float32Array(Math.ceil(rate*LENGTH)),TAU=Math.PI*2;
    const fill=(from,to,level,wave)=>{
      const first=Math.floor(from*rate),last=Math.min(out.length,Math.floor(to*rate)),edge=rate*.004;
      for(let i=first;i<last;i+=1)out[i]+=wave((i-first)/rate)*level*Math.min(1,(i-first)/edge,(last-i)/edge);
    };
    const sine=(freq)=>(t)=>Math.sin(TAU*freq*t);
    // 発信音、プッシュ音、呼び出し音（400Hzを16Hzでゆらす）
    fill(0,.6,.3,sine(400));
    const LOW=[697,770,852,941],HIGH=[1209,1336,1477];
    [[3,1],[0,2],[1,0],[2,1],[0,0],[1,2],[2,2],[3,1],[0,1],[1,1]].forEach(([low,high],i)=>
      fill(.75+i*.16,.85+i*.16,.24,(t)=>Math.sin(TAU*LOW[low]*t)+Math.sin(TAU*HIGH[high]*t)));
    fill(2.55,3.45,.3,(t)=>Math.sin(TAU*400*t)*(.6+.4*Math.sin(TAU*16*t)));
    // 応答音：2100Hz。0.45秒ごとに位相が反転し、15Hzでわずかにゆれる
    fill(3.9,6.2,.38,(t)=>Math.sin(TAU*2100*t+Math.PI*Math.floor(t/.45))*(1+.2*Math.sin(TAU*15*t)));
    // 300bpsの周波数信号。2台のモデムが高い声と低い声で交互に話す
    const talk=(from,to,mark,space,level)=>{
      let phase=0,bit=1,slot=-1;
      fill(from,to,level,(t)=>{
        const now=Math.floor(t*300);
        if(now!==slot){slot=now;bit=t<.12||Math.random()<.5?1:0}
        phase+=TAU*(bit?mark:space)/rate;
        return Math.sin(phase);
      });
    };
    talk(6.3,7.15,980,1180,.34);
    talk(6.75,7.75,1650,1850,.34);
    talk(7.6,8.2,980,1180,.34);
    // 回線の検査：150Hzおきの音をまとめて鳴らし、間に1200Hzと2400Hzを挟む
    const probe=Array.from({length:25},(_,i)=>(i+1)*150).filter((freq)=>![900,1200,1800,2400].includes(freq));
    const buzz=(t)=>probe.reduce((sum,freq,i)=>sum+Math.sin(TAU*freq*t+i*i*.9),0);
    fill(8.3,8.5,.3,sine(1200));
    fill(8.5,8.75,.3,sine(2400));
    fill(8.75,9,.13,buzz);
    fill(9,9.55,.065,buzz);
    fill(9.6,9.95,.3,(t)=>Math.sin(TAU*(t<.18?1200:2400)*t));
    // データ音：3200ボーの信号を1829Hzに乗せる。帯域いっぱいの「がー」になる
    const data=(from,to,level,points)=>{
      let slot=-1,re=0,im=0,sre=0,sim=0;
      const smooth=1-Math.exp(-TAU*1700/rate);
      fill(from,to,level,(t)=>{
        const now=Math.floor(t*3200);
        if(now!==slot){slot=now;const pick=()=>(Math.floor(Math.random()*points)*2-points+1)/points;re=pick();im=pick()}
        sre+=(re-sre)*smooth;sim+=(im-sim)*smooth;
        return sre*Math.cos(TAU*1829*t)-sim*Math.sin(TAU*1829*t);
      });
    };
    data(10,10.9,.5,2);
    fill(10.95,11.1,.25,sine(1800));
    data(11.15,12.1,.7,4);
    data(12.15,13.55,.62,16);
    return out;
  }

  function scheduleSound(ac,out,at){
    const rate=22050,samples=modemSound(rate),buffer=ac.createBuffer(1,samples.length,rate);
    buffer.getChannelData(0).set(samples);
    const source=ac.createBufferSource(),high=ac.createBiquadFilter(),low=ac.createBiquadFilter();
    // 電話回線を通る高さ（300〜3400Hz）だけ残す
    high.type='highpass';high.frequency.value=300;
    low.type='lowpass';low.frequency.value=3400;
    source.buffer=buffer;
    source.connect(high).connect(low).connect(out);
    source.start(at);
  }

  function draw(time){
    const dot=(color,x,y,w,h)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h)};
    dot('#000018',0,0,120,44);
    [[8,5],[40,9],[63,4],[96,7],[113,20],[52,17]].forEach(([x,y])=>dot('#7487ff',x,y,1,1));
    // 四畳半の机とパソコン
    dot('#8a5a34',4,36,34,3);dot('#5c3a20',7,39,2,5);dot('#5c3a20',33,39,2,5);
    dot('#c8b8e8',10,19,20,15);dot('#101040',12,21,16,10);dot('#c8b8e8',17,34,6,2);
    dot('#00ff66',14,23,Math.min(12,Math.floor(time*2)%13),1);dot('#00ff66',14,26,time>3?9:3,1);dot('#ffff00',14,28,time>10?11:1,1);
    // 裏ページの星
    [[5,0,1],[4,1,3],[0,2,11],[1,3,9],[2,4,7],[2,5,7],[1,6,3],[7,6,3]].forEach(([x,y,w])=>dot(time>=LENGTH?'#ffff00':'#a08820',98+x,18+y*2,w,2));
    // 回線を流れる信号
    for(let i=0;i<10;i+=1){
      const lit=time>=LENGTH||(time>0&&i<=Math.floor(time*2)%11);
      dot(lit?'#ff5ce1':'#38305c',36+i*6,29,3,3);
    }
  }

  function render(time){
    draw(time);
    bar.value=Math.min(100,Math.round(time/LENGTH*100));
    while(shown<STAGES.length&&running&&time>=STAGES[shown][0]){
      const line=document.createElement('p');
      line.textContent='> '+STAGES[shown][1];
      if(!shown)status.replaceChildren();
      status.append(line);
      status.scrollTop=status.scrollHeight;
      shown+=1;
    }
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
    if(running||!audio||!dialog.open)return;
    running=true;
    master=audio.createGain();master.gain.value=withSound.checked?.35:0;master.connect(audio.destination);
    startedAt=audio.currentTime+.05;
    scheduleSound(audio,master,startedAt);
    sound.textContent=withSound.checked?'音を消す':'音を出す';
    timer=window.setInterval(()=>{
      const time=Math.max(0,audio.currentTime-startedAt);
      render(time);
      if(time>LENGTH+1.4)enter();
    },100);
  }

  // 音が急に鳴らないよう、「接続する」が押されてから接続の画面に切り替える
  dialog.querySelector('#dialup-connect').addEventListener('click',()=>{
    if(dialog.querySelector('#dialup-skip').checked){enter();return}
    try{audio=new (window.AudioContext||window.webkitAudioContext)()}catch{enter();return}
    dialog.querySelector('#dialup-ask').hidden=true;
    dialog.querySelector('#dialup-run').hidden=false;
    dialog.querySelector('#dialup-run [data-dialup=enter]').focus();
    if(audio.state==='running')connect();
    else audio.resume().then(connect).catch(enter);
  });
  sound.addEventListener('click',()=>{
    if(!running)return;
    const muted=master.gain.value===0;
    master.gain.value=muted?.35:0;
    sound.textContent=muted?'音を消す':'音を出す';
  });
  dialog.querySelectorAll('[data-dialup=enter]').forEach((button)=>button.addEventListener('click',enter));
  dialog.querySelectorAll('[data-dialup=back]').forEach((button)=>button.addEventListener('click',goBack));
  // Escキーや端末の「戻る」も、キャンセルと同じ扱いにする
  dialog.addEventListener('cancel',(event)=>{event.preventDefault();goBack()});
  dialog.addEventListener('close',stopSound);
  window.addEventListener('pagehide',()=>{stopSound();if(dialog.open)dialog.close()});

  render(0);
  dialog.showModal();
})();

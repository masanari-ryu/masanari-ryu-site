// 裏ページのゲームの効果音。録音は使わず、昔のゲーム機にならって矩形波、三角波、ノイズだけで計算する。
(function(){
  const RATE=44100,OVER=4,FRAME=60,STORE='ryu_secret_sound';
  const ramp=(t,points)=>{
    for(let i=1;i<points.length;i+=1){
      const [t0,v0]=points[i-1],[t1,v1]=points[i];
      if(t<t1)return v0+(v1-v0)*Math.max(0,(t-t0)/(t1-t0));
    }
    return points[points.length-1][1];
  };

  // 音の高さと音量は1/60秒ごと、音量は16段階で動かす。この粗さが8ビットらしさになる
  function render(seconds,voices){
    const out=new Float32Array(Math.ceil(RATE*seconds));
    voices.forEach(({wave,at=0,len,freq,vol,duty=()=>.5,metal=false,smooth=false})=>{
      const first=Math.floor(at*RATE),last=Math.min(out.length,Math.floor((at+len)*RATE));
      let phase=0,bits=1,frame=-1,f=0,v=0,d=.5;
      for(let i=first;i<last;i+=1){
        const t=(i-first)/RATE,now=Math.floor(t*FRAME);
        if(now!==frame||smooth){frame=now;const q=smooth?t:now/FRAME;f=freq(q);v=smooth?vol(q):Math.round(vol(q)*15)/15;d=duty(q)}
        let sum=0;
        for(let o=0;o<OVER;o+=1){
          phase+=f/RATE/OVER;
          if(wave==='noise'){
            while(phase>=1){phase-=1;bits=(bits>>1)|(((bits^(bits>>(metal?6:1)))&1)<<14)}
            sum+=bits&1?1:-1;
          }else{
            phase%=1;
            sum+=wave==='tri'?Math.round((Math.abs(phase*4-2)-1)*7.5)/7.5:(phase<d?1:-1)-(2*d-1);
          }
        }
        out[i]+=sum/OVER*v;
      }
    });
    return out;
  }

  // 「にゃ」で口を開き、「ー」でのばして閉じる。口の形は矩形波の幅で変える
  function meow(long,top){
    const freq=(t)=>ramp(t,[[0,470*top],[.06,640*top],[.16,960*top],[long*.55,900*top],[long,560*top]])*(1+(t>.18?.022*Math.sin(t*44):0));
    const shape=[[0,.25],[.06,.5],[.12,.8],[long*.55,.7],[long*.85,.35],[long,0]];
    return render(long+.02,[
      {wave:'pulse',len:long,freq,vol:(t)=>ramp(t,shape)*.5,duty:(t)=>t<.06?.5:t<.14?.125:t<long*.6?.25:.5},
      {wave:'pulse',len:long,freq:(t)=>freq(t)*1.006,vol:(t)=>ramp(t,shape)*.2,duty:()=>.25},
      {wave:'tri',len:long,freq,vol:(t)=>ramp(t,shape)*.3}
    ]);
  }
  const scrape=(at,pitch,level)=>({wave:'noise',at,len:.1,freq:(t)=>ramp(t,[[0,pitch],[.1,pitch*.55]]),vol:(t)=>ramp(t,[[0,level*.6],[.017,level],[.05,level*.45],[.1,0]])});

  const SOUNDS={
    // ザッザッ
    step:()=>render(.3,[scrape(0,15000,.34),scrape(.16,12000,.28)]),
    meow:()=>meow(.62,1),
    happy:()=>meow(.95,1.1),
    // ガッガッガッ。1段ごとに少しずつ高くなる
    stairs:()=>render(.98,Array.from({length:6},(_,i)=>{
      const at=i*.15,base=104*Math.pow(2,i*2/12),fade=(level)=>(t)=>ramp(t,[[0,level],[.03,level*.7],[.1,0]]);
      return[
        {wave:'noise',at,len:.07,metal:false,freq:()=>5200+i*500,vol:(t)=>ramp(t,[[0,.5],[.07,0]])},
        {wave:'pulse',at,len:.1,freq:(t)=>base*(t<.02?1.5:1),vol:fade(.45),duty:()=>.25},
        {wave:'tri',at,len:.1,freq:()=>base,vol:fade(.5)}
      ];
    }).flat()),
    // ばしっ！ 頭に強い破裂音、下に短く落ちる低音
    smash:()=>render(.24,[
      {wave:'noise',len:.05,freq:()=>44000,vol:(t)=>ramp(t,[[0,.85],[.05,.1]])},
      {wave:'noise',at:.012,len:.2,freq:(t)=>ramp(t,[[0,15000],[.2,3200]]),vol:(t)=>ramp(t,[[0,.7],[.06,.32],[.2,0]])},
      {wave:'tri',len:.13,freq:(t)=>ramp(t,[[0,420],[.05,150],[.13,70]]),vol:(t)=>ramp(t,[[0,1],[.05,.8],[.13,0]])}
    ]),
    // ひょいっ
    dodge:()=>render(.17,[
      {wave:'pulse',len:.16,freq:(t)=>ramp(t,[[0,330],[.05,430],[.13,1050],[.16,1180]]),vol:(t)=>ramp(t,[[0,.22],[.05,.36],[.12,.26],[.16,0]]),duty:(t)=>t<.06?.5:.25}
    ]),
    // ブロロロ。1秒でつながるので、くり返して鳴らす
    engine:()=>render(1,[
      {wave:'pulse',len:1,smooth:true,freq:()=>72,vol:(t)=>t*18%1<.5?.42:.24,duty:()=>.25},
      {wave:'pulse',len:1,smooth:true,freq:()=>108,vol:(t)=>t*18%1<.5?.1:.2,duty:()=>.125},
      {wave:'noise',len:1,smooth:true,freq:()=>2600,vol:(t)=>t*18%1<.5?.09:.02}
    ])
  };
  const LEVEL={step:.85,meow:.6,happy:.65,stairs:.7,smash:.7,dodge:.65};

  const buffers={},voices={};
  const AudioClass=window.AudioContext||window.webkitAudioContext;
  let audio=null,master=null,motor=null,on=true;
  try{on=window.localStorage.getItem(STORE)!=='off'}catch{}

  // 音の準備は、最初に遊んだときに始める（開いただけでは鳴らさない）
  function wake(){
    if(!AudioClass)return false;
    if(!audio){
      audio=new AudioClass();
      master=audio.createGain();master.gain.value=on?.4:0;master.connect(audio.destination);
    }
    if(audio.state!=='running')audio.resume().catch(()=>{});
    return true;
  }
  function load(name){
    if(!buffers[name]){
      const samples=SOUNDS[name]();
      buffers[name]=audio.createBuffer(1,samples.length,RATE);
      buffers[name].getChannelData(0).set(samples);
    }
    return buffers[name];
  }
  function fade(voice,seconds){
    const now=audio.currentTime;
    voice.gain.gain.cancelScheduledValues(now);
    voice.gain.gain.setTargetAtTime(0,now,seconds/4);
    voice.source.stop(now+seconds);
  }
  function voice(name,level,at,loop){
    const source=audio.createBufferSource(),gain=audio.createGain();
    source.buffer=load(name);source.loop=Boolean(loop);gain.gain.value=level;
    source.connect(gain).connect(master);source.start(at);
    return{source,gain};
  }

  // 同じ音は1つだけ鳴らす。続けて押すと、前の音を切って鳴らし直す
  function play(name,delay=0){
    if(!on||!wake())return;
    const last=voices[name];
    if(last)fade(last,.02);
    const next=voice(name,LEVEL[name],audio.currentTime+delay);
    voices[name]=next;
    next.source.onended=()=>{if(voices[name]===next)delete voices[name]};
  }
  function prepare(...names){if(wake())names.forEach(load)}

  const engine={
    start(){
      engine.stop();
      if(!wake())return;
      motor=voice('engine',.0001,audio.currentTime,true);
      motor.gain.gain.setTargetAtTime(.42,audio.currentTime,.06);
      motor.source.playbackRate.value=.6;
    },
    // 速さ（0〜1）に合わせて音を高くする
    speed(value){if(motor)motor.source.playbackRate.setTargetAtTime(.95+value*.95,audio.currentTime,.12)},
    stop(){if(motor){fade(motor,.12);motor=null}}
  };

  const toggles=document.querySelectorAll('[data-sound-toggle]');
  const label=()=>toggles.forEach((button)=>{button.textContent=on?'♪ 効果音を消す':'♪ 効果音を出す'});
  toggles.forEach((button)=>{
    button.hidden=!AudioClass;
    button.addEventListener('click',()=>{
      on=!on;
      try{window.localStorage.setItem(STORE,on?'on':'off')}catch{}
      if(audio)master.gain.setTargetAtTime(on?.4:0,audio.currentTime,.01);
      label();
    });
  });
  label();
  // 別のタブに移ったら止める
  document.addEventListener('visibilitychange',()=>{
    if(!audio)return;
    if(document.hidden)audio.suspend().catch(()=>{});else audio.resume().catch(()=>{});
  });
  window.addEventListener('pagehide',()=>engine.stop());

  window.retroSound={play,prepare,engine,SOUNDS,RATE};
})();
